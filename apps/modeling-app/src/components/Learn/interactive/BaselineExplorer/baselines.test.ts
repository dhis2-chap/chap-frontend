import { describe, expect, it } from 'vitest';
import {
    BASELINE_IDS,
    evenSamples,
    forecastBaseline,
    makeExampleSeries,
    meanAbsoluteMiss,
    monthOf,
    quantile,
} from './baselines';

/** Three identical years: each month is its number times ten. */
const REPEATING = Array.from({ length: 36 }, (_, index) => monthOf(index) * 10);

describe('baselines', () => {
    it('interpolates quantiles like numpy', () => {
        expect(quantile([1, 2, 3, 4], 0.5)).toBe(2.5);
        expect(quantile([10, 0, 20], 0.25)).toBe(5);
        expect(quantile([7], 0.9)).toBe(7);
    });

    it('makes 101 sorted samples around the exact median, as Chap Core does', () => {
        const samples = evenSamples([5, 1, 3, 2]);
        expect(samples).toHaveLength(101);
        expect(samples[50]).toBe(2.5);
        expect([...samples].sort((a, b) => a - b)).toEqual(samples);
        expect(new Set(samples.filter((_, index) => index !== 50))).toEqual(new Set([1, 2, 3, 5]));
    });

    it('counts months from January', () => {
        expect(monthOf(0)).toBe(1);
        expect(monthOf(11)).toBe(12);
        expect(monthOf(12)).toBe(1);
    });

    it('forecasts the median of all values, flat, with the global median', () => {
        const forecast = forecastBaseline('global_median', [1, 2, 3, 4, 5], 3);
        expect(forecast.map(month => month.median)).toEqual([3, 3, 3]);
        expect(forecast[0].q10).toBeLessThan(forecast[0].q90);
    });

    it('forecasts the median of the same month in earlier years with the seasonal median', () => {
        const training = [...REPEATING];
        training[0] = 30;
        training[12] = 20;
        const [january] = forecastBaseline('seasonal_median', training, 1);
        expect(january.median).toBe(20);
    });

    it('keeps the last value as the middle line with persistence', () => {
        const training = makeExampleSeries().slice(0, 30);
        const forecast = forecastBaseline('persistence', training, 6);
        forecast.forEach(month => expect(month.median).toBeCloseTo(training[training.length - 1], 9));
        expect(forecast[5].q90 - forecast[5].q10).toBeGreaterThan(0);
    });

    it('repeats a season that repeats exactly with seasonal shift persistence', () => {
        const training = REPEATING.slice(0, 30);
        const forecast = forecastBaseline('seasonal_shift_persistence', training, 6);
        forecast.forEach((month, step) => {
            expect(month.median).toBeCloseTo(monthOf(30 + step) * 10, 9);
            expect(month.q90 - month.q10).toBeCloseTo(0, 9);
        });
    });

    it('gives every baseline a forecast that is never negative and has its quantiles in order', () => {
        const training = makeExampleSeries().slice(0, 40);
        BASELINE_IDS.forEach((id) => {
            forecastBaseline(id, training, 6).forEach((month) => {
                expect(month.q10).toBeGreaterThanOrEqual(0);
                expect(month.q10).toBeLessThanOrEqual(month.q25);
                expect(month.q25).toBeLessThanOrEqual(month.median);
                expect(month.median).toBeLessThanOrEqual(month.q75);
                expect(month.q75).toBeLessThanOrEqual(month.q90);
            });
        });
    });

    it('rejects training data that is too short', () => {
        expect(() => forecastBaseline('persistence', [4], 1)).toThrow();
    });

    it('averages the misses of the middle line', () => {
        const forecast = [100, 80, 60].map(median => ({ q10: 0, q25: 0, median, q75: 0, q90: 0 }));
        expect(meanAbsoluteMiss(forecast, [140, 70, 60])).toBeCloseTo(50 / 3, 9);
    });

    it('makes the same made-up series every time, six years of counts', () => {
        const series = makeExampleSeries();
        expect(series).toHaveLength(72);
        expect(series).toEqual(makeExampleSeries());
        expect(series.every(value => Number.isInteger(value) && value >= 0)).toBe(true);
        const yearTotal = (year: number) => series.slice(year * 12, year * 12 + 12).reduce((sum, value) => sum + value, 0);
        expect(yearTotal(3)).toBeGreaterThan(yearTotal(2) * 1.5);
    });
});
