import type { HighChartsData } from '@dhis2-chap/ui';

/** Periods of history drawn before the first forecast, for context. */
const HISTORY_PERIODS = 12;

/**
 * One series over every evaluated period, from an evaluation's forecast windows ordered by when
 * they were made. A period that several windows predicted keeps the forecast made longest before
 * it, the hardest one, so the picture does not flatter the model.
 */
export const stitchForecasts = (windows: HighChartsData[]): HighChartsData => {
    const data: Required<HighChartsData> = { periods: [], ranges: [], averages: [], midranges: [], realValues: [] };
    /** A median or an interval; either can be missing without the other. */
    const hasForecast = (window: HighChartsData, index: number) => window.ranges[index] != null || window.averages[index] != null;
    const first = windows.find(window => window.periods.some((_, index) => hasForecast(window, index)));
    if (!first) return data;
    const firstForecast = first.periods.findIndex((_, index) => hasForecast(first, index));

    /** A period without a forecast: history before the first one, or a period between windows. */
    const pushActual = (window: HighChartsData, index: number) => {
        data.periods.push(window.periods[index]);
        data.ranges.push(null);
        data.averages.push(null);
        data.midranges.push(null);
        data.realValues.push(window.realValues?.[index] ?? null);
    };

    for (let index = Math.max(0, firstForecast - HISTORY_PERIODS); index < firstForecast; index++) {
        pushActual(first, index);
    }
    windows.forEach(window => window.periods.forEach((period, index) => {
        if (!hasForecast(window, index) || data.periods.includes(period)) return;
        // Splits further apart than they forecast leave periods no window predicted. They are kept, so the chart does not join the windows across them.
        const previous = window.periods.indexOf(data.periods[data.periods.length - 1]);
        if (previous !== -1) {
            for (let gap = previous + 1; gap < index; gap++) pushActual(window, gap);
        }
        data.periods.push(period);
        data.ranges.push(window.ranges[index]);
        data.averages.push(window.averages[index]);
        data.midranges.push(window.midranges?.[index] ?? null);
        data.realValues.push(window.realValues?.[index] ?? null);
    }));

    return data;
};
