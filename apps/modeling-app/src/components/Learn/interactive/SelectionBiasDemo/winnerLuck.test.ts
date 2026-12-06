import { describe, expect, it } from 'vitest';
import { averageWinnerLuck, createRandom, drawBacktest, normal, roundSeed } from './winnerLuck';

const settings = { models: 6, splits: 7, trueSkill: 0.1, splitSpread: 0.2 };

describe('createRandom', () => {
    it('gives the same sequence for the same seed and another for another seed', () => {
        const a = createRandom(42);
        const b = createRandom(42);
        const c = createRandom(43);
        const first = Array.from({ length: 5 }, a);
        expect(Array.from({ length: 5 }, b)).toEqual(first);
        expect(Array.from({ length: 5 }, c)).not.toEqual(first);
        first.forEach((value) => {
            expect(value).toBeGreaterThanOrEqual(0);
            expect(value).toBeLessThan(1);
        });
    });
});

describe('normal', () => {
    it('has mean 0 and spread 1', () => {
        const random = createRandom(7);
        const values = Array.from({ length: 20000 }, () => normal(random));
        const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
        const variance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length;
        expect(Math.abs(mean)).toBeLessThan(0.03);
        expect(Math.abs(Math.sqrt(variance) - 1)).toBeLessThan(0.03);
    });
});

describe('roundSeed', () => {
    it('gives different seeds to neighbouring rounds', () => {
        expect(roundSeed(1, 0)).not.toBe(roundSeed(1, 1));
        expect(roundSeed(1, 0)).not.toBe(roundSeed(2, 0));
    });
});

describe('drawBacktest', () => {
    it('is the same for the same seed and picks the highest score', () => {
        const first = drawBacktest(settings, 3);
        expect(drawBacktest(settings, 3)).toEqual(first);
        expect(first.scores).toHaveLength(6);
        expect(first.scores[first.winner]).toBe(Math.max(...first.scores));
    });
});

describe('averageWinnerLuck', () => {
    it('is about zero with one model: nothing was picked', () => {
        expect(Math.abs(averageWinnerLuck({ ...settings, models: 1 }, 2000, 1))).toBeLessThan(0.01);
    });

    it('grows with the number of models', () => {
        const few = averageWinnerLuck({ ...settings, models: 2 }, 1000, 1);
        const many = averageWinnerLuck({ ...settings, models: 12 }, 1000, 1);
        expect(few).toBeGreaterThan(0);
        expect(many).toBeGreaterThan(few * 1.5);
    });

    it('shrinks with more splits', () => {
        const short = averageWinnerLuck({ ...settings, splits: 4 }, 1000, 1);
        const long = averageWinnerLuck({ ...settings, splits: 36 }, 1000, 1);
        expect(long).toBeLessThan(short / 2);
    });

    it('grows with the luck of one split', () => {
        const calm = averageWinnerLuck({ ...settings, splitSpread: 0.05 }, 1000, 1);
        const noisy = averageWinnerLuck({ ...settings, splitSpread: 0.3 }, 1000, 1);
        expect(noisy).toBeGreaterThan(calm * 3);
    });
});
