/*
 * What three of Chap Core's future-weather providers hand a model for the months after the now-point, for one place
 * and monthly data (chap_core/assessment/weather_providers):
 *
 * - climatology: a regression on month of year, fitted on the history, which gives the mean of each month
 *   (climatology.py, _fit_climatology in chap_core/climate_predictor.py);
 * - damped persistence: that mean plus the last month's difference from it, multiplied by phi for every month ahead
 *   (damped_persistence.py). Chap Core estimates phi from each place's own data; the example uses 0.5, so the
 *   difference halves each month;
 * - observed: the weather that really fell (observed.py, leaks_future_data=True).
 *
 * Values are made-up rainfall in mm, one per month. The history starts in January.
 */

export const WEATHER_PROVIDER_IDS = ['climatology', 'damped', 'observed'] as const;
export type WeatherProviderId = (typeof WEATHER_PROVIDER_IDS)[number];

const MONTHS_PER_YEAR = 12;

/** How much of the last month's difference from usual is kept for each month ahead. */
export const EXAMPLE_DAMPING = 0.5;

/** Made-up rainfall over 2.5 years, January to June, with a June far wetter than usual. */
export const EXAMPLE_HISTORY = [
    18, 27, 48, 85, 135, 175, 195, 165, 115, 72, 33, 22,
    22, 23, 52, 95, 145, 185, 205, 175, 125, 68, 37, 18,
    20, 25, 50, 90, 140, 240,
];

/** What really fell in the three months after the now-point (July to September): the wet spell went on. */
export const EXAMPLE_FUTURE = [245, 205, 140];

/** Month of year, 0 for January, of a position counted from the first month of the history. */
export const monthOfYear = (index: number) => ((index % MONTHS_PER_YEAR) + MONTHS_PER_YEAR) % MONTHS_PER_YEAR;

const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

/** The mean of the history in the same month of the year as `index`, or of all of it when that month never occurs. */
export const climatologyAt = (history: number[], index: number) => {
    if (history.length === 0) return 0;
    const sameMonth = history.filter((_, position) => monthOfYear(position) === monthOfYear(index));
    return mean(sameMonth.length > 0 ? sameMonth : history);
};

/** The weather a provider gives the model for each of the `months` months after the history. */
export const provideWeather = (
    provider: WeatherProviderId,
    history: number[],
    future: number[],
    damping = EXAMPLE_DAMPING,
): number[] => {
    if (provider === 'observed') return [...future];
    const last = history.length - 1;
    const anomaly = last >= 0 ? history[last] - climatologyAt(history, last) : 0;
    return future.map((_, step) => {
        const usual = climatologyAt(history, history.length + step);
        return provider === 'damped' ? usual + damping ** (step + 1) * anomaly : usual;
    });
};
