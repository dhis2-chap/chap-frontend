import { describe, expect, it } from 'vitest';
import { allSameSize, meanAbsoluteError, rootMeanSquareError } from './misses';

describe('misses', () => {
    it('gives MAE 20 and RMSE about 26 for misses of 10, 10, 10 and 50', () => {
        expect(meanAbsoluteError([10, 10, 10, 50])).toBe(20);
        expect(rootMeanSquareError([10, 10, 10, 50])).toBeCloseTo(26.46, 2);
    });

    it('gives the same MAE and RMSE when every miss is the same size', () => {
        expect(meanAbsoluteError([15, 15, 15])).toBe(15);
        expect(rootMeanSquareError([15, 15, 15])).toBeCloseTo(15);
    });

    it('never puts RMSE below MAE', () => {
        const lists = [[0, 0, 100], [5, 8, 13], [1, 2, 3, 4, 200], [7]];
        lists.forEach(misses => expect(rootMeanSquareError(misses)).toBeGreaterThanOrEqual(meanAbsoluteError(misses) - 1e-9));
    });

    it('counts a miss the same whatever its sign', () => {
        expect(meanAbsoluteError([-10, 10])).toBe(10);
        expect(rootMeanSquareError([-10, 10])).toBe(10);
    });

    it('tells misses of the same size from misses that differ, even by a little', () => {
        expect(allSameSize([10, 10, 10])).toBe(true);
        expect(allSameSize([10, -10, 10])).toBe(true);
        expect(allSameSize([10, 10, 10, 10, 10, 11])).toBe(false);
        expect(allSameSize([10, 10, 10, 10, 10, 9])).toBe(false);
    });

    it('is not a number for no misses', () => {
        expect(meanAbsoluteError([])).toBeNaN();
    });
});
