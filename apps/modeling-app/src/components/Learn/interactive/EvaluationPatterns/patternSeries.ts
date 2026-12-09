/*
 * Made-up evaluation results that show the common patterns of a forecast plot: one good model
 * and four ways a model can look wrong. Every pattern is checked against the same reported cases.
 * The numbers are invented for teaching; they come from no real place or model.
 */

export const EVALUATION_PATTERN_IDS = ['good', 'lagging', 'too-wide', 'too-narrow', 'missed-peak'] as const;

export type EvaluationPatternId = (typeof EVALUATION_PATTERN_IDS)[number];

export type PatternSeries = {
    reported: number[];
    median: number[];
    low80: number[];
    high80: number[];
    low50: number[];
    high50: number[];
};

/** Fourteen months of a season that peaks in month 8. */
export const REPORTED = [42, 38, 45, 60, 95, 150, 210, 240, 190, 120, 75, 52, 44, 40];

/** What a usual year looks like: the same season with a lower peak. */
const USUAL_YEAR = [40, 40, 46, 58, 80, 105, 125, 130, 115, 90, 65, 50, 44, 41];

/**
 * How far each reported value lands from the good model's median, in units of its spread.
 * Two of fourteen are outside the 80% band (beyond 1.28) and seven inside the 50% band (within 0.67),
 * which is what an honest band looks like.
 */
const MISS_IN_SPREADS = [0.3, -0.8, 0.5, -1.0, 0.2, 1.5, -0.6, -0.9, 0.4, -1.6, 0.7, -0.3, 1.1, -0.5];

const Z80 = 1.2816;
const Z50 = 0.6745;

/** The spread of an honest forecast: wider when more cases are expected. */
const honestSpread = (level: number) => 0.15 * level + 4;

const withBands = (reported: number[], median: number[], spread: (median: number, index: number) => number): PatternSeries => ({
    reported,
    median,
    low80: median.map((value, index) => Math.max(0, value - Z80 * spread(value, index))),
    high80: median.map((value, index) => value + Z80 * spread(value, index)),
    low50: median.map((value, index) => Math.max(0, value - Z50 * spread(value, index))),
    high50: median.map((value, index) => value + Z50 * spread(value, index)),
});

const goodMedian = REPORTED.map((value, index) => Math.max(0, value - MISS_IN_SPREADS[index] * honestSpread(value)));

export const makePattern = (pattern: EvaluationPatternId): PatternSeries => {
    switch (pattern) {
        case 'lagging':
            // Repeats the last month it saw, so it is always one month late.
            return withBands(REPORTED, REPORTED.map((value, index) => (index === 0 ? value : REPORTED[index - 1])), honestSpread);
        case 'too-wide':
            return withBands(REPORTED, goodMedian, value => 0.9 * value + 40);
        case 'too-narrow':
            return withBands(REPORTED, goodMedian, value => 0.03 * value + 1);
        case 'missed-peak':
            return withBands(REPORTED, USUAL_YEAR, honestSpread);
        case 'good':
        default:
            // The spread the misses were measured in, so the misses land exactly where MISS_IN_SPREADS puts them.
            return withBands(REPORTED, goodMedian, (_, index) => honestSpread(REPORTED[index]));
    }
};

/** How many reported values fall inside a band. */
export const countInside = (values: number[], low: number[], high: number[]) =>
    values.filter((value, index) => value >= low[index] && value <= high[index]).length;

/** The average width of a band, in cases. */
export const averageWidth = (low: number[], high: number[]) =>
    low.reduce((sum, value, index) => sum + (high[index] - value), 0) / Math.max(low.length, 1);
