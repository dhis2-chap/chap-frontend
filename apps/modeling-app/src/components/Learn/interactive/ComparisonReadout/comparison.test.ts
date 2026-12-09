import { describe, expect, it } from 'vitest';
import type { MetricInfo } from '@dhis2-chap/ui';
import {
    formatComparison as appFormatComparison,
    formatScore as appFormatScore,
} from '@/components/PageContent/EvaluationDetails/EvaluationMetricsWidget/metricCatalog';
import { compareScores, distanceToTarget, formatComparison, formatScore, sliderRange, verdictOf, type ComparisonKind } from './comparison';

describe('compareScores', () => {
    it('gives the relative improvement for a skill ratio, as Chap Core does', () => {
        expect(compareScores(0.4, 0.5, { kind: 'skill_ratio', direction: 'lower' })).toBeCloseTo(0.2);
        expect(compareScores(0.6, 0.5, { kind: 'skill_ratio' })).toBeCloseTo(-0.2);
        expect(compareScores(0.6, 0.5, { kind: 'skill_ratio', direction: 'higher' })).toBeCloseTo(0.2);
        expect(compareScores(0.4, 0, { kind: 'skill_ratio' })).toBeUndefined();
    });

    it('gives the plain difference, positive when better', () => {
        expect(compareScores(0.7, 0.5, { kind: 'difference', direction: 'higher' })).toBeCloseTo(0.2);
        expect(compareScores(12, 15, { kind: 'difference', direction: 'lower' })).toBe(3);
    });

    it('gives how much closer to the target the model is', () => {
        const coverage = { kind: 'target_distance', target: 0.8, targetBehavior: 'at_least' } as const;
        expect(compareScores(0.7, 0.6, coverage)).toBeCloseTo(0.1);
        expect(compareScores(0.95, 0.8, coverage)).toBe(0);
        expect(compareScores(0.6, 0.9, coverage)).toBeCloseTo(-0.2);
        expect(compareScores(0.45, 0.7, { kind: 'target_distance', target: 0.5 })).toBeCloseTo(0.15);
        expect(compareScores(0.5, 0.5, { kind: 'target_distance' })).toBeUndefined();
    });

    it('counts a score above an at-least target as on target', () => {
        expect(distanceToTarget(0.9, 0.8, 'at_least')).toBe(0);
        expect(distanceToTarget(0.9, 0.8)).toBeCloseTo(0.1);
    });
});

describe('readout', () => {
    it('formats numbers exactly like the Evaluation metrics card', () => {
        const kinds: ComparisonKind[] = ['skill_ratio', 'difference', 'target_distance'];
        for (const kind of kinds) {
            for (const value of [0.2, -0.2, 0, 0.123456, 0.1 + 0.2 - 0.3, 3, -0.05, 2_000_000]) {
                expect(formatComparison(value, kind)).toBe(appFormatComparison(value, { comparisonOp: kind } as MetricInfo));
            }
        }
        for (const score of [0.4, 0.5, 0.123456, 1250.456, 0, 3_000_000]) {
            expect(formatScore(score)).toBe(appFormatScore(score));
        }
    });

    it('calls a value better or worse only as it is shown', () => {
        expect(verdictOf(0.2)).toBe('better');
        expect(verdictOf(-0.01)).toBe('worse');
        expect(verdictOf(1e-12)).toBe('same');
    });

    it('fits the sliders to the scores', () => {
        expect(sliderRange([0.4, 0.5])).toEqual({ min: 0, max: 1, step: 0.01 });
        expect(sliderRange([12, 15])).toEqual({ min: 0, max: 30, step: 1 });
        expect(sliderRange([1.2, 1.5])).toEqual({ min: 0, max: 3, step: 0.1 });
    });
});
