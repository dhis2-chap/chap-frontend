import { describe, expect, it } from 'vitest';
import {
    DEMO_FORECASTS,
    HONEST_SPREAD,
    NARROW_SPREAD,
    allOnOneSide,
    leanOf,
    makeSamples,
    meanRatio,
    ratioAboveTruth,
    scoreForecasts,
} from './sampleBias';

describe('sampleBias', () => {
    it('spreads samples evenly around the median', () => {
        const samples = makeSamples(100, 0.5, 4);
        expect(samples).toEqual([62.5, 87.5, 112.5, 137.5]);
    });

    it('counts only samples strictly above the reported value', () => {
        expect(ratioAboveTruth([1, 2, 3, 4], 2)).toBe(0.5);
        expect(ratioAboveTruth([0, 0, 0, 0], 0)).toBe(0);
        expect(ratioAboveTruth([], 1)).toBeNaN();
    });

    it('has no lean for the honest demo forecasts', () => {
        const ratio = meanRatio(scoreForecasts(DEMO_FORECASTS, 0, HONEST_SPREAD));
        expect(Math.abs(ratio - 0.5)).toBeLessThan(0.05);
        expect(leanOf(ratio)).toBe('none');
    });

    it('leans high when every forecast is shifted up and low when shifted down', () => {
        expect(leanOf(meanRatio(scoreForecasts(DEMO_FORECASTS, 0.3, HONEST_SPREAD)))).toBe('high');
        expect(leanOf(meanRatio(scoreForecasts(DEMO_FORECASTS, -0.3, HONEST_SPREAD)))).toBe('low');
    });

    it('stays at 0.5 on average for a forecast that is far too sure', () => {
        const scored = scoreForecasts(DEMO_FORECASTS, 0, NARROW_SPREAD);
        expect(scored.every(item => item.ratio === 0 || item.ratio === 1)).toBe(true);
        expect(meanRatio(scored)).toBe(0.5);
        expect(allOnOneSide(scored)).toBe(true);
        expect(allOnOneSide(scoreForecasts(DEMO_FORECASTS, 0, HONEST_SPREAD))).toBe(false);
    });

    it('moves the ratio about as far from 0.5 when shifting down as when shifting up', () => {
        for (const shift of [0.1, 0.2, 0.3, 0.4]) {
            const up = meanRatio(scoreForecasts(DEMO_FORECASTS, shift, HONEST_SPREAD)) - 0.5;
            const down = 0.5 - meanRatio(scoreForecasts(DEMO_FORECASTS, -shift, HONEST_SPREAD));
            expect(Math.abs(up - down)).toBeLessThan(0.02);
        }
    });

    it('flags a ratio more than 0.15 from the target, as the app does', () => {
        expect(leanOf(0.64)).toBe('none');
        expect(leanOf(0.36)).toBe('none');
        expect(leanOf(0.66)).toBe('high');
        expect(leanOf(0.34)).toBe('low');
    });
});
