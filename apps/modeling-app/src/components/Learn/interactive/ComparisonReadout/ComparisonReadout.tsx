import { useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import cx from 'classnames';
import { Slider } from '../../blocks/Slider';
import {
    compareScores,
    distanceToTarget,
    formatComparison,
    formatScore,
    sliderRange,
    verdictOf,
    type ComparisonKind,
    type ComparisonSpec,
    type Direction,
    type TargetBehavior,
} from './comparison';
import demo from '../demo.module.css';
import styles from './ComparisonReadout.module.css';

type Props = {
    /** How Chap Core compares the two scores: skill_ratio (CRPS, MAE …), difference (Org Unit Ranking) or target_distance (coverage). */
    kind: ComparisonKind;
    /** The metric's target, for target_distance. */
    target?: number;
    targetBehavior?: TargetBehavior;
    /** Which way is better, for skill_ratio and difference. Defaults to lower. */
    direction?: Direction;
    /** Made-up starting scores. */
    defaultScore: number;
    defaultReference: number;
    /** The metric's name as the app shows it, such as CRPS (log1p). */
    metricName: string;
};

/* Mathematical signs, not words: they are not translated. */
const MINUS = '−';
const DIVIDE = '÷';

const formula = (score: number, reference: number, value: number, spec: ComparisonSpec) => {
    const result = formatComparison(value, spec.kind);
    const [a, b] = [formatScore(score), formatScore(reference)];
    const lowerIsBetter = (spec.direction ?? 'lower') === 'lower';
    if (spec.kind === 'skill_ratio') {
        return lowerIsBetter ? `1 ${MINUS} ${a} ${DIVIDE} ${b} = ${result}` : `${a} ${DIVIDE} ${b} ${MINUS} 1 = ${result}`;
    }
    if (spec.kind === 'difference') {
        return lowerIsBetter ? `${b} ${MINUS} ${a} = ${result}` : `${a} ${MINUS} ${b} = ${result}`;
    }
    const target = spec.target ?? 0;
    const referenceDistance = formatScore(distanceToTarget(reference, target, spec.targetBehavior));
    const scoreDistance = formatScore(distanceToTarget(score, target, spec.targetBehavior));
    return `${referenceDistance} ${MINUS} ${scoreDistance} = ${result}`;
};

const workedText = (score: number, reference: number, value: number, spec: ComparisonSpec) => {
    const verdict = verdictOf(value);
    const options = {
        formula: formula(score, reference, value, spec),
        amount: formatComparison(Math.abs(value), spec.kind).replace(/^\+/, ''),
    };
    if (spec.kind === 'target_distance') {
        const target = spec.target ?? 0;
        const distances = i18n.t('The baseline is {{referenceDistance}} away from the target of {{target}}, and the model {{scoreDistance}}.', {
            referenceDistance: formatScore(distanceToTarget(reference, target, spec.targetBehavior)),
            scoreDistance: formatScore(distanceToTarget(score, target, spec.targetBehavior)),
            target: formatScore(target),
        });
        if (verdict === 'better') return [distances, i18n.t('{{formula}}, so the model is {{amount}} closer to the target than the baseline.', options)];
        if (verdict === 'worse') return [distances, i18n.t('{{formula}}, so the model is {{amount}} further from the target than the baseline.', options)];
        return [distances, i18n.t('{{formula}}, so the model and the baseline are as close to the target.', options)];
    }
    if (verdict === 'better') return [i18n.t('{{formula}}, so the model is {{amount}} better than the baseline.', options)];
    if (verdict === 'worse') return [i18n.t('{{formula}}, so the model is {{amount}} worse than the baseline.', options)];
    return [i18n.t('{{formula}}, so the model scores the same as the baseline.', options)];
};

/**
 * One row of the Evaluation metrics card, with the number next to the score: how much better or worse the model is
 * than a baseline. Two sliders set the made-up scores, and a sentence works the number out.
 */
export const ComparisonReadout = ({ kind, target, targetBehavior, direction, defaultScore, defaultReference, metricName }: Props) => {
    const spec: ComparisonSpec = { kind, target, targetBehavior, direction };
    const [score, setScore] = useState(defaultScore);
    const [reference, setReference] = useState(defaultReference);
    const range = sliderRange([defaultScore, defaultReference], target);
    const value = compareScores(score, reference, spec);
    const verdict = value === undefined ? 'same' : verdictOf(value);
    const atLeast = kind === 'target_distance' && targetBehavior === 'at_least' && target !== undefined;

    return (
        <div className={demo.demo}>
            <Slider
                label={i18n.t('Model score')}
                value={score}
                {...range}
                onChange={setScore}
                valueText={formatScore(score)}
            />
            <Slider
                label={i18n.t('Baseline score')}
                value={reference}
                {...range}
                onChange={setReference}
                valueText={formatScore(reference)}
            />

            <div className={styles.row}>
                <span className={styles.name}>{metricName}</span>
                <strong className={styles.score}>{formatScore(score)}</strong>
                {value !== undefined && (
                    <span className={cx(styles.comparison, { [styles.better]: verdict === 'better', [styles.worse]: verdict === 'worse' })}>
                        {i18n.t('{{improvement}} vs {{reference}}', {
                            improvement: formatComparison(value, kind),
                            reference: formatScore(reference),
                        })}
                    </span>
                )}
            </div>

            <p className={styles.worked} aria-live="polite">
                {[
                    ...(value === undefined
                        ? [i18n.t('The baseline scores 0, so no percentage can be worked out, and the app shows no comparison.')]
                        : workedText(score, reference, value, spec)),
                    ...(atLeast ? [i18n.t('A score at or above the target counts as on target, a distance of 0.')] : []),
                ].join(' ')}
            </p>
        </div>
    );
};
