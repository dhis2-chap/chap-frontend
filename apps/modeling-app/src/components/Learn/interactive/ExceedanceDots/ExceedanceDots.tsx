import { useMemo, useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import cx from 'classnames';
import { Slider } from '../../blocks/Slider';
import {
    DEFAULT_THRESHOLD,
    countAbove,
    defaultValues,
    isSignalRaised,
    percentAbove,
    stackDots,
    valueRange,
} from './exceedance';
import styles from './ExceedanceDots.module.css';

const VIEW = { width: 400, left: 10, right: 10, top: 18, bottom: 26 };
const RADIUS = 3.6;
const DIAMETER = RADIUS * 2 + 1.2;
const STEP = 5;

type Props = {
    /** The forecast's possible values for one place and period. Defaults to 100 made-up values around a median of 125. */
    values?: number[];
    /** Where the threshold starts. */
    threshold?: number;
    /** A level's minimum probability, in percent. When given, the readout also says whether a signal is raised. */
    minProbability?: number;
};

/** The possible values of one forecast as dots, with a threshold to move. The dots above it make the exceedance probability. */
export const ExceedanceDots = ({ values: givenValues, threshold: initialThreshold, minProbability }: Props) => {
    const values = useMemo(() => givenValues ?? defaultValues(), [givenValues]);
    const range = useMemo(() => valueRange(values), [values]);
    const [threshold, setThreshold] = useState(() => Math.min(range.max, Math.max(range.min, initialThreshold ?? DEFAULT_THRESHOLD)));

    const plotWidth = VIEW.width - VIEW.left - VIEW.right;
    const dots = useMemo(() => stackDots(values, range, plotWidth, DIAMETER), [values, range, plotWidth]);
    const rows = Math.max(1, ...dots.map(dot => dot.row + 1));
    const height = VIEW.top + rows * DIAMETER + VIEW.bottom;
    const baseY = VIEW.top + rows * DIAMETER;
    const x = (value: number) => VIEW.left + ((value - range.min) / (range.max - range.min)) * plotWidth;
    const ticks = Array.from({ length: 5 }, (_, index) => Math.round(range.min + (index * (range.max - range.min)) / 4));

    const count = countAbove(values, threshold);
    const percent = percentAbove(values, threshold);
    const readout = i18n.t('{{count}} of {{total}} possible values are above the threshold, so the probability is {{percent}}%', {
        count,
        total: values.length,
        percent,
    });
    const raised = minProbability !== undefined && isSignalRaised(values, threshold, minProbability);

    return (
        <div className={styles.demo}>
            <Slider
                label={i18n.t('Threshold')}
                value={threshold}
                min={range.min}
                max={range.max}
                step={STEP}
                onChange={setThreshold}
                valueText={i18n.t('{{value}} cases', { value: threshold })}
            />

            <svg
                className={styles.chart}
                viewBox={`0 0 ${VIEW.width} ${height}`}
                role="img"
                aria-label={i18n.t('{{total}} possible values of a forecast as dots along a case axis, with the threshold at {{threshold}} cases', {
                    total: values.length,
                    threshold,
                })}
            >
                <line className={styles.axis} x1={VIEW.left} x2={VIEW.width - VIEW.right} y1={baseY + 2} y2={baseY + 2} />
                {ticks.map(tick => (
                    <text key={tick} className={styles.tick} x={x(tick)} y={height - 8} textAnchor="middle">{tick}</text>
                ))}
                {dots.map((dot, index) => (
                    <circle
                        key={index}
                        className={dot.value > threshold ? styles.above : styles.below}
                        cx={VIEW.left + dot.x}
                        cy={baseY - DIAMETER / 2 - dot.row * DIAMETER}
                        r={RADIUS}
                    />
                ))}
                <line className={styles.threshold} x1={x(threshold)} x2={x(threshold)} y1={VIEW.top - 6} y2={baseY + 2} />
            </svg>

            <p className={styles.legend}>
                <span>
                    <span className={cx(styles.key, styles.keyAbove)} />
                    {i18n.t('Above the threshold')}
                </span>
                <span>
                    <span className={cx(styles.key, styles.keyBelow)} />
                    {i18n.t('At or below the threshold')}
                </span>
                <span>
                    <span className={cx(styles.key, styles.keyThreshold)} />
                    {i18n.t('Threshold')}
                </span>
            </p>

            <div className={styles.readout} aria-live="polite">
                <p>{readout}</p>
                {minProbability !== undefined && (
                    <p>
                        <span className={cx(styles.signal, { [styles.raised]: raised })}>
                            {raised ? i18n.t('Signal raised') : i18n.t('No signal')}
                        </span>
                        {' '}
                        {i18n.t('The minimum probability is {{percent}}%.', { percent: minProbability })}
                    </p>
                )}
            </div>
        </div>
    );
};
