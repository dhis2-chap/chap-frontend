import { expect, test, type Page, type Response } from '@playwright/test';
import type {
    BacktestRead,
    ConfiguredModelDB,
    DataBaseResponse,
    JobDescription,
    JobResponse,
    MakeHpoBacktestRequest,
    MakeBacktestRequest,
    MakeBacktestsRequest,
    MakeBacktestsResponse,
    ModelConfigurationCreate,
    ModelTemplateRead,
} from '@dhis2-chap/ui';
import { chapUrl, getChap, createCompletedNaiveEvaluation, pollEvaluationJob, readJson } from './helpers/evaluation-fixtures';
import { isVersionCompatible } from '../src/utils/compareVersions';
import { toDataTestKey } from '../src/utils/dataTestKey';

const selectModels = async (page: Page, names: string[]) => {
    await page.getByRole('button', { name: 'Select models', exact: true }).click();
    const modal = page.getByRole('dialog');
    for (const name of names) {
        await modal.locator(`[data-test="model-toggle-${toDataTestKey(name)}"]`).click();
    }
    return modal;
};

const removeChips = (page: Page) => page.locator('[data-test^="selected-model-"][data-test$="-remove"]');

test.describe('saved dataset evaluations', () => {
    test('copies an evaluation into the saved-dataset form', async ({ page }) => {
        test.setTimeout(240_000);
        page.setDefaultTimeout(15_000);
        const evaluation = await createCompletedNaiveEvaluation(page);
        const copy = page.locator('[data-test="copy-backtest-modal"]');
        const dataset = page.locator('[data-test="evaluation-dataset-select"]');
        const name = page.locator('[data-test="evaluation-name-input"] input');
        const openCopyForm = async (uncheck: string[] = []) => {
            await page.goto(`/#/evaluate/${evaluation.id}`);
            await page.getByRole('button', { name: 'Create new based on...', exact: true }).click();
            for (const label of uncheck) {
                await copy.getByRole('checkbox', { name: label, exact: true }).uncheck();
            }
            await copy.getByRole('button', { name: 'Create', exact: true }).click();
        };

        await openCopyForm();
        await expect(dataset).toContainText(evaluation.dataset.name);
        await expect(name).toHaveValue(`${evaluation.name} (Copy)`);
        await expect(page.locator(`[data-test="selected-model-${toDataTestKey(evaluation.modelId)}"]`)).toBeVisible();
        const submitted = page.waitForRequest(request =>
            /\/analytics\/create-backtests?$/.test(request.url()) && request.method() === 'POST',
        );
        await page.getByRole('button', { name: 'Start evaluation', exact: true }).click();
        expect((await submitted).postDataJSON()).toMatchObject({ datasetId: evaluation.datasetId });
        await expect(page).toHaveURL(/\/#\/jobs$/);

        await openCopyForm(['Name', 'Dataset']);
        await expect(name).toHaveValue('');
        await expect(dataset).not.toContainText(evaluation.dataset.name);
        await dataset.click();
        await page.getByText(evaluation.dataset.name, { exact: true }).click();
        await expect(removeChips(page)).toHaveCount(1);
    });

    test('retries tuning on the saved specification without queuing the evaluation twice', async ({ page }) => {
        test.setTimeout(240_000);
        page.setDefaultTimeout(15_000);
        const info = await readJson<{ chap_core_version: string }>(await getChap(page, '/system/info'), 'Load Chap Core version');
        test.skip(!isVersionCompatible(info.chap_core_version, '2.9.0'), 'Tuning needs Chap Core 2.9.0.');
        const evaluation = await createCompletedNaiveEvaluation(page);
        const template = evaluation.configuredModel!.modelTemplate;
        // The fixture model has no tunable options. Exercise the frontend contract without changing a shared template.
        await page.route('**/v1/crud/model-templates', async (route) => {
            const response = await route.fetch();
            const templates: ModelTemplateRead[] = await response.json();
            await route.fulfill({ response, json: templates.map(item => item.id === template.id ? { ...item, hpoSearchSpace: { window: { values: [1, 2] } } } : item) });
        });
        const requests: MakeHpoBacktestRequest[] = [];
        await page.route('**/v1/analytics/create-hpo-backtest', async (route) => {
            requests.push(route.request().postDataJSON());
            await route.fulfill(requests.length === 1 ? { status: 503, json: { detail: 'Worker unavailable' } } : { json: { id: 'tuning-job' } });
        });
        let regularSubmissions = 0;
        page.on('request', (request) => {
            if (request.url().endsWith('/analytics/create-backtests')) regularSubmissions++;
        });

        await page.goto(`/#/evaluate/from-dataset?datasetId=${evaluation.datasetId}`);
        await page.locator('[data-test="evaluation-name-input"] input').fill('E2E tuning retry');
        const modal = await selectModels(page, [evaluation.modelId]);
        await modal.getByRole('button', { name: 'Use selected models (1)' }).click();
        await page.locator('[data-test="evaluation-tune-model"]').click();
        await page.locator(`[data-test="dhis2-uicore-singleselectoption"][data-value="${evaluation.configuredModel!.id}"]`).click();
        await page.getByRole('spinbutton', { name: 'Configurations to try' }).fill('3');
        const response = page.waitForResponse(res => res.url().endsWith('/analytics/create-backtests'));
        await page.getByRole('button', { name: 'Start evaluation' }).click();
        const { specificationId } = await readJson<MakeBacktestsResponse>(await response, 'Start evaluation');
        await page.getByRole('button', { name: 'Retry tuning' }).click();
        await expect(page).toHaveURL(/\/#\/jobs$/);
        expect(regularSubmissions).toBe(1);
        expect(requests).toHaveLength(2);
        expect(requests[0]).toMatchObject({ backtestSpecificationId: specificationId, modelTemplateId: template.id, nTrials: 3, additionalContinuousCovariates: [] });
        expect(requests[1]).toEqual(requests[0]);
    });

    test('selects compatible models, resets on dataset change, and queues a job for each', async ({ page }) => {
        test.setTimeout(240_000);
        // Stable Chap releases predate configurable backtest parameters and use their own defaults.
        const parametersResponse = await getChap(page, '/v1/analytics/backtest-parameters');
        expect([200, 404]).toContain(parametersResponse.status());
        const supportsParameters = parametersResponse.ok();
        const evaluation: BacktestRead = await createCompletedNaiveEvaluation(page);
        const otherEvaluation = await createCompletedNaiveEvaluation(page, `E2E other dataset ${Date.now()}`);
        const templates = await readJson<ModelTemplateRead[]>(
            await getChap(page, '/v1/crud/model-templates'),
            'Load model templates',
        );
        const template = templates.find(model => model.name === 'naive_model')!;
        const createModel = async (suffix: string, additionalContinuousCovariates: string[] = []) => {
            const data: ModelConfigurationCreate = {
                name: `e2e_${suffix}_${Date.now()}`,
                modelTemplateId: template.id,
                additionalContinuousCovariates,
            };
            return readJson<ConfiguredModelDB>(
                await page.request.post(chapUrl('/v1/crud/configured-models'), { data }),
                'Create configured model',
            );
        };
        const alternative = await createModel('compatible');
        const incompatible = await createModel('incompatible', ['unavailable_e2e_covariate']);

        await page.goto(`/#/evaluate/from-dataset?datasetId=${evaluation.datasetId}`);
        const start = page.getByRole('button', { name: 'Start evaluation', exact: true });
        await expect(start).toBeDisabled();
        const modal = await selectModels(page, ['naive_model', alternative.name]);
        await expect(modal.locator(`[data-test="model-inspect-${toDataTestKey(incompatible.name)}"]`)).toHaveCount(0);
        await modal.getByPlaceholder('Search models').fill('no matching model');
        await expect(modal.getByText('No models found')).toBeVisible();
        await modal.getByRole('button', { name: 'Use selected models (2)', exact: true }).click();
        await expect(modal).not.toBeVisible();
        await expect(removeChips(page)).toHaveCount(2);
        await removeChips(page).last().click();
        await expect(removeChips(page)).toHaveCount(1);
        await selectModels(page, []);
        await modal.getByRole('button', { name: 'Use selected models (1)', exact: true }).click();

        await page.locator('[data-test="evaluation-dataset-select"]').click();
        await page.getByText(otherEvaluation.dataset.name, { exact: true }).click();
        await expect(page.getByText('No models selected', { exact: true })).toBeVisible();
        await expect(start).toBeDisabled();
        await page.locator('[data-test="evaluation-dataset-select"]').click();
        await page.getByText(evaluation.dataset.name, { exact: true }).click();
        const name = `E2E multi-model ${Date.now()}`;
        await page.locator('[data-test="evaluation-name-input"] input').fill(name);
        await selectModels(page, ['naive_model', alternative.name]);
        await modal.getByRole('button', { name: 'Cancel', exact: true }).click();
        await expect(page.getByText('No models selected', { exact: true })).toBeVisible();
        await selectModels(page, ['naive_model', alternative.name]);
        await modal.getByRole('button', { name: 'Use selected models (2)', exact: true }).click();

        const parameters = { nPeriods: 2, nSplits: 4, stride: 2, nRetrain: 2, futureWeatherProvider: 'damped_persistence' };
        if (supportsParameters) {
            for (const field of ['nPeriods', 'nSplits', 'stride', 'nRetrain'] as const) {
                await page.locator(`[data-test="backtest-${field}"] input`).fill(String(parameters[field]));
            }
            // The minimum dataset length must follow the chosen configuration.
            await page.locator('[data-test="backtest-nPeriods"] input').fill('1000');
            await expect(page.getByText('Dataset too short', { exact: true })).toBeVisible();
            await expect(start).toBeDisabled();
            await page.locator('[data-test="backtest-nPeriods"] input').fill('2');
            await expect(page.getByText('Dataset too short', { exact: true })).not.toBeVisible();
            await page.locator('[data-test="backtest-futureWeatherProvider"]').click();
            await page.getByText('Damped persistence', { exact: true }).click();
        }

        // Chap Core >= 2.4.0 queues every model in one create-backtests call; older versions get one create-backtest call per model.
        const responses: Response[] = [];
        page.on('response', (response) => {
            if (/\/analytics\/create-backtests?$/.test(response.url()) && response.request().method() === 'POST') {
                responses.push(response);
            }
        });
        await start.click();
        await expect(page).toHaveURL(/\/#\/jobs$/);
        const modelIds = ['naive_model', alternative.name];
        const submissions = await Promise.all(responses.map(async (response) => {
            const request = response.request().postDataJSON() as MakeBacktestsRequest | MakeBacktestRequest;
            expect(request).toMatchObject({ datasetId: evaluation.datasetId, ...(supportsParameters ? parameters : {}) });
            if ('modelIds' in request) {
                const run = await readJson<MakeBacktestsResponse>(response, 'Start saved dataset evaluation');
                expect(request.name).toBe(name);
                return request.modelIds.map((model, index) => ({ model, jobId: run.jobs[index].jobId }));
            }
            const job = await readJson<JobResponse>(response, 'Start saved dataset evaluation');
            expect(request.name).toBe(`${name}/${request.modelId}`);
            return [{ model: request.modelId, jobId: job.id }];
        }));
        const queued = submissions.flat();
        expect(queued.map(({ model }) => model).sort()).toEqual([...modelIds].sort());
        const jobIds = queued.map(({ jobId }) => jobId);
        expect(new Set(jobIds).size).toBe(2);
        const jobs = await readJson<JobDescription[]>(
            await getChap(page, '/v1/jobs', { params: new URLSearchParams(jobIds.map(id => ['ids', id])) }),
            'Load submitted evaluation jobs',
        );
        for (const { model, jobId } of queued) {
            expect(jobs).toContainEqual(expect.objectContaining({ id: jobId, name: `${name}/${model}`, type: 'create_backtest' }));
        }
        if (supportsParameters) {
            await pollEvaluationJob(page, queued[0].jobId);
            const result = await readJson<DataBaseResponse>(
                await getChap(page, `/v1/jobs/${queued[0].jobId}/database_result`),
                'Load evaluation result',
            );
            await page.goto(`/#/evaluate/${result.id}`);
            for (const [label, value] of [
                ['Forecast periods', '2'], ['Number of splits', '4'], ['Step between splits', '2'],
                ['Number of training runs', '2'], ['Future-weather provider', 'Damped persistence'],
            ]) {
                const row = page.locator('[data-test="backtest-parameter-summary"]').filter({ hasText: label });
                await expect(row.locator('span').last()).toHaveText(value);
            }
        }
    });
});
