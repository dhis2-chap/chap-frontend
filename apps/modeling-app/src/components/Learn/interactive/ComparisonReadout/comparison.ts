/**
 * How Chap Core compares a model's score with a reference model's score, such as a baseline. A copy of the operators in
 * Chap Core's chap_core/assessment/metrics/comparison.py, and of the app's number formatting in metricCatalog.ts
 * (formatScore, formatComparison), so the illustration reads like the Evaluation metrics card. Every operator is
 * oriented so that positive means better than the reference.
 */

export type ComparisonKind = 'skill_ratio' | 'difference' | 'target_distance';
export type Direction = 'lower' | 'higher';
export type TargetBehavior = 'closest' | 'at_least';

export type ComparisonSpec = {
    kind: ComparisonKind;
    /** Which way is better. Needed by skill_ratio and difference. Defaults to lower. */
    direction?: Direction;
    /** The value the metric aims for. Needed by target_distance. */
    target?: number;
    /** closest: best at the target. at_least: best at or above it, as for coverage. Defaults to closest. */
    targetBehavior?: TargetBehavior;
};

/** How far a score is from its target. With at_least, a score at or above the target is on target. */
export const distanceToTarget = (value: number, target: number, behavior: TargetBehavior = 'closest') => (
    behavior === 'at_least' ? Math.max(target - value, 0) : Math.abs(value - target)
);

/**
 * The comparison value, positive when the model is better than the reference. Undefined when it cannot be worked
 * out, such as a skill ratio against a reference score of 0; the app then shows no comparison.
 */
export const compareScores = (score: number, reference: number, spec: ComparisonSpec): number | undefined => {
    const lowerIsBetter = (spec.direction ?? 'lower') === 'lower';
    switch (spec.kind) {
        case 'skill_ratio':
            if (reference === 0) return undefined;
            return lowerIsBetter ? 1 - score / reference : score / reference - 1;
        case 'difference':
            return lowerIsBetter ? reference - score : score - reference;
        case 'target_distance':
            if (spec.target === undefined) return undefined;
            return distanceToTarget(reference, spec.target, spec.targetBehavior)
                - distanceToTarget(score, spec.target, spec.targetBehavior);
    }
};

/* The rest mirrors the app's metricCatalog.ts, so the numbers look the same as in the app. */
const MAX_DECIMALS = 6;
const limitDecimals = (value: number) => Math.round(value * 10 ** MAX_DECIMALS) / 10 ** MAX_DECIMALS || 0;
const notation = (value: number) => (Math.abs(value) >= 1e6 ? 'scientific' : 'standard');

/** A score as the app shows it, such as 0.52 or 1,250. */
export const formatScore = (score: number) => (
    Math.abs(score) >= 1
        ? score.toLocaleString(undefined, { maximumFractionDigits: 2, notation: notation(score) })
        : limitDecimals(score).toLocaleString(undefined, { maximumSignificantDigits: 3 })
);

/** A comparison value as the app shows it: +20% for a skill ratio, +0.1 for the others. */
export const formatComparison = (value: number, kind: ComparisonKind) => (
    kind === 'skill_ratio'
        ? value.toLocaleString(undefined, { style: 'percent', maximumSignificantDigits: 3, signDisplay: 'exceptZero', notation: notation(value) })
        : limitDecimals(value).toLocaleString(undefined, { maximumSignificantDigits: 3, signDisplay: 'exceptZero', notation: notation(value) })
);

export type Verdict = 'better' | 'worse' | 'same';

/** Rounded the way it is shown, so a readout of +0 never says better. */
export const verdictOf = (value: number): Verdict => {
    const shown = limitDecimals(value);
    if (shown > 0) return 'better';
    if (shown < 0) return 'worse';
    return 'same';
};

/** A slider range that fits both scores: 0 to 1 for scores at or below 1 (such as coverage), otherwise a bit above the larger. */
export const sliderRange = (scores: number[], target?: number) => {
    const largest = Math.max(...scores, target ?? 0);
    if (largest <= 1) return { min: 0, max: 1, step: 0.01 };
    const max = Math.ceil(largest * 2);
    return { min: 0, max, step: max <= 10 ? 0.1 : 1 };
};
