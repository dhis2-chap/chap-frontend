import { describe, expect, it } from 'vitest';
import { MAX_COMPLEXITY, averageMiss, expectedCases, fitCurve, fitVerdict, makeDemoData, missesByComplexity } from './overfitting';

const data = makeDemoData();
const results = missesByComplexity(data);
const miss = (complexity: number) => results[complexity - 1];
const best = results.reduce((a, b) => (b.unseenMiss < a.unseenMiss ? b : a));

describe('fitCurve', () => {
    it('finds a straight line exactly', () => {
        const points = [0, 100, 200, 300].map(rainfall => ({ rainfall, cases: 5 + rainfall / 10 }));
        const line = fitCurve(points, 1);
        expect(line(150)).toBeCloseTo(20, 6);
        expect(averageMiss(line, points)).toBeCloseTo(0, 6);
    });

    it('goes through every point when it has as many terms as there are points', () => {
        const points = data.training.slice(0, 6);
        expect(averageMiss(fitCurve(points, 5), points)).toBeLessThan(1e-6);
    });
});

describe('the made-up data', () => {
    it('is the same every time', () => {
        expect(makeDemoData()).toEqual(data);
        expect(data.training).toHaveLength(12);
        expect(data.unseen).toHaveLength(24);
    });

    it('peaks at middling rainfall', () => {
        expect(expectedCases(170)).toBeGreaterThan(expectedCases(20));
        expect(expectedCases(170)).toBeGreaterThan(expectedCases(290));
    });
});

describe('the overfitting picture', () => {
    it('fits the training months better at every step up in complexity', () => {
        for (let complexity = 2; complexity <= MAX_COMPLEXITY; complexity++) {
            expect(miss(complexity).trainingMiss).toBeLessThan(miss(complexity - 1).trainingMiss);
            // The demo shows whole cases, so the rounded numbers must not rise either.
            expect(Math.round(miss(complexity).trainingMiss)).toBeLessThanOrEqual(Math.round(miss(complexity - 1).trainingMiss));
        }
        expect(miss(MAX_COMPLEXITY).trainingMiss).toBeLessThan(miss(1).trainingMiss / 5);
    });

    it('misses new months less up to a middling complexity, and more after it', () => {
        expect(best.complexity).toBe(4);
        for (let complexity = 2; complexity <= MAX_COMPLEXITY; complexity++) {
            const [previous, current] = [miss(complexity - 1).unseenMiss, miss(complexity).unseenMiss];
            if (complexity <= best.complexity) {
                expect(current).toBeLessThan(previous);
                expect(Math.round(current)).toBeLessThanOrEqual(Math.round(previous));
            } else {
                expect(current).toBeGreaterThan(previous);
                expect(Math.round(current)).toBeGreaterThanOrEqual(Math.round(previous));
            }
        }
        expect(miss(1).unseenMiss).toBeGreaterThan(2 * best.unseenMiss);
        expect(miss(MAX_COMPLEXITY).unseenMiss).toBeGreaterThan(3 * best.unseenMiss);
    });

    it('says which side of the best fit a complexity is on', () => {
        const verdicts = results.map(result => fitVerdict(results, result.complexity));
        expect(verdicts).toEqual([
            'too-simple',
            'too-simple',
            'too-simple',
            'about-right',
            'about-right',
            'about-right',
            'too-complex',
            'too-complex',
            'too-complex',
            'too-complex',
        ]);
    });

    it('gives the same verdict to complexities that show the same miss on new months', () => {
        results.forEach((a) => {
            results.forEach((b) => {
                if (Math.round(a.unseenMiss) === Math.round(b.unseenMiss)) {
                    expect(fitVerdict(results, a.complexity)).toBe(fitVerdict(results, b.complexity));
                }
            });
        });
    });
});
