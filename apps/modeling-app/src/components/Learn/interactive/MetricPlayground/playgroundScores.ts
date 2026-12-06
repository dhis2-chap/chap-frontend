/*
 * The scoring behind the MetricPlayground, written to match Chap Core (chap_core/assessment/metrics):
 *
 * - MAE scores the median of the forecast samples (DeterministicMetric uses np.median).
 * - CRPS uses the order-statistic estimator of E|X − y| − ½ E|X − X′| (crps.py).
 * - Coverage is 1 when the reported value is inside the band read from the samples, else 0 (percentile_coverage.py).
 * - Winkler is the band width plus 2 ÷ α times the distance outside it, with α = 1 − band share (winkler_score.py).
 * - Percentiles interpolate linearly between the sorted samples, as np.percentile does by default.
 *   makeSamples returns its values in ascending order, so the sorting is skipped for them.
 *
 * The forecast is made up: evenly spread samples of a log-logistic distribution around a median,
 * so it is skewed to the right like case counts and has no randomness.
 */

export type PlaygroundMetric = 'mae' | 'crps' | 'coverage' | 'winkler';

/** The two bands Chap scores: the 80% band (10th to 90th percentile) and the 50% band (25th to 75th). */
export type Band = '10_90' | '25_75';

export const BAND_PERCENTILES: Record<Band, [number, number]> = {
    '10_90': [10, 90],
    '25_75': [25, 75],
};

/** The share of reported values a band should hold: Chap's coverage target. */
export const BAND_TARGET: Record<Band, number> = {
    '10_90': 0.8,
    '25_75': 0.5,
};

/** α in the Winkler score: the share of outcomes the band leaves out. */
export const bandAlpha = (band: Band) => {
    const [low, high] = BAND_PERCENTILES[band];
    return 1 - (high - low) / 100;
};

/** The multiplier of the distance outside the band in the Winkler score, 2 ÷ α, rounded for display. */
export const penaltyFactor = (band: Band) => Math.round(2 / bandAlpha(band));

const mean = (values: number[]) => (values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : Number.NaN);

/** The samples in ascending order, without copying them when they already are. */
const ascending = (samples: number[]) =>
    samples.every((value, index) => index === 0 || samples[index - 1] <= value) ? samples : [...samples].sort((a, b) => a - b);

/** The p-th percentile (0 to 100) of the samples, with linear interpolation like np.percentile. */
export const percentile = (samples: number[], p: number) => {
    const sorted = ascending(samples);
    if (sorted.length === 0) return Number.NaN;
    const position = (p / 100) * (sorted.length - 1);
    const below = Math.floor(position);
    const above = Math.min(below + 1, sorted.length - 1);
    return sorted[below] + (position - below) * (sorted[above] - sorted[below]);
};

export const median = (samples: number[]) => percentile(samples, 50);

/** How far the median forecast is from the reported value, as MAE counts one period. */
export const absoluteError = (samples: number[], observed: number) => Math.abs(median(samples) - observed);

/** CRPS of one forecast, from its samples, as Chap Core computes it. */
export const crps = (samples: number[], observed: number) => {
    const n = samples.length;
    const distance = mean(samples.map(value => Math.abs(value - observed)));
    if (n === 0) return distance;
    const sorted = ascending(samples);
    const spread = sorted.reduce((sum, value, index) => sum + (2 * (index + 1) - n - 1) * value, 0) / (n * n);
    return distance - spread;
};

/** Winkler score of the interval [low, high] that leaves out the share alpha. */
export const winkler = (low: number, high: number, observed: number, alpha: number) => {
    const width = high - low;
    if (observed < low) return width + (2 / alpha) * (low - observed);
    if (observed > high) return width + (2 / alpha) * (observed - high);
    return width;
};

export const bandOf = (samples: number[], band: Band) => {
    const [low, high] = BAND_PERCENTILES[band];
    return { low: percentile(samples, low), high: percentile(samples, high) };
};

export const winklerOf = (samples: number[], observed: number, band: Band) => {
    const { low, high } = bandOf(samples, band);
    return winkler(low, high, observed, bandAlpha(band));
};

export const isInside = (samples: number[], observed: number, band: Band) => {
    const { low, high } = bandOf(samples, band);
    return low <= observed && observed <= high;
};

const logit = (p: number) => Math.log(p / (1 - p));

/** Evenly spread values of a log-logistic distribution: the made-up forecast, or the made-up truth. */
export const makeSamples = (center: number, spread: number, count = 200) =>
    Array.from({ length: count }, (_, index) => center * Math.exp(spread * logit((index + 0.5) / count)));

export type ForecastScores = {
    median: number;
    mae: number;
    crps: number;
    winkler: number;
    inside: boolean;
};

/** Every score of one forecast against one reported value, with Winkler and inside for the given band. */
export const scoreOne = (samples: number[], observed: number, band: Band): ForecastScores => ({
    median: median(samples),
    mae: absoluteError(samples, observed),
    crps: crps(samples, observed),
    winkler: winklerOf(samples, observed, band),
    inside: isInside(samples, observed, band),
});

export type PeriodScores = {
    mae: number;
    crps: number;
    winkler: number;
    /** Share of reported values inside the band. */
    coverage: number;
    insideCount: number;
};

/** The same forecast scored against many reported values, averaged as Chap aggregates a backtest. */
export const scoreMany = (samples: number[], reported: number[], band: Band): PeriodScores => {
    const scores = reported.map(observed => scoreOne(samples, observed, band));
    const insideCount = scores.filter(score => score.inside).length;
    return {
        mae: mean(scores.map(score => score.mae)),
        crps: mean(scores.map(score => score.crps)),
        winkler: mean(scores.map(score => score.winkler)),
        coverage: reported.length ? insideCount / reported.length : Number.NaN,
        insideCount,
    };
};
