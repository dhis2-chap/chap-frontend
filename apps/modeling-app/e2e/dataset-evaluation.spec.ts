import { expect, test, type Page, type Response } from '@playwright/test';
import type {
    BacktestRead,
    ConfiguredModelDB,
    DataBaseResponse,
    JobDescription,
    JobResponse,
    MakeBacktestRequest,
    MakeBacktestsRequest,
    MakeBacktestsResponse,
    ModelConfigurationCreate,
    ModelTemplateRead,
    SystemInfoResponse,
} from '@dhis2-chap/ui';
import { chapUrl, getChap, createCompletedNaiveEvaluation, pollEvaluationJob, readJson } from './helpers/evaluation-fixtures';
import { isVersionCompatible } from '../src/utils/compareVersions';
import { toDataTestKey } from '../src/utils/dataTestKey';

const selectPackages = async (page: Page, names: string[]) => {
    await page.getByRole('button', { name: 'Select modeling packages', exact: true }).click();
    const modal = page.getByRole('dialog');
    for (const name of names) {
        await modal.locator(`[data-test="model-toggle-${toDataTestKey(name)}"]`).click();
    }
    return modal;
};

const removeButtons = (page: Page) => page.locator('[data-test^="model-remove-"]');
const configurations = (page: Page) => page.locator('[data-test="model-configuration-naive-model"]');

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
        await expect(removeButtons(page)).toHaveCount(1);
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
        await expect(removeButtons(page)).toHaveCount(1);
    });

    test('tunes a selected model on the saved specification', async ({ page }) => {
        test.setTimeout(240_000);
        page.setDefaultTimeout(15_000);
        const info = await readJson<SystemInfoResponse>(await getChap(page, '/system/info'), 'Load Chap Core version');
        test.skip(!isVersionCompatible(info.chap_core_version, '2.9.0'), 'Tuning needs Chap Core 2.9.0.');
        const evaluation = await createCompletedNaiveEvaluation(page);
        const template = evaluation.configuredModel!.modelTemplate;
        // The fixture model has no tunable options. Exercise the frontend contract without changing a shared template or starting a tuning job.
        await page.route('**/v1/crud/model-templates', async (route) => {
            const response = await route.fetch();
            const templates: ModelTemplateRead[] = await response.json();
            await route.fulfill({ response, json: templates.map(item => item.id === template.id ? { ...item, hpoSearchSpace: { window: { values: [1, 2] } } } : item) });
        });
        await page.route('**/v1/analytics/create-hpo-backtest', route => route.fulfill({ json: { id: 'tuning-job' } }));

        await page.goto(`/#/evaluate/from-dataset?datasetId=${evaluation.datasetId}`);
        await page.locator('[data-test="evaluation-name-input"] input').fill('E2E tuning');
        const modal = await selectPackages(page, [evaluation.modelId]);
        await modal.getByRole('button', { name: 'Use selected modeling packages (1)' }).click();
        await page.locator(`[data-test="model-configuration-${toDataTestKey(evaluation.modelId)}"]`).click();
        await page.getByText('Tune automatically (experimental)', { exact: true }).click();
        await page.getByRole('spinbutton', { name: 'Configurations to try' }).fill('3');
        const response = page.waitForResponse(res => res.url().endsWith('/analytics/create-backtests'));
        const tuning = page.waitForRequest(request => request.url().endsWith('/analytics/create-hpo-backtest'));
        await page.getByRole('button', { name: 'Start evaluation' }).click();
        const { specificationId } = await readJson<MakeBacktestsResponse>(await response, 'Start evaluation');
        expect((await tuning).postDataJSON()).toMatchObject({ backtestSpecificationId: specificationId, modelTemplateId: template.id, nTrials: 3 });
        await expect(page).toHaveURL(/\/#\/jobs$/);
    });

    test('warns about selection bias as backtest counts change and still starts the evaluation', async ({ page }) => {
        test.setTimeout(240_000);
        const info = await readJson<SystemInfoResponse>(await getChap(page, '/system/info'), 'Load Chap Core version');
        test.skip(!isVersionCompatible(info.chap_core_version, '2.9.0'), 'Selection bias needs Chap Core 2.9.0.');
        const evaluation = await createCompletedNaiveEvaluation(page);
        await page.goto(`/#/evaluate/from-dataset?datasetId=${evaluation.datasetId}`);
        const periods = page.locator('[data-test="backtest-nPeriods"] input');
        const splits = page.locator('[data-test="backtest-nSplits"] input');
        const warning = page.locator('[data-test="selection-bias-split-warning"]');

        await periods.fill('3');
        await splits.fill('19');
        await expect(warning).toContainText('20 usable splits');
        await expect(warning).toContainText('19');
        await splits.fill('20');
        await expect(warning).toHaveCount(0);
        await splits.fill('19');
        await expect(warning).toContainText('20 usable splits');
        await periods.fill('2');
        await expect(warning).toHaveCount(0);

        await periods.fill('5');
        await splits.fill('39');
        await expect(warning).toContainText('40 usable splits');
        await splits.fill('41');
        await expect(warning).toContainText('43 usable splits');
        await page.locator('[data-test="evaluation-name-input"] input').fill('E2E selection bias warning');
        const modal = await selectPackages(page, [evaluation.modelId]);
        await modal.getByRole('button', { name: 'Use selected modeling packages (1)' }).click();
        await page.getByRole('button', { name: 'Start evaluation', exact: true }).click();
        await expect(page).toHaveURL(/\/#\/jobs$/);
    });

    test('selects configurations, resets on dataset change, and queues a job for each', async ({ page }) => {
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
        const data: ModelConfigurationCreate = {
            name: `e2e_incompatible_${Date.now()}`,
            modelTemplateId: template.id,
            additionalContinuousCovariates: ['unavailable_e2e_covariate'],
        };
        const incompatible = await readJson<ConfiguredModelDB>(
            await page.request.post(chapUrl('/v1/crud/configured-models'), { data }), 'Create incompatible model',
        );

        await page.goto(`/#/evaluate/from-dataset?datasetId=${evaluation.datasetId}`);
        const start = page.getByRole('button', { name: 'Start evaluation', exact: true });
        await expect(start).toBeDisabled();
        const modal = await selectPackages(page, ['naive_model']);
        await modal.getByPlaceholder('Search modeling packages').fill('no matching model');
        await expect(modal.getByText('No modeling packages found')).toBeVisible();
        await modal.getByRole('button', { name: 'Use selected modeling packages (1)', exact: true }).click();

        // A second configuration of the same modeling package, made in place.
        await page.getByRole('button', { name: 'Add configuration', exact: true }).click();
        await configurations(page).nth(1).click();
        await expect(page.locator(`[data-test="dhis2-uicore-singleselectoption"][data-value="${incompatible.id}"]`)).toHaveCount(0);
        await page.getByText('Set your own configuration…', { exact: true }).click();
        const variant = `e2e_compatible_${Date.now()}`;
        await modal.locator('input[name="name"]').fill(variant);
        const saved = page.waitForResponse(res => res.url().endsWith('/v1/crud/configured-models') && res.request().method() === 'POST');
        await modal.getByRole('button', { name: 'Save', exact: true }).click();
        const alternative = await readJson<ConfiguredModelDB>(await saved, 'Save custom configuration');
        await expect(configurations(page).nth(1)).toContainText(variant);
        await removeButtons(page).last().click();
        await expect(removeButtons(page)).toHaveCount(1);

        await page.locator('[data-test="evaluation-dataset-select"]').click();
        await page.getByText(otherEvaluation.dataset.name, { exact: true }).click();
        await expect(page.getByText('No modeling packages selected', { exact: true })).toBeVisible();
        await expect(start).toBeDisabled();
        await page.locator('[data-test="evaluation-dataset-select"]').click();
        await page.getByText(evaluation.dataset.name, { exact: true }).click();
        const name = `E2E multi-model ${Date.now()}`;
        await page.locator('[data-test="evaluation-name-input"] input').fill(name);
        await selectPackages(page, ['naive_model']);
        await modal.getByRole('button', { name: 'Cancel', exact: true }).click();
        await expect(page.getByText('No modeling packages selected', { exact: true })).toBeVisible();
        await selectPackages(page, ['naive_model']);
        await modal.getByRole('button', { name: 'Use selected modeling packages (1)', exact: true }).click();
        await page.getByRole('button', { name: 'Add configuration', exact: true }).click();
        await configurations(page).nth(1).click();
        await page.getByText(variant, { exact: true }).click();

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
