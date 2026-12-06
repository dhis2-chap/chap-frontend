import { describe, expect, it } from 'vitest';
import {
    CURRENT_YEAR,
    EPIDEMIC_YEAR,
    FORECAST,
    baselineYearRange,
    computeThresholds,
    exceedanceProbability,
    forecastSamples,
    lastCompleteYear,
    makeHistory,
    quantile,
    sampleStd,
    type Observation,
} from './thresholds';

const fullYear = (year: number, cases: (month: number) => number): Observation[] =>
    Array.from({ length: 12 }, (_, index) => ({ year, month: index + 1, cases: cases(index + 1) }));

describe('quantile', () => {
    it('interpolates linearly between the nearest values, like pandas', () => {
        expect(quantile([1, 2, 3, 4], 0.75)).toBeCloseTo(3.25);
        expect(quantile([40, 10, 30, 20, 50], 0.25)).toBe(20);
        expect(quantile([7], 0.9)).toBe(7);
        expect(quantile([], 0.5)).toBeNaN();
    });
});

describe('sampleStd', () => {
    it('divides by n − 1 and needs at least two values', () => {
        expect(sampleStd([2, 4, 4, 4, 5, 5, 7, 9])).toBeCloseTo(2.138, 3);
        expect(sampleStd([5])).toBeNaN();
    });
});

describe('baseline window', () => {
    const history = [...fullYear(1, () => 10), ...fullYear(2, () => 20), { year: 3, month: 1, cases: 99 }];

    it('leaves out a final year that is still in progress', () => {
        expect(lastCompleteYear(history)).toBe(2);
        expect(baselineYearRange(history, 1)).toEqual({ first: 2, last: 2 });
    });

    it('uses every year, the partial one too, for all history', () => {
        expect(baselineYearRange(history, null)).toEqual({ first: 1, last: Infinity });
    });
});

describe('computeThresholds', () => {
    const history = [...fullYear(1, () => 10), ...fullYear(2, () => 20), ...fullYear(3, () => 30), ...fullYear(4, () => 40)];

    it('takes the percentile of the same month in the baseline years', () => {
        const thresholds = computeThresholds(history, { strategy: 'percentile', percentile: 75, baselineYears: 2 });
        expect(thresholds).toHaveLength(12);
        expect(thresholds[0]).toBeCloseTo(37.5);
    });

    it('adds k standard deviations to the mean of the same month in all years', () => {
        const thresholds = computeThresholds(history, { strategy: 'seasonal', stdMultiplier: 2 });
        expect(thresholds[5]).toBeCloseTo(25 + 2 * sampleStd([10, 20, 30, 40]));
    });

    it('cannot draw mean + k*std from a single year', () => {
        const thresholds = computeThresholds(fullYear(1, () => 10), { strategy: 'seasonal', stdMultiplier: 2 });
        expect(thresholds.every(Number.isNaN)).toBe(true);
    });
});

describe('exceedanceProbability', () => {
    it('is the share of possible values strictly above the threshold', () => {
        expect(exceedanceProbability([10, 20, 30, 40], 20)).toBe(0.5);
        expect(exceedanceProbability([10, 20], Number.NaN)).toBeNaN();
    });

    it('is about one half at the median of the made-up forecast', () => {
        expect(exceedanceProbability(forecastSamples(100, 0.2), 100)).toBe(0.5);
    });
});

describe('the made-up district', () => {
    const history = makeHistory();

    it('has six complete years and a year in progress', () => {
        expect(lastCompleteYear(history)).toBe(CURRENT_YEAR - 1);
    });

    it('shows how one epidemic year lifts mean + 2 SD far above the 75th percentile', () => {
        const may = FORECAST[1].month - 1;
        const seasonal = computeThresholds(history, { strategy: 'seasonal', stdMultiplier: 2 })[may];
        const percentile = computeThresholds(history, { strategy: 'percentile', percentile: 75, baselineYears: 5 })[may];
        expect(seasonal).toBeGreaterThan(percentile * 1.5);
    });

    it('drops the epidemic year from a three-year baseline', () => {
        expect(baselineYearRange(history, 3).first).toBeGreaterThan(EPIDEMIC_YEAR);
        expect(baselineYearRange(history, 5).first).toBeLessThanOrEqual(EPIDEMIC_YEAR);
    });
});
