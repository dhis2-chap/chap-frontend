/** The five quantiles Chap reports for each forecast, lowest first. */
export type ForecastQuantiles = {
    q10: number;
    q25: number;
    q50: number;
    q75: number;
    q90: number;
};

export type ExampleForecast = {
    /** Cases reported up to now, oldest first. */
    reported: number[];
    /** One entry per period ahead: the first is one period after the last reported value. */
    forecast: ForecastQuantiles[];
};

// Made-up numbers: a season past its peak, forecast four months ahead.
const EXAMPLE_REPORTED = [60, 72, 95, 130, 150, 138, 110, 96];
const EXAMPLE_MEDIAN = [88, 80, 74, 70];
const EXAMPLE_SPREAD = [12, 22, 31, 38];

// Standard normal quantiles for 25% and 10%; cases are skewed upwards, so the upper side is wider.
const Z25 = 0.674;
const Z10 = 1.2816;
const LOWER_SKEW = 0.85;
const UPPER_SKEW = 1.15;

/** A synthetic forecast whose band widens the further ahead it looks. */
export const makeExampleForecast = (
    reported: number[] = EXAMPLE_REPORTED,
    median: number[] = EXAMPLE_MEDIAN,
    spread: number[] = EXAMPLE_SPREAD,
): ExampleForecast => ({
    reported,
    forecast: median.map((m, index) => {
        const s = spread[index] ?? spread[spread.length - 1] ?? 0;
        return {
            q10: Math.max(0, Math.round(m - Z10 * s * LOWER_SKEW)),
            q25: Math.max(0, Math.round(m - Z25 * s * LOWER_SKEW)),
            q50: Math.round(m),
            q75: Math.round(m + Z25 * s * UPPER_SKEW),
            q90: Math.round(m + Z10 * s * UPPER_SKEW),
        };
    }),
});

/** Width of the 80% band, from the 10th to the 90th percentile. */
export const width80 = (quantiles: ForecastQuantiles) => quantiles.q90 - quantiles.q10;
