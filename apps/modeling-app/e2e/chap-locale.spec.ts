import { expect, test } from '@playwright/test';
import { chapUrl } from './helpers/evaluation-fixtures';

test.use({ locale: 'en-US' });

for (const locale of ['pt_BR', 'uz_UZ_Cyrl', 'prs']) {
    test(`requests the metric catalog in the DHIS2 user's ${locale} locale`, async ({ page }) => {
        // Give this browser its own user setting without changing the shared test account.
        await page.route('**/userSettings*', route => route.fulfill({ json: { keyUiLocale: locale } }));

        const catalog = page.waitForResponse(chapUrl('/v1/visualization/metrics/0'));
        await page.goto('/#/settings/modeling-defaults');
        const response = await catalog;
        expect(response.ok()).toBe(true);
        expect(await response.request().headerValue('accept-language')).toBe(locale);
    });
}
