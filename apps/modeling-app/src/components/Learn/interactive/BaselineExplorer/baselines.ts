/*
 * The four built-in baseline models of Chap Core (chap_core/models/builtin), for one place and monthly data.
 * Adapted from the CC BY 4.0 learning material (packages/teaching/src/baselines.ts) and checked against Chap Core.
 *
 * Chap Core turns the values each rule gives into 101 samples (`even_samples`); this does the same and reads the
 * five quantiles the plots draw from those samples. Values are counts of cases, one per month, starting in January.
 */

import { createRandom } from '../SelectionBiasDemo/winnerLuck';

export const BASELINE_IDS = ['seasonal_shift_persistence', 'persistence', 'seasonal_median', 'global_median'] as const;
export type BaselineId = (typeof BASELINE_IDS)[number];

export type Quantiles = {
    q10: number;
    q25: number;
    median: number;
    q75: number;
    q90: number;
};

const N_SAMPLES = 101;
const PERIODS_PER_YEAR = 12;

/** Linear interpolation between order statistics, as numpy's default `np.quantile`. */
export const quantile = (values: number[], level: number): number => {
    if (values.length === 0) throw new Error('quantile of no values');
    const sorted = [...values].sort((a, b) => a - b);
    const position = (sorted.length - 1) * level;
    const below = Math.floor(position);
    const above = Math.min(below + 1, sorted.length - 1);
    return sorted[below] + (sorted[above] - sorted[below]) * (position - below);
};

/** Chap Core's `even_samples`: the values, each repeated about equally often, with their exact median in the middle. */
export const evenSamples = (values: number[]): number[] => {
    const sorted = [...values].sort((a, b) => a - b);
    const nSpread = N_SAMPLES - 1;
    const lower = Array.from({ length: nSpread }, (_, position) => Math.floor(((2 * position + 1) * sorted.length) / (2 * nSpread)));
    const spread = lower.map((index, position) => (position < nSpread / 2
        ? sorted[index]
        : sorted[sorted.length - 1 - lower[nSpread - 1 - position]]));
    const half = nSpread / 2;
    return [...spread.slice(0, half), quantile(sorted, 0.5), ...spread.slice(half)];
};

const quantilesOf = (samples: number[]): Quantiles => ({
    q10: quantile(samples, 0.1),
    q25: quantile(samples, 0.25),
    median: quantile(samples, 0.5),
    q75: quantile(samples, 0.75),
    q90: quantile(samples, 0.9),
});

/** The month of year (1–12) of the value at an index, for a series that starts in January. */
export const monthOf = (index: number) => (index % PERIODS_PER_YEAR) + 1;

const maxHorizon = (training: number[]) => Math.min(PERIODS_PER_YEAR, training.length - 1);

/** Persistence: log differences over each horizon, centred on their median so the middle line is the last value. */
const centredDifferences = (training: number[], horizon: number): number[] => {
    for (let shorter = Math.min(horizon, maxHorizon(training)); shorter > 0; shorter -= 1) {
        const differences: number[] = [];
        for (let t = shorter; t < training.length; t += 1) {
            differences.push(Math.log(training[t] + 1) - Math.log(training[t - shorter] + 1));
        }
        if (differences.length > 1) {
            const samples = evenSamples(differences);
            const middle = quantile(samples, 0.5);
            return samples.map(difference => difference - middle);
        }
    }
    return new Array<number>(N_SAMPLES).fill(0);
};

/** Seasonal shift persistence: ratios (y_t + 1) / (y_t−h + 1) over each horizon h, by the month of t. */
const shiftRatios = (training: number[], horizon: number) => {
    const byMonth = new Map<number, number[]>();
    for (let t = horizon; t < training.length; t += 1) {
        const ratios = byMonth.get(monthOf(t)) ?? [];
        ratios.push((training[t] + 1) / (training[t - horizon] + 1));
        byMonth.set(monthOf(t), ratios);
    }
    return byMonth;
};

/** The month's ratios, else those of the nearest earlier and later months together, else those of all months. */
const ratiosFor = (byMonth: Map<number, number[]>, month: number): number[] | undefined => {
    if (byMonth.size === 0) return undefined;
    const own = byMonth.get(month);
    if (own) return own;
    const months = [...byMonth.keys()];
    const earlier = months.filter(other => other < month);
    const later = months.filter(other => other > month);
    if (earlier.length && later.length) {
        return [...byMonth.get(Math.max(...earlier)) ?? [], ...byMonth.get(Math.min(...later)) ?? []];
    }
    return [...byMonth.values()].flat();
};

const seasonalShiftRatios = (training: number[], horizon: number, month: number): number[] => {
    let single: number[] | undefined;
    for (let shorter = Math.min(horizon, maxHorizon(training)); shorter > 0; shorter -= 1) {
        const ratios = ratiosFor(shiftRatios(training, shorter), month);
        if (ratios && ratios.length > 1) return ratios;
        single ??= ratios;
    }
    return single ?? [1];
};

/**
 * The forecast of a baseline for the `horizon` months after the training data, one set of quantiles per month.
 * The training data must hold at least two values.
 */
export const forecastBaseline = (id: BaselineId, training: number[], horizon: number): Quantiles[] => {
    if (training.length < 2) throw new Error('A baseline needs at least two months of training data');
    const last = training[training.length - 1];
    return Array.from({ length: horizon }, (_, step) => {
        const ahead = step + 1;
        const month = monthOf(training.length - 1 + ahead);
        switch (id) {
            case 'persistence':
                return quantilesOf(centredDifferences(training, ahead).map(difference => Math.max((last + 1) * Math.exp(difference) - 1, 0)));
            case 'seasonal_shift_persistence':
                return quantilesOf(evenSamples(seasonalShiftRatios(training, ahead, month)).map(ratio => Math.max((last + 1) * ratio - 1, 0)));
            case 'seasonal_median': {
                const sameMonth = training.filter((_, index) => monthOf(index) === month);
                return quantilesOf(evenSamples(sameMonth.length ? sameMonth : training));
            }
            case 'global_median':
                return quantilesOf(evenSamples(training));
        }
    });
};

/** The average distance between the median forecast and what was reported, in cases. */
export const meanAbsoluteMiss = (forecasts: Quantiles[], reported: number[]): number => {
    const count = Math.min(forecasts.length, reported.length);
    if (count === 0) return NaN;
    let total = 0;
    for (let index = 0; index < count; index += 1) total += Math.abs(forecasts[index].median - reported[index]);
    return total / count;
};

/** How much bigger or smaller each made-up year is than usual. The fourth year has an outbreak. */
const YEAR_LEVELS = [1, 1.15, 0.85, 1.7, 1.05, 1.25];

/** A made-up monthly case series with a season that peaks around June, starting in January. */
export const makeExampleSeries = (seed = 7): number[] => {
    const random = createRandom(seed);
    return YEAR_LEVELS.flatMap(level => Array.from({ length: PERIODS_PER_YEAR }, (_, monthIndex) => {
        const season = 1 + 0.85 * Math.sin((2 * Math.PI * (monthIndex - 2)) / PERIODS_PER_YEAR);
        const noise = 1 + 0.3 * (random() - 0.5);
        return Math.max(0, Math.round(60 * season * level * noise));
    }));
};
