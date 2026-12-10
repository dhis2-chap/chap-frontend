import { describe, expect, it } from 'vitest';
import type { EndemicThresholdPoint } from '@dhis2-chap/ui';
import {
    buildClearDataValues,
    buildClearPeriodIds,
    getEndemicThresholdPeriodIds,
    getLatestOpenPeriodIdByDataElement,
    getSelectedOutputDataElementIds,
    transformEndemicThresholdsToDataValues,
    transformPredictionEntriesToDataValues,
} from './predictionImportDataValues';

describe('predictionImportDataValues', () => {
    it('builds a monthly clear window one year around the forecast periods', () => {
        const periods = buildClearPeriodIds({
            forecastPeriodIds: ['202605', '202606'],
            periodType: 'MONTH',
        });

        expect(periods).toEqual([
            '202505',
            '202506',
            '202507',
            '202508',
            '202509',
            '202510',
            '202511',
            '202512',
            '202601',
            '202602',
            '202603',
            '202604',
            '202605',
            '202606',
            '202607',
            '202608',
            '202609',
            '202610',
            '202611',
            '202612',
            '202701',
            '202702',
            '202703',
            '202704',
            '202705',
            '202706',
        ]);
        expect(periods.some(period => period.includes('W'))).toBe(false);
    });

    it('builds a weekly clear window one year around the forecast periods', () => {
        const periods = buildClearPeriodIds({
            forecastPeriodIds: ['2026W2', '2026W1'],
            periodType: 'WEEK',
        });

        expect(periods).toHaveLength(106);
        expect(periods.slice(0, 3)).toEqual(['2025W1', '2025W2', '2025W3']);
        expect(periods.slice(-3)).toEqual(['2026W52', '2026W53', '2027W1']);
        expect(periods.some(period => !period.includes('W'))).toBe(false);
    });

    it('keeps clear windows on the prediction setup period type', () => {
        const periods = buildClearPeriodIds({
            forecastPeriodIds: ['202501', '202503'],
            periodType: 'MONTH',
        });

        expect(periods).toContain('202412');
        expect(periods.some(period => period.includes('W'))).toBe(false);
    });

    it('builds clear data values as a data element, org unit, and period cartesian product', () => {
        const dataValues = buildClearDataValues({
            dataElementIds: ['de-a', 'de-a', 'de-b'],
            orgUnitIds: ['ou-a', 'ou-b'],
            forecastPeriodIds: ['202605'],
            periodType: 'MONTH',
        });

        expect(dataValues).toHaveLength(100);
        expect(dataValues).toEqual(expect.arrayContaining([
            {
                dataElement: 'de-a',
                orgUnit: 'ou-a',
                period: '202505',
            },
            {
                dataElement: 'de-b',
                orgUnit: 'ou-b',
                period: '202705',
            },
        ]));
        expect(dataValues.some(({ period }) => period.includes('W'))).toBe(false);
    });

    it('clears the endemic threshold data element across the imported threshold periods', () => {
        const dataValues = buildClearDataValues({
            dataElementIds: ['de-a', 'threshold-id'],
            orgUnitIds: ['ou-a'],
            forecastPeriodIds: ['202605'],
            endemicThresholdId: 'threshold-id',
            endemicThresholdPeriodIds: ['202405', '202605'],
            periodType: 'MONTH',
        });

        expect(dataValues).toContainEqual({
            dataElement: 'threshold-id',
            orgUnit: 'ou-a',
            period: '202405',
        });
        expect(dataValues).toContainEqual({
            dataElement: 'threshold-id',
            orgUnit: 'ou-a',
            period: '202305',
        });
        expect(dataValues).toContainEqual({
            dataElement: 'threshold-id',
            orgUnit: 'ou-a',
            period: '202705',
        });
        expect(dataValues).not.toContainEqual({
            dataElement: 'de-a',
            orgUnit: 'ou-a',
            period: '202405',
        });
        expect(dataValues).toContainEqual({
            dataElement: 'de-a',
            orgUnit: 'ou-a',
            period: '202505',
        });
    });

    it('keeps the forecast clear window for the endemic threshold data element when no threshold periods are provided', () => {
        const dataValues = buildClearDataValues({
            dataElementIds: ['threshold-id'],
            orgUnitIds: ['ou-a'],
            forecastPeriodIds: ['202605'],
            endemicThresholdId: 'threshold-id',
            endemicThresholdPeriodIds: [],
            periodType: 'MONTH',
        });

        expect(dataValues).toHaveLength(25);
        expect(dataValues).toContainEqual({
            dataElement: 'threshold-id',
            orgUnit: 'ou-a',
            period: '202505',
        });
    });

    it('leaves periods after the latest open period out of the clear', () => {
        const dataValues = buildClearDataValues({
            dataElementIds: ['de-a', 'de-b'],
            orgUnitIds: ['ou-a'],
            forecastPeriodIds: ['202605'],
            periodType: 'MONTH',
            latestOpenPeriodIdByDataElement: new Map([['de-a', '202607']]),
        });

        const deAPeriods = dataValues.filter(({ dataElement }) => dataElement === 'de-a').map(({ period }) => period);
        expect(deAPeriods[0]).toBe('202505');
        expect(deAPeriods.at(-1)).toBe('202607');
        expect(deAPeriods).toHaveLength(15);
        expect(dataValues.filter(({ dataElement }) => dataElement === 'de-b')).toHaveLength(25);
    });

    it('finds the latest open period from the data sets\' open future periods', () => {
        const latest = getLatestOpenPeriodIdByDataElement({
            dataElements: [
                {
                    id: 'de-weekly',
                    dataSetElements: [
                        { dataSet: { periodType: 'Weekly', openFuturePeriods: 15 } },
                        { dataSet: { periodType: 'Weekly', openFuturePeriods: 4 } },
                        { dataSet: { periodType: 'Monthly', openFuturePeriods: 60 } },
                    ],
                },
                {
                    id: 'de-closed',
                    dataSetElements: [{ dataSet: { periodType: 'Weekly', openFuturePeriods: 0 } }],
                },
                { id: 'de-monthly-only', dataSetElements: [{ dataSet: { periodType: 'Monthly', openFuturePeriods: 3 } }] },
                { id: 'de-no-data-set', dataSetElements: [] },
            ],
            periodType: 'WEEK',
            date: '2026-12-10',
        });

        // 2026-12-10 is in 2026W50; DHIS2 counts from the period before it.
        expect(latest.get('de-weekly')).toBe('2027W11');
        expect(latest.get('de-closed')).toBe('2026W49');
        expect(latest.has('de-monthly-only')).toBe(false);
        expect(latest.has('de-no-data-set')).toBe(false);
    });

    it('collects deduplicated endemic threshold period ids including periods without values', () => {
        const thresholdMap = new Map<string, EndemicThresholdPoint[]>([
            ['ou-a', [
                { period: '202405', value: 10 },
                { period: '202406', value: null },
            ]],
            ['ou-b', [
                { period: '202405', value: 14 },
            ]],
        ]);

        expect(getEndemicThresholdPeriodIds(thresholdMap)).toEqual(['202405', '202406']);
        expect(getEndemicThresholdPeriodIds(undefined)).toEqual([]);
    });

    it('maps standard quantiles to selected data elements and skips non-standard quantiles', () => {
        expect(transformPredictionEntriesToDataValues([
            {
                orgUnit: 'ou-a',
                period: '202605',
                quantile: 0.5,
                value: 12,
            },
            {
                orgUnit: 'ou-a',
                period: '202605',
                quantile: 0.33,
                value: 13,
            },
        ], {
            quantileLowId: 'low-id',
            quantileMedianId: 'median-id',
            quantileHighId: 'high-id',
            quantileMidLowId: 'mid-low-id',
            quantileMidHighId: 'mid-high-id',
            outbreakIndicatorId: '',
            endemicThresholdId: '',
        })).toEqual([
            {
                dataElement: 'median-id',
                orgUnit: 'ou-a',
                period: '202605',
                value: '12',
            },
        ]);
    });

    it('deduplicates selected output data elements', () => {
        expect(getSelectedOutputDataElementIds({
            quantileLowId: 'low-id',
            quantileMedianId: 'median-id',
            quantileHighId: 'high-id',
            quantileMidLowId: 'median-id',
            quantileMidHighId: 'mid-high-id',
            outbreakIndicatorId: '',
            endemicThresholdId: 'threshold-id',
        })).toEqual([
            'high-id',
            'mid-high-id',
            'median-id',
            'low-id',
            'threshold-id',
        ]);
    });

    it('maps endemic threshold values to data values for all periods and skips missing values', () => {
        const thresholdMap = new Map<string, EndemicThresholdPoint[]>([
            ['ou-a', [
                { period: '202601', value: 10 },
                { period: '202605', value: 12.5 },
                { period: '202606', value: null },
            ]],
            ['ou-b', [
                { period: '202605', value: 14 },
            ]],
        ]);

        expect(transformEndemicThresholdsToDataValues(thresholdMap, 'threshold-id')).toEqual([
            {
                dataElement: 'threshold-id',
                orgUnit: 'ou-a',
                period: '202601',
                value: '10',
            },
            {
                dataElement: 'threshold-id',
                orgUnit: 'ou-a',
                period: '202605',
                value: '12.5',
            },
            {
                dataElement: 'threshold-id',
                orgUnit: 'ou-b',
                period: '202605',
                value: '14',
            },
        ]);
    });

    it('skips endemic threshold values when no data element is selected', () => {
        const thresholdMap = new Map<string, EndemicThresholdPoint[]>([
            ['ou-a', [{ period: '202605', value: 12.5 }]],
        ]);

        expect(transformEndemicThresholdsToDataValues(thresholdMap, '')).toEqual([]);
        expect(transformEndemicThresholdsToDataValues(undefined, 'threshold-id')).toEqual([]);
    });
});
