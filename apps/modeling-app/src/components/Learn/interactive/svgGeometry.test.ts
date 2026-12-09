import { describe, expect, it } from 'vitest';
import { bandPath, linePath, linearScale, niceMax } from './svgGeometry';

describe('linearScale', () => {
    it('maps the ends of the domain onto the ends of the range', () => {
        const scale = linearScale([0, 100], [200, 0]);
        expect(scale(0)).toBe(200);
        expect(scale(100)).toBe(0);
        expect(scale(50)).toBe(100);
    });

    it('returns the start of the range for an empty domain', () => {
        expect(linearScale([5, 5], [10, 20])(5)).toBe(10);
    });
});

describe('niceMax', () => {
    it('rounds up to the next step', () => {
        expect(niceMax([151, 20])).toBe(200);
        expect(niceMax([150])).toBe(150);
        expect(niceMax([])).toBe(50);
    });
});

describe('paths', () => {
    it('draws a line through the points', () => {
        expect(linePath([{ x: 0, y: 1 }, { x: 2.25, y: 3 }])).toBe('M0 1 L2.3 3');
    });

    it('closes a band from the upper line back along the lower line', () => {
        const upper = [{ x: 0, y: 0 }, { x: 10, y: 0 }];
        const lower = [{ x: 0, y: 5 }, { x: 10, y: 5 }];
        expect(bandPath(upper, lower)).toBe('M0 0 L10 0 L10 5 L0 5 Z');
        expect(bandPath([], [])).toBe('');
    });
});
