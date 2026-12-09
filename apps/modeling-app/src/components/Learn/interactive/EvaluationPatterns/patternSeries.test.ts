import { describe, expect, it } from 'vitest';
import { EVALUATION_PATTERN_IDS, REPORTED, averageWidth, countInside, makePattern } from './patternSeries';

describe('makePattern', () => {
    it.each(EVALUATION_PATTERN_IDS)('gives ordered, non-negative bands for %s', (id) => {
        const series = makePattern(id);
        expect(series.median).toHaveLength(REPORTED.length);
        series.median.forEach((median, index) => {
            expect(series.low80[index]).toBeGreaterThanOrEqual(0);
            expect(series.low80[index]).toBeLessThanOrEqual(series.low50[index]);
            expect(series.low50[index]).toBeLessThanOrEqual(median);
            expect(median).toBeLessThanOrEqual(series.high50[index]);
            expect(series.high50[index]).toBeLessThanOrEqual(series.high80[index]);
        });
    });

    it('makes the good model honest: about 8 in 10 inside the 80% band and half inside the 50% band', () => {
        const series = makePattern('good');
        expect(countInside(series.reported, series.low80, series.high80)).toBe(12);
        expect(countInside(series.reported, series.low50, series.high50)).toBe(7);
    });

    it('makes the lagging model repeat the month before', () => {
        const series = makePattern('lagging');
        for (let index = 1; index < REPORTED.length; index++) {
            expect(series.median[index]).toBe(REPORTED[index - 1]);
        }
        expect(countInside(series.reported, series.low80, series.high80)).toBeLessThan(10);
    });

    it('makes the too-wide band catch everything by being much wider', () => {
        const wide = makePattern('too-wide');
        const good = makePattern('good');
        expect(countInside(wide.reported, wide.low80, wide.high80)).toBe(REPORTED.length);
        expect(averageWidth(wide.low80, wide.high80)).toBeGreaterThan(3 * averageWidth(good.low80, good.high80));
    });

    it('makes the too-narrow band miss most reported values', () => {
        const series = makePattern('too-narrow');
        expect(countInside(series.reported, series.low80, series.high80)).toBeLessThan(REPORTED.length / 2);
    });

    it('makes the missed-peak model stay below the peak', () => {
        const series = makePattern('missed-peak');
        const peak = REPORTED.indexOf(Math.max(...REPORTED));
        expect(series.high80[peak]).toBeLessThan(REPORTED[peak]);
    });
});
