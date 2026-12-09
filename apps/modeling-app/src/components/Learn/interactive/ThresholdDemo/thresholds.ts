/*
 * Threshold strategies as Chap Core computes them (chap_core/assessment/thresholds), on made-up data.
 *
 * - Seasonal mean + k*std: per month, the mean plus k sample standard deviations of every year in the data.
 * - Seasonal percentile (WHO): per month, a percentile of the most recent complete years. A partial final year
 *   is left out of the baseline. Percentiles use linear interpolation, like pandas.
 * - Exceedance probability: the share of the forecast's possible values strictly above the threshold.
 */

import { quantile as linearQuantile } from '../BaselineExplorer/baselines';

export type Observation = { year: number; month: number; cases: number };

export type ThresholdStrategy = 'percentile' | 'seasonal';

export type ThresholdSettings =
    | { strategy: 'seasonal'; stdMultiplier: number }
    | { strategy: 'percentile'; percentile: number; baselineYears: number | null };

export const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

/** Percentile of the values, q as a fraction, with linear interpolation. NaN when there are no values, as for a month without history. */
export const quantile = (values: number[], q: number): number => (values.length === 0 ? NaN : linearQuantile(values, q));

/** Sample standard deviation (divides by n − 1). One value has no spread to measure, so it gives NaN. */
export const sampleStd = (values: number[]): number => {
    if (values.length < 2) return NaN;
    const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
    const squares = values.reduce((sum, value) => sum + (value - mean) ** 2, 0);
    return Math.sqrt(squares / (values.length - 1));
};

/** The latest year with all twelve months, or the year before the latest when that one is still in progress. */
export const lastCompleteYear = (observations: Observation[]): number => {
    const latest = Math.max(...observations.map(observation => observation.year));
    const monthsInLatest = new Set(observations.filter(observation => observation.year === latest).map(observation => observation.month));
    return monthsInLatest.size < 12 ? latest - 1 : latest;
};

/** The years a percentile threshold is computed from. Null means all history. */
export const baselineYearRange = (observations: Observation[], baselineYears: number | null) => {
    if (baselineYears === null) {
        return { first: Math.min(...observations.map(observation => observation.year)), last: Infinity };
    }
    const last = lastCompleteYear(observations);
    return { first: last - baselineYears + 1, last };
};

const casesInMonth = (observations: Observation[], month: number) =>
    observations.filter(observation => observation.month === month).map(observation => observation.cases);

/** One threshold per calendar month, January first. NaN where the history is too short to compute one. */
export const computeThresholds = (observations: Observation[], settings: ThresholdSettings): number[] => {
    if (settings.strategy === 'seasonal') {
        return MONTHS.map((month) => {
            const values = casesInMonth(observations, month);
            if (values.length === 0) return NaN;
            const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
            return mean + settings.stdMultiplier * sampleStd(values);
        });
    }
    const { first, last } = baselineYearRange(observations, settings.baselineYears);
    const window = observations.filter(observation => observation.year >= first && observation.year <= last);
    return MONTHS.map(month => quantile(casesInMonth(window, month), settings.percentile / 100));
};

/** Share of the possible values above the threshold, from 0 to 1. NaN when there is no threshold. */
export const exceedanceProbability = (samples: number[], threshold: number): number => {
    if (!Number.isFinite(threshold) || samples.length === 0) return NaN;
    return samples.filter(sample => sample > threshold).length / samples.length;
};

/** Evenly spread possible values around a median, wider on the high side, as count forecasts often are. */
export const forecastSamples = (median: number, spread: number, count = 100): number[] =>
    Array.from({ length: count }, (_, index) => {
        const p = (index + 0.5) / count;
        return median * Math.exp(spread * Math.log(p / (1 - p)));
    });

// A made-up district: a rainy-season peak mid-year, six complete years, an epidemic in year 2
// and the first three months of year 7. Nothing here comes from a real place.
const TYPICAL_MONTH = [30, 28, 34, 55, 100, 140, 125, 85, 52, 38, 32, 29];
const YEAR_LEVEL: Record<number, number> = { 1: 0.95, 2: 1, 3: 1.1, 4: 0.9, 5: 1.05, 6: 1, 7: 1.1 };
export const EPIDEMIC_YEAR = 2;
export const CURRENT_YEAR = 7;
const CURRENT_YEAR_MONTHS = 3;

export const makeHistory = (): Observation[] =>
    Object.keys(YEAR_LEVEL).map(Number).flatMap(year => MONTHS
        .filter(month => year < CURRENT_YEAR || month <= CURRENT_YEAR_MONTHS)
        .map((month) => {
            const epidemic = year === EPIDEMIC_YEAR && month >= 5 && month <= 8 ? 2.4 : 1;
            const wiggle = 1 + 0.1 * Math.sin(year * 2.3 + month * 1.7);
            return { year, month, cases: Math.round(TYPICAL_MONTH[month - 1] * YEAR_LEVEL[year] * epidemic * wiggle) };
        }));

/** The made-up forecast for the next three months of year 7. */
export const FORECAST = [
    { month: 4, median: 62, spread: 0.2 },
    { month: 5, median: 125, spread: 0.2 },
    { month: 6, median: 190, spread: 0.2 },
];
