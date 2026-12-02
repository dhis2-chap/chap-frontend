import { expect, test } from '@playwright/test';
import type { BacktestRead, DataBaseResponse, JobDescription, JobResponse } from '@dhis2-chap/ui';
import {
    createCompletedNaiveEvaluation,
    readJson,
} from './helpers/evaluation-fixtures';
import { selectPeriod } from './helpers/period-picker';

test.setTimeout(240_000);

test.describe.serial('prediction setup', () => {
    let evaluation: BacktestRead;
    let setup: DataBaseResponse;
    let predictionName: string;

    test('creates a prediction setup from an evaluation and opens its dashboard', async ({ page }) => {
        evaluation = await createCompletedNaiveEvaluation(page);
        const setupName = `E2E setup ${Date.now()}`;

        await page.goto(`/#/evaluate/${evaluation.id}`);

        await expect(page.getByRole('heading', { name: 'Evaluation details' })).toBeVisible();

        await page.locator('[data-test="quick-action-mark-ready-for-forecasting"]').click();
        await expect(page.getByRole('heading', { name: 'Create prediction setup' })).toBeVisible();

        await page.locator('[data-test="ready-configuration-name-input"] input').fill(setupName);

        const createSetupResponse = page.waitForResponse(response =>
            response.request().method() === 'POST' &&
            response.url().includes('/v1/crud/prediction-setups'),
        );

        await page.locator('[data-test="submit-mark-ready-for-forecasting-button"]').click();

        setup = await readJson<DataBaseResponse>(await createSetupResponse, 'Create prediction setup');

        await expect(page).toHaveURL(new RegExp(`/#/predictions/${setup.id}$`));
        await expect(page.getByRole('heading', { name: 'Prediction setup' })).toBeVisible();
        await expect(page.getByText(setupName)).toBeVisible();
        await expect(page.locator('[data-test="quick-action-predict"]')).toBeEnabled();
    });

    test('explains missing prediction data', async ({ page }) => {
        const periods = ['2025W19', '2025W20', '2025W21', '2025W22', '2026W01'];
        const orgUnitId = 'W6sNfkJcXGC';
        const orgUnit = await readJson<{ displayName: string }>(await page.request.get(
            `${process.env.E2E_DHIS2_BASE_URL ?? 'http://localhost:8080'}/api/organisationUnits/${orgUnitId}?fields=displayName`,
        ), 'Load organisation-unit name');

        // Reproduce the reported climate-provider rejection while using a real saved setup and DHIS2 data.
        await page.route(`**/v1/crud/prediction-setups/${setup.id}/run`, route => route.fulfill({
            status: 400,
            json: {
                detail: {
                    message: 'All regions rejected due to missing values',
                    imported_count: 0,
                    rejected: [
                        { reason: 'Missing value for some/all time periods', featureName: 'mean_temperature', orgUnit: orgUnitId, timePeriods: periods },
                    ],
                },
            },
        }));
        await page.goto(`/#/predictions/${setup.id}/new`);
        await page.locator('[data-test="prediction-name-input"] input').fill('Rejected climate data');
        await selectPeriod(page, 'prediction-absolute-period-input', evaluation.dataset!.lastPeriod!);

        await page.getByRole('button', { name: 'Run prediction', exact: true }).click();
        await expect(page.getByText('All regions rejected due to missing values')).toBeVisible();
        await page.getByRole('button', { name: 'View rejected data' }).click();

        const row = page.locator('[data-test="dhis2-uicore-modal"] tbody tr').filter({ hasText: 'mean_temperature' });
        await expect(row.getByText(orgUnit.displayName, { exact: true })).toBeVisible();
        await expect(row.getByText(periods.join(', '), { exact: true })).toBeHidden();
        await row.locator('summary').click();
        await expect(row.getByText(periods.join(', '), { exact: true })).toBeVisible();
    });

    test('runs a prediction from the saved setup dashboard', async ({ page }) => {
        const latestEvaluationPeriod = evaluation.dataset?.lastPeriod;

        if (!latestEvaluationPeriod) {
            throw new Error('Evaluation is missing lastPeriod.');
        }

        predictionName = `E2E prediction ${Date.now()}`;

        // The naive model finishes too quickly to observe, so hold the new job as running.
        let runningJobId = '';
        await page.route('**/v1/jobs?*', async (route) => {
            const jobs = await readJson<JobDescription[]>(await route.fetch(), 'Load jobs');
            await route.fulfill({
                json: jobs.map(job => (job.id === runningJobId ? { ...job, status: 'STARTED' } : job)),
            });
        });

        await page.goto(`/#/predictions/${setup.id}`);

        await expect(page.getByRole('heading', { name: 'Prediction setup' })).toBeVisible();
        await page.locator('[data-test="quick-action-predict"]').click();

        await expect(page).toHaveURL(new RegExp(`/#/predictions/${setup.id}/new`));
        await expect(page.getByRole('heading', { name: 'Run prediction' })).toBeVisible();

        await page.locator('[data-test="prediction-name-input"] input').fill(predictionName);
        await selectPeriod(page, 'prediction-absolute-period-input', latestEvaluationPeriod);

        const runPredictionResponse = page.waitForResponse(response =>
            response.request().method() === 'POST' &&
            response.url().includes(`/v1/crud/prediction-setups/${setup.id}/run`),
        );

        await page.locator('[data-test="prediction-start-button"]').click();

        const prediction = await readJson<JobResponse>(await runPredictionResponse, 'Run prediction');
        runningJobId = prediction.id;

        expect(prediction.id).toBeTruthy();
        await expect(page).toHaveURL(new RegExp(`/#/predictions/${setup.id}$`));
        await expect(page.getByText('Running job')).toBeVisible({ timeout: 30_000 });

        const runsTable = page.locator('table').filter({ hasText: 'Run ID' });
        const runningRow = runsTable.locator('tbody tr').filter({ hasText: 'Running' });
        await expect(runningRow).toBeVisible();
        await runningRow.getByRole('button').last().click();
        await page.locator('[data-test="job-overflow-view-logs"]').click();

        const logsModal = page.locator('[data-test="dhis2-uicore-modal"]');
        await expect(logsModal.getByText(`Job Logs - ${prediction.id}`)).toBeVisible();
        await expect(logsModal.getByText('Running', { exact: true })).toBeVisible();
        await page.unroute('**/v1/jobs?*');

        // The modal stays open with the final status once the running row is replaced.
        await expect(logsModal.getByText('Success', { exact: true })).toBeVisible({ timeout: 30_000 });
    });

    test('loads observed cases for the chart window as more regions scroll into view', async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 600 });
        await page.goto(`/#/predictions/${setup.id}`);
        const observations = (url: URL) => url.pathname.includes('/v1/analytics/actual-cases/');
        const firstBatch = page.waitForResponse(response => observations(new URL(response.url())));
        await page.getByText('Success', { exact: true }).first().click();

        const first = await firstBatch;
        expect(first.ok()).toBe(true);
        const query = new URL(first.url()).searchParams;
        // The fixture has 18 regions and five years of monthly observations.
        expect(query.get('startPeriod')).toBe('202301');
        expect(query.get('endPeriod')).toBe('202412');
        const firstRegions = query.getAll('orgUnits');
        expect(firstRegions.length).toBeGreaterThan(1);
        expect(firstRegions.length).toBeLessThan(18);
        const observedLine = '.highcharts-graph[stroke="#f68000"]';
        const firstChart = page.locator('article').first();
        await expect(firstChart.locator(observedLine)).toBeVisible();
        await expect(firstChart.locator('.highcharts-xaxis-labels text').first()).toHaveText('Jan 2023');

        const nextBatch = page.waitForResponse((response) => {
            const url = new URL(response.url());
            return observations(url) && url.searchParams.getAll('orgUnits').every(id => !firstRegions.includes(id));
        });
        await page.locator('#main-layout').evaluate(element => element.scrollTo(0, element.scrollHeight));
        expect((await nextBatch).ok()).toBe(true);
        await expect(page.locator('article').last().locator(observedLine)).toBeVisible();
    });

    test('opens the scoped activity page and shows rows for the saved setup', async ({ page }) => {
        await page.goto(`/#/predictions/${setup.id}/activity`);

        await expect(page.getByRole('heading', { name: 'Activity' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Back to prediction setup' })).toBeVisible();

        const activityTable = page.locator('table').first();
        await expect(activityTable).toBeVisible();
        await expect(activityTable.getByText(predictionName)).toBeVisible();
    });

    test('views logs for a completed prediction from its actions menu', async ({ page }) => {
        await page.goto(`/#/predictions/${setup.id}`);

        const runsTable = page.locator('table').filter({ hasText: 'Run ID' });
        const predictionRow = runsTable.locator('tbody tr').filter({ hasText: 'Success' }).first();
        await expect(predictionRow).toBeVisible({ timeout: 60_000 });
        await predictionRow.getByRole('button').last().click();
        await page.locator('[data-test="prediction-run-overflow-logs"]').click();

        const logsModal = page.locator('[data-test="dhis2-uicore-modal"]');
        await expect(logsModal.getByText('Job Logs', { exact: false })).toBeVisible();
        await expect(logsModal.locator('pre')).toBeVisible();
        await expect(logsModal.getByText('Success', { exact: true })).toBeVisible();
    });

    test('keeps failed prediction jobs in the predictions table', async ({ page }) => {
        // Report this setup's prediction jobs as failed without needing a model that fails.
        await page.route('**/v1/jobs?*', async (route) => {
            const jobs = await readJson<JobDescription[]>(await route.fetch(), 'Load jobs');
            await route.fulfill({
                json: jobs.map(job => (job.prediction_setup_id === setup.id
                    ? { ...job, status: 'FAILURE', result: null }
                    : job)),
            });
        });

        await page.goto(`/#/predictions/${setup.id}`);

        const runsTable = page.locator('table').filter({ hasText: 'Run ID' });
        const failedRow = runsTable.locator('tbody tr').filter({ hasText: 'Failed' }).first();
        await expect(failedRow).toBeVisible();
        await failedRow.getByRole('button').last().click();
        await expect(page.locator('[data-test="job-overflow-view-logs"]')).toBeVisible();
    });
});
