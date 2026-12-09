import { describe, expect, it } from 'vitest';
import { makeExampleForecast, type ForecastQuantiles, width80 } from './bandGeometry';

const width50 = (q: ForecastQuantiles) => q.q75 - q.q25;

describe('makeExampleForecast', () => {
    const { reported, forecast } = makeExampleForecast();

    it('has history and four periods ahead', () => {
        expect(reported.length).toBeGreaterThan(0);
        expect(forecast).toHaveLength(4);
    });

    it('keeps the quantiles in order and never below zero', () => {
        for (const q of forecast) {
            expect(q.q10).toBeGreaterThanOrEqual(0);
            expect(q.q10).toBeLessThanOrEqual(q.q25);
            expect(q.q25).toBeLessThanOrEqual(q.q50);
            expect(q.q50).toBeLessThanOrEqual(q.q75);
            expect(q.q75).toBeLessThanOrEqual(q.q90);
        }
    });

    it('widens the bands the further ahead it looks', () => {
        for (let i = 1; i < forecast.length; i++) {
            expect(width80(forecast[i])).toBeGreaterThan(width80(forecast[i - 1]));
            expect(width50(forecast[i])).toBeGreaterThan(width50(forecast[i - 1]));
        }
    });

    it('makes the 50% band narrower than the 80% band', () => {
        for (const q of forecast) {
            expect(width50(q)).toBeLessThan(width80(q));
        }
    });

    it('clamps the low quantiles at zero for small numbers', () => {
        const { forecast: small } = makeExampleForecast([2], [3], [10]);
        expect(small[0].q10).toBe(0);
        expect(small[0].q25).toBe(0);
    });
});
