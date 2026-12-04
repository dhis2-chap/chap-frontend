import { expect, test } from '@playwright/test';
import { chapUrl } from './helpers/evaluation-fixtures';

test('requests Chap Core text in the DHIS2 user locale', async ({ page }) => {
    // Give this browser its own user setting without changing the shared test account.
    await page.route('**/userSettings*', route => route.fulfill({ json: { keyUiLocale: 'uz_UZ_Cyrl' } }));

    const catalog = page.waitForResponse(chapUrl('/v1/visualization/metrics/0'));
    await page.goto('/#/settings/modeling-defaults');
    const response = await catalog;
    expect(response.ok()).toBe(true);
    expect(await response.request().headerValue('accept-language')).toBe('uz_UZ_Cyrl');
});
