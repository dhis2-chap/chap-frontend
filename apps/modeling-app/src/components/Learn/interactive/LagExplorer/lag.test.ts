import { describe, expect, it } from 'vitest';
import { correlation, lagCorrelations, makeLagSeries, shiftLater } from './lag';

describe('shiftLater', () => {
    it('moves values later and leaves the first months empty', () => {
        expect(shiftLater([1, 2, 3, 4], 2)).toEqual([null, null, 1, 2]);
        expect(shiftLater([1, 2, 3], 0)).toEqual([1, 2, 3]);
    });
});

describe('correlation', () => {
    it('is 1 for series that move together and −1 for opposite ones', () => {
        expect(correlation([1, 2, 3], [2, 4, 6])).toBeCloseTo(1);
        expect(correlation([1, 2, 3], [3, 2, 1])).toBeCloseTo(-1);
    });

    it('skips months without a value', () => {
        expect(correlation([null, 1, 2, 3], [9, 2, 4, 6])).toBeCloseTo(1);
    });

    it('is 0 when a series does not vary', () => {
        expect(correlation([1, 1, 1], [1, 2, 3])).toBe(0);
    });
});

describe('makeLagSeries', () => {
    it('is the same on every call', () => {
        expect(makeLagSeries(36, 2)).toEqual(makeLagSeries(36, 2));
    });

    it('matches best at the lag the data was made with', () => {
        for (const lag of [0, 1, 2, 3]) {
            const correlations = lagCorrelations(makeLagSeries(36, lag), 4);
            expect(correlations.indexOf(Math.max(...correlations))).toBe(lag);
        }
    });

    it('never has negative rainfall or cases', () => {
        const { rainfall, cases } = makeLagSeries(36, 2);
        expect(rainfall).toHaveLength(36);
        expect([...rainfall, ...cases].every(value => value >= 0)).toBe(true);
    });
});
