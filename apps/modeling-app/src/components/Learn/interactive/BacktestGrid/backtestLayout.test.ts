import { describe, expect, it } from 'vitest';
import { getMinimumEvaluationPeriods } from '@/components/NewEvaluationForm/hooks/backtestDefaults';
import {
    CHAP_CORE_BACKTEST_DEFAULTS,
    backtestWindowLength,
    layoutBacktest,
    makePeriods,
    maxForecastsPerPeriod,
    minimumPeriods,
    retrainSplitIndices,
} from './backtestLayout';

describe('layoutBacktest', () => {
    it('places the splits as Chap Core does, counted back from the end of the data', () => {
        // The example in the docstring of chap-core's train_test_generator: 20 periods, 3 forecast periods, 2 splits, step 1.
        const layout = layoutBacktest(20, { nPeriods: 3, nSplits: 2, stride: 1, nRetrain: 1 });
        expect(layout?.trainEnd).toBe(15);
        expect(layout?.splits.map(({ point, first, last }) => [point, first, last])).toEqual([[15, 16, 18], [16, 17, 19]]);
        expect(layout?.windowLength).toBe(4);
    });

    it('ends the last forecast with the last period of the data', () => {
        const layout = layoutBacktest(60, { nPeriods: 12, nSplits: 7, stride: 4, nRetrain: 1 });
        expect(layout?.splits.at(-1)?.last).toBe(59);
        expect(layout?.splits.map(split => split.point)).toEqual([23, 27, 31, 35, 39, 43, 47]);
    });

    it('trains at evenly spaced splits, always the first', () => {
        const layout = layoutBacktest(100, { nPeriods: 3, nSplits: 7, stride: 1, nRetrain: 2 });
        expect(layout?.splits.flatMap((split, index) => (split.trains ? [index] : []))).toEqual([0, 3]);
    });

    it('keeps the model of the last training run until the next one', () => {
        const layout = layoutBacktest(100, { nPeriods: 3, nSplits: 7, stride: 1, nRetrain: 2 });
        const points = layout?.splits.map(split => split.point) ?? [];
        expect(layout?.splits.map(split => split.trainedUpTo)).toEqual([
            points[0], points[0], points[0], points[3], points[3], points[3], points[3],
        ]);
    });

    it('needs exactly as many periods as the app asks for before it lets you start an evaluation', () => {
        for (const parameters of [
            { nPeriods: 3, nSplits: 7, stride: 1, nRetrain: 1 },
            { nPeriods: 12, nSplits: 7, stride: 4, nRetrain: 1 },
            { nPeriods: 1, nSplits: 1, stride: 1, nRetrain: 1 },
        ]) {
            const minimum = getMinimumEvaluationPeriods('month', parameters) ?? 0;
            expect(minimumPeriods(parameters)).toBe(minimum);
            expect(getMinimumEvaluationPeriods('week', parameters)).toBe(minimum);
            expect(layoutBacktest(minimum, parameters)).not.toBeNull();
            expect(layoutBacktest(minimum - 1, parameters)).toBeNull();
        }
    });
});

describe('retrainSplitIndices', () => {
    it('matches the example in chap-core', () => {
        expect([...retrainSplitIndices(7, 2)]).toEqual([0, 3]);
    });

    it('trains once at the first split by default, and at every split at most', () => {
        expect([...retrainSplitIndices(7, 1)]).toEqual([0]);
        expect([...retrainSplitIndices(4, 9)]).toEqual([0, 1, 2, 3]);
    });
});

describe('overlap', () => {
    it('counts how many splits forecast the same period', () => {
        expect(backtestWindowLength({ nPeriods: 3, nSplits: 7, stride: 1 })).toBe(9);
        expect(maxForecastsPerPeriod({ nPeriods: 3, nSplits: 7, stride: 1 })).toBe(3);
        expect(maxForecastsPerPeriod({ nPeriods: 3, nSplits: 7, stride: 3 })).toBe(1);
        expect(maxForecastsPerPeriod({ nPeriods: 12, nSplits: 2, stride: 1 })).toBe(2);
    });
});

describe('defaults', () => {
    it('need 10 months or 37 weeks', () => {
        expect(minimumPeriods(CHAP_CORE_BACKTEST_DEFAULTS.MONTH)).toBe(10);
        expect(minimumPeriods(CHAP_CORE_BACKTEST_DEFAULTS.WEEK)).toBe(37);
    });
});

describe('makePeriods', () => {
    it('counts months back from the last one, across years', () => {
        expect(makePeriods('MONTH', 3, { year: 2025, period: 2 })).toEqual([
            { year: 2024, period: 12 },
            { year: 2025, period: 1 },
            { year: 2025, period: 2 },
        ]);
    });

    it('numbers weeks 1 to 52', () => {
        expect(makePeriods('WEEK', 2, { year: 2025, period: 1 })).toEqual([
            { year: 2024, period: 52 },
            { year: 2025, period: 1 },
        ]);
    });
});
