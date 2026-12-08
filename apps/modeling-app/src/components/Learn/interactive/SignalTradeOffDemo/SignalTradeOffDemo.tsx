import { useId, useMemo, useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import cx from 'classnames';
import { countConfusion, outcomeOf, type Outcome } from '../ConfusionMatrixDemo/confusionMatrix';
import { DEFAULT_PROBABILITY, PROBABILITY_OPTIONS } from '../outbreakProbability';
import { makePastMonths } from './tradeOff';
import styles from './SignalTradeOffDemo.module.css';

const YEARS = [0, 1, 2];

const outcomeLabel = (outcome: Outcome) => ({
    tp: i18n.t('Outbreak with a signal'),
    fn: i18n.t('Outbreak missed'),
    fp: i18n.t('False alarm'),
    tn: i18n.t('Quiet, no signal'),
})[outcome];

const OUTCOME_CLASS: Record<Outcome, string> = {
    tp: styles.caught,
    fn: styles.missed,
    fp: styles.falseAlarm,
    tn: styles.quiet,
};

/** Three made-up years of a backtest. Move the minimum probability and see which outbreaks get a signal and how many false alarms come with them. */
export const SignalTradeOffDemo = ({ probabilityOptions = PROBABILITY_OPTIONS, defaultProbability = DEFAULT_PROBABILITY }: {
    /** The minimum probabilities to choose from, in percent. */
    probabilityOptions?: readonly number[];
    defaultProbability?: number;
}) => {
    const labelId = useId();
    const months = useMemo(makePastMonths, []);
    const [minProbability, setMinProbability] = useState<number>(defaultProbability);
    const counts = countConfusion(months, minProbability / 100);
    const outbreaks = counts.tp + counts.fn;

    return (
        <div className={styles.demo}>
            <div className={styles.controls} role="group" aria-labelledby={labelId}>
                <span id={labelId} className={styles.controlLabel}>{i18n.t('Min. probability')}</span>
                {probabilityOptions.map(value => (
                    <button
                        key={value}
                        type="button"
                        aria-pressed={value === minProbability}
                        className={cx(styles.option, { [styles.optionOn]: value === minProbability })}
                        onClick={() => setMinProbability(value)}
                    >
                        {`${value}%`}
                    </button>
                ))}
            </div>

            <div className={styles.years}>
                {YEARS.map(year => (
                    <div key={year} className={styles.year}>
                        <span className={styles.yearLabel}>{i18n.t('Year {{number}}', { number: year + 1 })}</span>
                        <div className={styles.cells}>
                            {months.slice(year * 12, year * 12 + 12).map((month, index) => {
                                const outcome = outcomeOf(month, minProbability / 100);
                                const label = i18n.t('Month {{month}}, probability {{probability}}%. {{outcome}}', {
                                    month: index + 1,
                                    probability: Math.round(month.probability * 100),
                                    outcome: outcomeLabel(outcome),
                                });
                                return (
                                    <span key={index} className={cx(styles.cell, OUTCOME_CLASS[outcome])} title={label} aria-label={label} role="img">
                                        {Math.round(month.probability * 100)}
                                    </span>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            <p className={styles.note}>{i18n.t('The number in each month is the forecast probability of crossing the threshold, in percent.')}</p>

            <dl className={styles.counts}>
                {(['tp', 'fn', 'fp'] as const).map(outcome => (
                    <div key={outcome} className={styles.count}>
                        <dt>
                            <span className={cx(styles.swatch, OUTCOME_CLASS[outcome])} />
                            {outcomeLabel(outcome)}
                        </dt>
                        <dd>
                            {outcome === 'fp'
                                ? counts.fp
                                : i18n.t('{{count}} of {{total}}', { count: counts[outcome], total: outbreaks })}
                        </dd>
                    </div>
                ))}
            </dl>
        </div>
    );
};
