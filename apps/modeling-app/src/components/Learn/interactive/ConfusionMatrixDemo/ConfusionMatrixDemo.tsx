import { useId, useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import cx from 'classnames';
import {
    DEMO_PERIODS,
    countConfusion,
    outcomeOf,
    ppv,
    sensitivity,
    specificity,
    type DemoPeriod,
    type Outcome,
} from './confusionMatrix';
import demo from '../demo.module.css';
import styles from './ConfusionMatrixDemo.module.css';

type Props = {
    /** Made-up periods to score. Defaults to twelve months with four outbreaks. */
    periods?: DemoPeriod[];
    /** Starting minimum probability, from 0.05 to 0.95. */
    initialMinimum?: number;
};

const WIDTH = 360;
const TOP = 10;
const BAR_AREA = 100;
const SLOT_GAP = 6;

const percent = (value: number | undefined) => (
    value === undefined ? i18n.t('Not defined') : i18n.t('{{value}}%', { value: Math.round(value * 100) })
);

const outcomeLabel = (outcome: Outcome) => ({
    tp: i18n.t('Outbreak with a signal'),
    fp: i18n.t('False alarm'),
    fn: i18n.t('Missed outbreak'),
    tn: i18n.t('No outbreak, no signal'),
})[outcome];

/** Twelve made-up months, each with a forecast probability of an outbreak. A slider sets which months raise a signal. */
export const ConfusionMatrixDemo = ({ periods = DEMO_PERIODS, initialMinimum = 0.5 }: Props) => {
    const sliderId = useId();
    const [minimum, setMinimum] = useState(Math.round(initialMinimum * 100));
    const minimumShare = minimum / 100;
    const counts = countConfusion(periods, minimumShare);
    const slot = WIDTH / Math.max(periods.length, 1);
    const lineY = TOP + BAR_AREA * (1 - minimumShare);

    return (
        <div className={demo.demo}>
            <div className={demo.control}>
                <label htmlFor={sliderId}>{i18n.t('Minimum probability')}</label>
                <input
                    id={sliderId}
                    type="range"
                    min={5}
                    max={95}
                    step={5}
                    value={minimum}
                    onChange={event => setMinimum(Number(event.target.value))}
                />
                <strong className={demo.value}>{percent(minimumShare)}</strong>
            </div>

            <svg
                className={styles.chart}
                viewBox={`0 0 ${WIDTH} 150`}
                role="img"
                aria-label={i18n.t('Forecast probability of an outbreak for each month, with the minimum probability as a dashed line')}
            >
                {periods.map((period, index) => {
                    const height = BAR_AREA * period.probability;
                    const x = index * slot + SLOT_GAP / 2;
                    const outcome = outcomeOf(period, minimumShare);
                    return (
                        <g key={index}>
                            <rect
                                className={cx(styles.bar, styles[outcome])}
                                x={x}
                                y={TOP + BAR_AREA - height}
                                width={slot - SLOT_GAP}
                                height={height}
                            >
                                <title>{outcomeLabel(outcome)}</title>
                            </rect>
                            {period.outbreak && (
                                <circle className={styles.outbreakMark} cx={x + (slot - SLOT_GAP) / 2} cy={TOP + BAR_AREA + 12} r={5} />
                            )}
                            <text className={styles.axisText} x={x + (slot - SLOT_GAP) / 2} y={TOP + BAR_AREA + 34} textAnchor="middle">
                                {index + 1}
                            </text>
                        </g>
                    );
                })}
                <line className={styles.minimumLine} x1={0} x2={WIDTH} y1={lineY} y2={lineY} />
            </svg>
            <p className={styles.axisNote}>
                {i18n.t('Bars show the forecast probability of an outbreak in each month. A dot marks a month that really had an outbreak.')}
            </p>

            <ul className={styles.legend}>
                {(['tp', 'fp', 'fn', 'tn'] as Outcome[]).map(outcome => (
                    <li key={outcome}>
                        <span className={cx(styles.swatch, styles[outcome])} aria-hidden="true" />
                        {outcomeLabel(outcome)}
                    </li>
                ))}
            </ul>

            <table className={styles.matrix}>
                <caption className={demo.visuallyHidden}>{i18n.t('Confusion counts')}</caption>
                <thead>
                    <tr>
                        <td />
                        <th scope="col" className={styles.head}>{i18n.t('Signal')}</th>
                        <th scope="col" className={styles.head}>{i18n.t('No signal')}</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <th scope="row" className={styles.head}>{i18n.t('Outbreak')}</th>
                        <MatrixCell outcome="tp" count={counts.tp} caption={i18n.t('Outbreaks that raised a signal.')} />
                        <MatrixCell outcome="fn" count={counts.fn} caption={i18n.t('Outbreaks that were missed.')} />
                    </tr>
                    <tr>
                        <th scope="row" className={styles.head}>{i18n.t('No outbreak')}</th>
                        <MatrixCell outcome="fp" count={counts.fp} caption={i18n.t('Signals without an outbreak.')} />
                        <MatrixCell outcome="tn" count={counts.tn} caption={i18n.t('No outbreak and no signal.')} />
                    </tr>
                </tbody>
            </table>

            <dl className={demo.scoreCards} aria-live="polite">
                <div>
                    <dt>{i18n.t('Sensitivity')}</dt>
                    <dd>
                        <strong>{percent(sensitivity(counts))}</strong>
                        <span>
                            {i18n.t('{{caught}} of {{outbreaks}} outbreaks raised a signal.', {
                                caught: counts.tp,
                                outbreaks: counts.tp + counts.fn,
                            })}
                        </span>
                    </dd>
                </div>
                <div>
                    <dt>{i18n.t('PPV')}</dt>
                    <dd>
                        <strong>{percent(ppv(counts))}</strong>
                        <span>
                            {i18n.t('{{right}} of {{signals}} signals were outbreaks.', {
                                right: counts.tp,
                                signals: counts.tp + counts.fp,
                            })}
                        </span>
                    </dd>
                </div>
                <div>
                    <dt>{i18n.t('Specificity')}</dt>
                    <dd>
                        <strong>{percent(specificity(counts))}</strong>
                        <span>
                            {i18n.t('{{quiet}} of {{periods}} months without an outbreak raised no signal.', {
                                quiet: counts.tn,
                                periods: counts.tn + counts.fp,
                            })}
                        </span>
                    </dd>
                </div>
            </dl>
        </div>
    );
};

const MatrixCell = ({ outcome, count, caption }: { outcome: Outcome; count: number; caption: string }) => (
    <td className={cx(styles.cell, styles[`${outcome}Cell`])}>
        <strong className={styles.count}>{count}</strong>
        <span className={styles.cellCaption}>{caption}</span>
    </td>
);
