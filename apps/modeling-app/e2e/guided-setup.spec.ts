import { expect, test } from '@playwright/test';
import type { AlertPolicyCreate, DataBaseResponse, MakeBacktestsResponse, PredictionSetupCreate, SystemInfoResponse } from '@dhis2-chap/ui';
import { isVersionCompatible } from '../src/utils/compareVersions';
import { chapUrl, getChap, pollEvaluationJob, readJson } from './helpers/evaluation-fixtures';
import { selectPeriod } from './helpers/period-picker';

// The columns the guided import starts with, and the DHIS2 data item for each.
const COLUMNS = [
    { name: 'disease_cases', search: 'NCLE:', option: /NCLE:?\s*7\.\s*Dengue cases \(any\)/i },
    { name: 'rainfall', search: 'CCH - Precipitation (CHIRPS)', option: /CCH\s*-\s*Precipitation \(CHIRPS\)/i },
    { name: 'mean_temperature', search: 'CCH - Air temperature', option: /CCH\s*-\s*Air temperature \(ERA-?5[-\s]Land\)/i },
];

// The guided setup is an experimental feature.
test.beforeEach(async ({ page }) => {
    await page.route('**/dataStore/modeling/experimental*', route => route.fulfill({
        json: { version: 1, enabled: true, features: { guidedSetup: true } },
    }));
});

test('goes from DHIS2 data to a prediction setup through the three guided steps', async ({ page }) => {
    test.setTimeout(360_000);
    test.skip(!(await getChap(page, '/v1/crud/backtest-specifications')).ok(), 'The guided setup needs Chap Core 2.4.0 or newer.');
    const name = `E2E guided ${Date.now()}`;
    const policy: AlertPolicyCreate = {
        name: `${name} policy`,
        levels: [{ name: 'Watch', outputCode: '1', thresholdParams: { type: 'percentile', quantile: 0.5 }, exceedanceThreshold: 0.5 }],
    };
    const { id: policyId } = await readJson<DataBaseResponse>(await page.request.post(chapUrl('/v1/crud/alert-policies'), { data: policy }), 'Create signal policy');

    // Step 1 starts the setup with what to decide and the data for it. With nothing imported yet
    // the form is already open; otherwise the step shows the newest setup, and another decision starts a setup of its own.
    await page.goto('/#/guided/data');
    const newSetup = page.locator('[data-test="guided-new-setup"]');
    const nameInput = page.locator('[data-test="evaluation-name-input"] input');
    await expect(newSetup.or(nameInput)).toBeVisible();
    if (await newSetup.isVisible()) {
        await expect(page.locator('[data-test="guided-dataset"]')).toHaveCount(1);
        await newSetup.click();
        await expect(page).toHaveURL(/\/guided\/data\?import=true$/);
    }
    await expect(page.getByText('What should the predictions help decide?', { exact: true })).toBeVisible();
    await nameInput.fill(name);
    await selectPeriod(page, 'evaluation-from-period-input', '202001');
    await selectPeriod(page, 'evaluation-to-period-input', '202412');
    await page.getByRole('button', { name: 'Select organisation units' }).click();
    const locations = page.getByRole('dialog');
    await locations.locator('[data-test="org-unit-level-select"]').click();
    await page.getByText('Province', { exact: true }).click();
    await locations.getByRole('button', { name: 'Confirm Selection' }).click();
    for (const [index, column] of COLUMNS.entries()) {
        if (index === 0) await expect(page.getByText('Target data to predict', { exact: true })).toBeVisible();
        else await expect(page.locator(`[data-test="dataset-column-name-${index}"] input`)).toHaveValue(column.name);
        await page.getByRole('button', { name: 'Select a data item...' }).first().click();
        await page.getByPlaceholder('Search for indicators, data elements, or program indicators').fill(column.search);
        await page.getByRole('option', { name: column.option }).click();
    }
    // The form starts with the columns several models read. The test instance has no population data, so drop that one.
    await expect(page.locator(`[data-test="dataset-column-name-${COLUMNS.length}"] input`)).toHaveValue('population');
    await expect(page.locator(`[data-test="dataset-column-name-${COLUMNS.length + 1}"]`)).toHaveCount(0);
    await page.getByRole('button', { name: 'Remove column' }).last().click();
    await page.getByRole('button', { name: 'Import data', exact: true }).click();

    // Step 2: the imported data opens the evaluation step, where models are picked on the page.
    // Locations Chap left out are shown first, with a button that moves on.
    const moveOn = page.locator('[data-test="dataset-continue-button"]');
    await expect(moveOn.or(page.locator('[data-test="guided-step-evaluate"][aria-current="step"]'))).toBeVisible({ timeout: 60_000 });
    if (await moveOn.isVisible()) await moveOn.click();
    await expect(page).toHaveURL(/\/guided\/evaluate\?datasetId=\d+$/, { timeout: 60_000 });
    await expect(page.locator('[data-test="guided-step-data"]')).toContainText(name);
    // The decision names the setup above its steps.
    await expect(page.locator('[data-test="guided-setup-header"]')).toContainText(name);
    // Going back to the first step shows the data of this setup, not a choice between everything imported.
    await page.locator('[data-test="guided-step-data"] a').click();
    await expect(page.locator('[data-test="guided-dataset"]')).toContainText(name);
    await page.locator('[data-test="guided-continue"]').click();
    await expect(page).toHaveURL(/\/guided\/evaluate\?datasetId=\d+$/);
    await expect(page.locator('[data-test="guided-continue"]')).toBeDisabled();
    // How far ahead to predict is chosen with the models, and saved with the first evaluation.
    await page.locator('[data-test="backtest-nPeriods"] input').fill('2');
    const info = await readJson<SystemInfoResponse>(await getChap(page, '/system/info'), 'Load Chap Core version');
    if (isVersionCompatible(info.chap_core_version, '2.9.0')) {
        await page.locator('[data-test="backtest-nSplits"] input').fill('7');
        await expect(page.locator('[data-test="selection-bias-split-warning"]')).toContainText('With 2 forecast periods, selection bias can only be estimated with at least 9 splits');
    }
    await page.locator('[data-test="evaluation-model-select-button"]').click();
    const picker = page.getByRole('dialog');
    await picker.locator('[data-test="model-toggle-naive-model"]').click();
    await expect(picker).toContainText('Select modeling packages');
    await picker.getByRole('button', { name: 'Use selected modeling packages (1)', exact: true }).click();
    // The modeling package runs its default configuration; tuning is only offered where the package supports it.
    await page.locator('[data-test="model-configuration-naive-model"]').click();
    await expect(page.getByText('Default configuration', { exact: true }).last()).toBeVisible();
    await expect(page.getByText(/^Tune automatically \(/)).toBeVisible();
    await page.keyboard.press('Escape');
    const evaluationResponse = page.waitForResponse(response => response.url().endsWith('/v1/analytics/create-backtests') && response.request().method() === 'POST');
    await page.locator('[data-test="guided-start-evaluation"]').click();
    const evaluation = await readJson<MakeBacktestsResponse>(await evaluationResponse, 'Start guided evaluation');
    // The first evaluation saves the setup in Chap, with the backtest parameters chosen above.
    expect((await evaluationResponse).request().postDataJSON()).toMatchObject({ nPeriods: 2 });
    await pollEvaluationJob(page, evaluation.jobs[0].jobId);
    await expect(page).toHaveURL(new RegExp(`/guided/evaluate\\?datasetId=\\d+&specificationId=${evaluation.specificationId}$`));
    // From then on the setup keeps them, and shows them above its steps.
    await expect(page.locator('[data-test="guided-setup-header"]')).toContainText('Forecast periods2');

    // Step 3: the result arrives without a reload, and the prediction setup is created in a step of its own.
    await page.locator('[data-test="guided-continue"]').click({ timeout: 30_000 });
    await expect(page).toHaveURL(/\/guided\/model\?datasetId=\d+&specificationId=\d+$/);
    // Nothing is chosen for the user: the model is picked in the table of results, with every score in view.
    await expect(page.locator('[data-test="guided-choose-submit"]')).toBeDisabled();
    // The choice is kept in the address, so the radio is checked once the page has followed it.
    await page.locator('[data-test^="guided-choose-model-"] input').click({ force: true });
    await expect(page).toHaveURL(/\/guided\/model\?datasetId=\d+&specificationId=\d+&evaluationId=\d+$/);
    await expect(page.locator('[data-test="guided-step-model"]')).toContainText('Create prediction setup');
    await expect(page.locator('[data-test^="guided-choose-model-"] input')).toBeChecked();
    // Before the model is put to use, the page says whether it can be trusted and shows its forecasts.
    await expect(page.locator('[data-test="guided-forecast-check"] .highcharts-root')).toBeVisible();
    // The comparison under the table opens from a row and collapses again, keeping the chosen model.
    const comparison = page.getByRole('region', { name: 'Forecast comparison' });
    await page.getByRole('button', { name: 'Compare forecasts' }).first().click();
    await expect(page).toHaveURL(/\/guided\/model\?.*baseEvaluation=\d+/);
    await expect(comparison.locator('.highcharts-subtitle').first()).toContainText(name);
    await comparison.locator('[data-test="widget-open-close-toggle-button"]').click();
    await expect(comparison.locator('.highcharts-subtitle')).toHaveCount(0);
    await expect(page.locator('[data-test^="guided-choose-model-"] input')).toBeChecked();
    await expect(page.locator('[data-test="ready-configuration-name-input"] input')).toHaveValue(name);
    await page.locator('[data-test="prediction-setup-alert-policy-select"]').click();
    await page.getByText(policy.name, { exact: true }).click();
    await expect(page.getByText(/^Watch · /)).toBeVisible();
    const setupResponse = page.waitForResponse(response => response.request().method() === 'POST' && response.url().includes('/v1/crud/prediction-setups'));
    await page.locator('[data-test="guided-choose-submit"]').click();
    const setupRequest = (await setupResponse).request().postDataJSON() as PredictionSetupCreate;
    expect(setupRequest).toMatchObject({ name, alertPolicyId: policyId });
    const setup = await readJson<DataBaseResponse>(await setupResponse, 'Create prediction setup');

    // The guided setup ends there: predictions are run from the prediction setup, with its signal policy in view.
    await expect(page).toHaveURL(new RegExp(`/predictions/${setup.id}$`));
    await expect(page.locator('[data-test="prediction-setup-alert-policy"]')).toHaveText(policy.name);
    // Progress is read from Chap, not kept in the browser: the overview lists the setup with its prediction setup.
    await page.goto('/#/guided');
    const overviewRow = page.locator('[data-test^="guided-setup-"]').filter({ hasText: name });
    await expect(overviewRow).toContainText('Has a prediction setup');
    await overviewRow.getByRole('button', { name: 'Continue' }).click();
    await expect(page).toHaveURL(/\/guided\/model\?datasetId=\d+&specificationId=\d+$/);
    // A saved setup keeps its backtest parameters; other ones are a copy of it, made on the Evaluate step.
    await page.locator('[data-test="guided-step-evaluate"] a').click();
    await page.locator('[data-test="guided-copy-setup"]').click();
    // The copy names its source in the address, so a reload keeps the parameters it starts from.
    await expect(page).toHaveURL(/\/guided\/evaluate\?datasetId=\d+&copyOf=\d+$/);
    await page.reload();
    await expect(page.locator('[data-test="backtest-nPeriods"] input')).toHaveValue('2');
    // With the same parameters Chap would file the models under the setup it copies, so another one is needed.
    await expect(page.locator('[data-test="guided-open-same-setup"]')).toBeVisible();
    await page.locator('[data-test="guided-cancel-copy"]').click();
    await expect(page).toHaveURL(/\/guided\/evaluate\?datasetId=\d+&specificationId=\d+$/);
    await page.locator('[data-test="guided-step-model"] a').click();
    await page.getByRole('link', { name: 'Open the prediction setup', exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/predictions/${setup.id}$`));
    // A new setup stays a new setup when its first step is clicked: the step does not lead to the newest setup.
    await page.goto('/#/guided/data?import=true');
    await expect(nameInput).toBeVisible();
    await page.locator('[data-test="guided-step-data"] a').click();
    await expect(page).toHaveURL(/\/guided\/data\?import=true$/);
    await expect(nameInput).toBeVisible();
});

test('opens on the dashboard and offers the guided setup in the menu where Chap Core supports it', async ({ page }) => {
    const isSupported = (await getChap(page, '/v1/crud/backtest-specifications')).ok();

    await page.goto('/#/');
    await expect(page).toHaveURL(/\/dashboard$/);
    const sidebar = page.locator('aside').filter({ has: page.getByRole('link', { name: 'Dashboard', exact: true }) });
    await expect(sidebar.getByRole('link', { name: 'Datasets' })).toBeVisible();
    await expect(sidebar.getByRole('link', { name: 'Compare', exact: true })).toBeVisible();
    await expect(sidebar.getByRole('link', { name: 'Decision support setup (experimental)', exact: true })).toHaveCount(isSupported ? 1 : 0);
});
