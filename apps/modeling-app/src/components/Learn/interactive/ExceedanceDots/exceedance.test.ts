import { describe, expect, it } from 'vitest';
import { exceedanceProbability } from '../ThresholdDemo/thresholds';
import {
    DEFAULT_THRESHOLD,
    countAbove,
    defaultValues,
    isSignalRaised,
    percentAbove,
    stackDots,
    valueRange,
} from './exceedance';

describe('counting possible values above the threshold', () => {
    it('counts only values strictly above, as Chap Core does', () => {
        expect(countAbove([10, 20, 30, 40], 20)).toBe(2);
        expect(percentAbove([10, 20, 30, 40], 20)).toBe(50);
        expect(percentAbove([], 20)).toBe(0);
    });

    it('agrees with the exceedance probability of ThresholdDemo', () => {
        const values = defaultValues();
        for (const threshold of [60, 100, 125, 140, 200]) {
            expect(percentAbove(values, threshold)).toBe(Math.round(exceedanceProbability(values, threshold) * 100));
        }
    });

    it('raises a signal when the share reaches the minimum probability, inclusive', () => {
        const values = [1, 2, 3, 4];
        expect(isSignalRaised(values, 2, 50)).toBe(true);
        expect(isSignalRaised(values, 2, 75)).toBe(false);
        expect(isSignalRaised(values, 0, 100)).toBe(true);
        expect(isSignalRaised([], 0, 10)).toBe(false);
    });
});

describe('the made-up forecast', () => {
    const values = defaultValues();

    it('has 100 possible values with a long tail on the high side', () => {
        expect(values).toHaveLength(100);
        const median = (values[49] + values[50]) / 2;
        expect(Math.round(median)).toBe(125);
        expect(Math.max(...values) - median).toBeGreaterThan(median - Math.min(...values));
    });

    it('starts with the threshold above the median, so the probability is below 50%', () => {
        expect(percentAbove(values, DEFAULT_THRESHOLD)).toBe(36);
    });
});

describe('the dot layout', () => {
    it('gives a round range that covers every value', () => {
        expect(valueRange([43, 125, 359])).toEqual({ min: 40, max: 360 });
        expect(valueRange([50, 50])).toEqual({ min: 50, max: 60 });
    });

    it('keeps dots in one row at least one diameter apart', () => {
        const values = defaultValues();
        const dots = stackDots(values, valueRange(values), 400, 8);
        expect(dots).toHaveLength(values.length);
        const rows = new Map<number, number[]>();
        dots.forEach(dot => rows.set(dot.row, [...(rows.get(dot.row) ?? []), dot.x]));
        for (const xs of rows.values()) {
            xs.slice(1).forEach((x, index) => expect(x - xs[index]).toBeGreaterThanOrEqual(8));
        }
    });

    it('puts spread-out values in one row and close values on top of each other', () => {
        expect(stackDots([0, 50, 100], { min: 0, max: 100 }, 100, 10).map(dot => dot.row)).toEqual([0, 0, 0]);
        expect(stackDots([50, 51, 52], { min: 0, max: 100 }, 100, 10).map(dot => dot.row)).toEqual([0, 1, 2]);
    });
});
