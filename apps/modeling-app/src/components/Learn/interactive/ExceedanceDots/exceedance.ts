/*
 * Exceedance probability counted dot by dot, as Chap Core raises a signal (chap_core/services/alert_service.py
 * raise_alerts_for_prediction): the share of the forecast's possible values strictly above the threshold, and a
 * signal when that share reaches the minimum probability.
 */

import { FORECAST, forecastSamples } from '../ThresholdDemo/thresholds';

/** The made-up possible values for one month: the May forecast of ThresholdDemo, 100 values around a median of 125. */
export const defaultValues = (): number[] => {
    const month = FORECAST[1];
    return forecastSamples(month.median, month.spread);
};

export const DEFAULT_THRESHOLD = 140;

/** How many values lie strictly above the threshold. A value equal to the threshold does not count. */
export const countAbove = (values: number[], threshold: number): number =>
    values.filter(value => value > threshold).length;

/** The probability in whole percent, rounded. */
export const percentAbove = (values: number[], threshold: number): number =>
    (values.length === 0 ? 0 : Math.round((countAbove(values, threshold) / values.length) * 100));

/** A level fires when the share above the threshold reaches its minimum probability (in percent), inclusive. */
export const isSignalRaised = (values: number[], threshold: number, minProbability: number): boolean =>
    values.length > 0 && countAbove(values, threshold) * 100 >= minProbability * values.length;

/** A round range for the threshold slider and the axis, covering every value. */
export const valueRange = (values: number[], step = 10): { min: number; max: number } => {
    if (values.length === 0) return { min: 0, max: step };
    const min = Math.floor(Math.min(...values) / step) * step;
    const max = Math.ceil(Math.max(...values) / step) * step;
    return { min, max: max > min ? max : min + step };
};

export type PlacedDot = { value: number; x: number; row: number };

/**
 * Places each value at its own x position (0 to `width`), stacked in rows so that no two dots in a row are closer
 * than `diameter`. Values are placed from low to high, each in the lowest row with room, like a dot plot.
 */
export const stackDots = (values: number[], range: { min: number; max: number }, width: number, diameter: number): PlacedDot[] => {
    const span = range.max - range.min || 1;
    const lastXInRow: number[] = [];
    return [...values].sort((a, b) => a - b).map((value) => {
        const x = ((value - range.min) / span) * width;
        let row = lastXInRow.findIndex(lastX => x - lastX >= diameter);
        if (row === -1) row = lastXInRow.length;
        lastXInRow[row] = x;
        return { value, x, row };
    });
};
