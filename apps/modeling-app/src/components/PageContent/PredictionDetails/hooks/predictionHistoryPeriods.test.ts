import { expect, it } from 'vitest';
import { getPredictionHistoryPeriods } from './predictionHistoryPeriods';

it.each([
    ['202412', '202301', '202412', 24],
    ['2024W01', '2022W2', '2024W1', 104],
    ['2024SunW01', '2022SunW2', '2024SunW1', 104],
    ['20240229', '20220302', '20240229', 730],
] as const)('builds the inclusive history window ending at %s', (lastPeriod, start, end, count) => {
    const periods = getPredictionHistoryPeriods(lastPeriod, []);
    expect([periods[0], periods.at(-1), periods.length]).toEqual([start, end, count]);
});

it('ends history before the earliest forecast when older datasets lack a last period', () => {
    const entries = ['202503', '202501'].map(period => ({ period, orgUnit: 'A', quantile: 0.5, value: 1 }));
    expect(getPredictionHistoryPeriods(null, entries)).toEqual(getPredictionHistoryPeriods('202412', []));
});
