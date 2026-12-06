import { describe, expect, it } from 'vitest';
import {
    absoluteError,
    bandAlpha,
    crps,
    isInside,
    makeSamples,
    median,
    percentile,
    scoreMany,
    winkler,
    winklerOf,
} from './playgroundScores';

/** CRPS straight from its definition, E|X − y| − ½ E|X − X′|, to check the faster formula. */
const pairwiseCrps = (samples: number[], observed: number) => {
    const n = samples.length;
    const distance = samples.reduce((sum, value) => sum + Math.abs(value - observed), 0) / n;
    let pairs = 0;
    for (const a of samples) for (const b of samples) pairs += Math.abs(a - b);
    return distance - (0.5 * pairs) / (n * n);
};

describe('percentile', () => {
    it('interpolates linearly like np.percentile', () => {
        expect(percentile([1, 2, 3, 4], 10)).toBeCloseTo(1.3);
        expect(percentile([1, 2, 3, 4], 90)).toBeCloseTo(3.7);
        expect(median([5, 1, 3])).toBe(3);
        expect(median([1, 2, 3, 4])).toBe(2.5);
    });
});

describe('crps', () => {
    it('matches the pairwise definition', () => {
        const samples = [3, 10, 12, 20, 41];
        expect(crps(samples, 15)).toBeCloseTo(pairwiseCrps(samples, 15));
        expect(crps(samples, 0)).toBeCloseTo(pairwiseCrps(samples, 0));
    });

    it('equals the absolute error for a forecast of one value', () => {
        const samples = makeSamples(120, 0);
        expect(crps(samples, 160)).toBeCloseTo(40);
        expect(absoluteError(samples, 160)).toBeCloseTo(40);
    });

    it('is below the absolute error of the median for a spread forecast', () => {
        const samples = makeSamples(120, 0.2);
        expect(crps(samples, 200)).toBeLessThan(absoluteError(samples, 200));
        expect(crps(samples, 160)).toBeLessThan(absoluteError(samples, 160));
    });

    it('rewards a sharp forecast near the truth and punishes a sharp one far away', () => {
        const sharp = makeSamples(120, 0.05);
        const wide = makeSamples(120, 0.4);
        expect(crps(sharp, 122)).toBeLessThan(crps(wide, 122));
        expect(crps(sharp, 260)).toBeGreaterThan(crps(wide, 260));
    });
});

describe('winkler', () => {
    it('adds 2 ÷ α times the distance outside the band', () => {
        expect(bandAlpha('25_75')).toBeCloseTo(0.5);
        expect(bandAlpha('10_90')).toBeCloseTo(0.2);
        expect(winkler(100, 145, 160, 0.5)).toBeCloseTo(105);
        expect(winkler(100, 145, 90, 0.5)).toBeCloseTo(85);
        expect(winkler(100, 145, 120, 0.5)).toBeCloseTo(45);
    });

    it('reads the band from the samples', () => {
        const samples = [1, 2, 3, 4];
        expect(winklerOf(samples, 5, '10_90')).toBeCloseTo(2.4 + 10 * 1.3);
        expect(isInside(samples, 3.7, '10_90')).toBe(true);
        expect(isInside(samples, 3.71, '10_90')).toBe(false);
    });
});

describe('scoreMany', () => {
    const truth = makeSamples(120, 0.25, 20);

    it('gives coverage on target when the forecast is as wide as the truth', () => {
        const honest = makeSamples(120, 0.25);
        expect(scoreMany(honest, truth, '10_90').coverage).toBeCloseTo(0.8);
        expect(scoreMany(honest, truth, '25_75').coverage).toBeCloseTo(0.5);
    });

    it('gives low coverage for a forecast that is too narrow and full coverage for one far too wide', () => {
        expect(scoreMany(makeSamples(120, 0.08), truth, '10_90').coverage).toBeLessThan(0.5);
        expect(scoreMany(makeSamples(120, 0.45), truth, '10_90').coverage).toBe(1);
    });

    it('scores the honest width best on Winkler and CRPS', () => {
        const score = (spread: number) => scoreMany(makeSamples(120, spread), truth, '10_90');
        expect(score(0.25).winkler).toBeLessThan(score(0.1).winkler);
        expect(score(0.25).winkler).toBeLessThan(score(0.45).winkler);
        expect(score(0.25).crps).toBeLessThan(score(0.05).crps);
        expect(score(0.25).crps).toBeLessThan(score(0.45).crps);
    });

    it('keeps the same MAE whatever the width', () => {
        expect(scoreMany(makeSamples(120, 0.05), truth, '10_90').mae).toBeCloseTo(scoreMany(makeSamples(120, 0.5), truth, '10_90').mae);
    });
});
