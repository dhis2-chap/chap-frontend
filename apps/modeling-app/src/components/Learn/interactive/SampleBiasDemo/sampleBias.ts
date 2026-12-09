/*
 * Ratio Above Truth as Chap Core computes it (chap_core/assessment/metrics/above_truth.py): for each
 * forecast, the share of its samples strictly above the reported value, then the mean over forecasts.
 * 0.5 means no lean, above 0.5 forecasts too high, below 0.5 forecasts too low.
 */

export type DemoForecast = {
    /** Median forecast, in cases. */
    median: number;
    reported: number;
};

/** Made-up months where the reported value lands above the median four times and below it four times. */
export const DEMO_FORECASTS: DemoForecast[] = [
    { median: 40, reported: 44 },
    { median: 55, reported: 50 },
    { median: 80, reported: 92 },
    { median: 120, reported: 110 },
    { median: 150, reported: 160 },
    { median: 110, reported: 104 },
    { median: 70, reported: 75 },
    { median: 45, reported: 41 },
];

export const SAMPLE_COUNT = 20;
/** Half the width of an honest forecast, as a share of its median. */
export const HONEST_SPREAD = 0.5;
/** Half the width of a forecast that is far too sure. */
export const NARROW_SPREAD = 0.04;

/**
 * Evenly spread samples from median − spread × width to median + spread × width. The width defaults to the
 * median, so a spread of 0.5 runs from half the median to one and a half times it.
 */
export const makeSamples = (median: number, spread: number, count = SAMPLE_COUNT, width = median): number[] =>
    Array.from({ length: count }, (_, index) => median + width * spread * ((2 * (index + 0.5)) / count - 1));

/** Share of samples strictly above the reported value, as Chap Core counts them. */
export const ratioAboveTruth = (samples: number[], reported: number) =>
    samples.length === 0 ? Number.NaN : samples.filter(sample => sample > reported).length / samples.length;

export type ScoredForecast = DemoForecast & {
    samples: number[];
    ratio: number;
};

/**
 * Shifts every forecast by a share of its median (0.2 is 20% higher), draws its samples and scores it. The band
 * keeps the width of the unshifted forecast, so shifting up and down by the same share moves the ratio about
 * equally far from 0.5.
 */
export const scoreForecasts = (forecasts: DemoForecast[], shift: number, spread: number): ScoredForecast[] =>
    forecasts.map((forecast) => {
        const median = forecast.median * (1 + shift);
        const samples = makeSamples(median, spread, SAMPLE_COUNT, forecast.median);
        return { median, reported: forecast.reported, samples, ratio: ratioAboveTruth(samples, forecast.reported) };
    });

export const meanRatio = (scored: ScoredForecast[]) =>
    scored.length === 0 ? Number.NaN : scored.reduce((sum, item) => sum + item.ratio, 0) / scored.length;

/*
 * The Modeling App highlights a score more than this far from its target. Kept here so the demo has no app
 * imports; the source is TARGET_TOLERANCE in PageContent/EvaluationDetails/EvaluationMetricsWidget/metricCatalog.ts.
 */
export const TOLERANCE = 0.15;

export type Lean = 'high' | 'low' | 'none';

/** Compared as the app compares, without rounding, so a score the app highlights also leans here. */
export const leanOf = (ratio: number): Lean => {
    if (!(Math.abs(ratio - 0.5) > TOLERANCE)) return 'none';
    return ratio > 0.5 ? 'high' : 'low';
};

/** True when every forecast has all its samples on one side of the reported value, as a far too sure forecast does. */
export const allOnOneSide = (scored: ScoredForecast[]) =>
    scored.length > 0 && scored.every(item => item.ratio === 0 || item.ratio === 1);
