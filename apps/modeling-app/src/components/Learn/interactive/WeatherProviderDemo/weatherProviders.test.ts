import { describe, expect, it } from 'vitest';
import {
    EXAMPLE_FUTURE,
    EXAMPLE_HISTORY,
    climatologyAt,
    monthOfYear,
    provideWeather,
} from './weatherProviders';

describe('weatherProviders', () => {
    it('counts months of the year from a January start', () => {
        expect(monthOfYear(0)).toBe(0);
        expect(monthOfYear(13)).toBe(1);
        expect(monthOfYear(-1)).toBe(11);
    });

    it('gives the mean of the same month in earlier years as the climatology', () => {
        const history = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 30, 40];
        expect(climatologyAt(history, 12)).toBe(20);
        expect(climatologyAt(history, 14)).toBe(30);
    });

    it('falls back to the mean of all months for a month the history never had', () => {
        expect(climatologyAt([10, 20, 30], 5)).toBe(20);
    });

    it('adds the last month\'s difference from usual to the climatology, halved each month ahead', () => {
        const history = [100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 160];
        // December's usual is (100 + 160) / 2 = 130, so December was 30 above it. January's usual is 100.
        expect(provideWeather('damped', history, [0, 0, 0])).toEqual([115, 107.5, 103.75]);
        expect(provideWeather('climatology', history, [0, 0, 0])).toEqual([100, 100, 100]);
    });

    it('hands over what really happened only with Observed weather', () => {
        expect(provideWeather('observed', EXAMPLE_HISTORY, EXAMPLE_FUTURE)).toEqual(EXAMPLE_FUTURE);
    });

    it('tells the story of the caption with the example data', () => {
        const miss = (given: number[]) => given.reduce((sum, value, step) => sum + Math.abs(value - EXAMPLE_FUTURE[step]), 0);
        const climatology = provideWeather('climatology', EXAMPLE_HISTORY, EXAMPLE_FUTURE);
        const damped = provideWeather('damped', EXAMPLE_HISTORY, EXAMPLE_FUTURE);
        expect(climatology).toEqual([200, 170, 120]);
        expect(damped).toEqual([220, 180, 125]);
        expect(miss(damped)).toBeLessThan(miss(climatology));
        expect(miss(provideWeather('observed', EXAMPLE_HISTORY, EXAMPLE_FUTURE))).toBe(0);
    });
});
