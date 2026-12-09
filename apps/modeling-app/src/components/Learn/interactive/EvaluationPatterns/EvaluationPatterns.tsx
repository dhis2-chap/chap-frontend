import { useId, useMemo, useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import cx from 'classnames';
import {
    EVALUATION_PATTERN_IDS,
    countInside,
    makePattern,
    type EvaluationPatternId,
} from './patternSeries';
import styles from './EvaluationPatterns.module.css';

type Props = {
    /** The pattern shown first. */
    initialPattern?: EvaluationPatternId;
    /** The patterns to offer, in this order. All by default. */
    patterns?: readonly EvaluationPatternId[];
};

const WIDTH = 400;
const HEIGHT = 220;
const MARGIN = { top: 20, right: 8, bottom: 30, left: 34 };
const Y_MAX = 350;
const Y_TICKS = [0, 100, 200, 300];

const patternLabel = (pattern: EvaluationPatternId) => {
    switch (pattern) {
        case 'lagging': return i18n.t('A step behind');
        case 'too-wide': return i18n.t('Band too wide');
        case 'too-narrow': return i18n.t('Band too narrow');
        case 'missed-peak': return i18n.t('Misses the peak');
        case 'good':
        default: return i18n.t('Good');
    }
};

const patternVerdict = (pattern: EvaluationPatternId) => {
    switch (pattern) {
        case 'lagging':
            return i18n.t('Always a step behind. The median only rises after cases have risen, so it warns too late to act on.');
        case 'too-wide':
            return i18n.t('Every value is inside, but only because the band runs from almost nothing to hundreds of cases. It tells you nothing you can act on.');
        case 'too-narrow':
            return i18n.t('Overconfident. The median is the same as in Good, but the band is so narrow that most reported values fall outside it.');
        case 'missed-peak':
            return i18n.t('Expects a usual season. It stays low while cases climb, and misses the peak you most need to see coming.');
        case 'good':
        default:
            return i18n.t('Good. The median follows what was reported, and most reported values sit inside the bands.');
    }
};

/** Pick a pattern and see made-up one-month-ahead forecasts strung together over a season, with a one-line verdict on what it shows. */
export const EvaluationPatterns = ({ initialPattern = 'good', patterns = EVALUATION_PATTERN_IDS }: Props) => {
    const [pattern, setPattern] = useState<EvaluationPatternId>(initialPattern);
    const series = useMemo(() => makePattern(pattern), [pattern]);
    // React ids contain colons, which do not work inside url(#...).
    const clipId = `evaluation-patterns-${useId().replace(/[^\w-]/g, '')}`;

    const plotWidth = WIDTH - MARGIN.left - MARGIN.right;
    const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
    const count = series.reported.length;
    const x = (index: number) => MARGIN.left + (index * plotWidth) / (count - 1);
    const y = (value: number) => MARGIN.top + plotHeight * (1 - Math.min(value, Y_MAX * 1.1) / Y_MAX);
    const line = (values: number[]) => values.map((value, index) => `${index === 0 ? 'M' : 'L'}${x(index)},${y(value)}`).join(' ');
    const area = (low: number[], high: number[]) =>
        `${line(high)} ${low.map((_, index) => {
            const back = count - 1 - index;
            return `L${x(back)},${y(low[back])}`;
        }).join(' ')} Z`;

    const inside = countInside(series.reported, series.low80, series.high80);

    return (
        <div className={styles.patterns}>
            <div className={styles.choices} role="group" aria-label={i18n.t('Pattern')}>
                {patterns.map(id => (
                    <button
                        key={id}
                        type="button"
                        aria-pressed={pattern === id}
                        className={cx(styles.choice, { [styles.chosen]: pattern === id })}
                        onClick={() => setPattern(id)}
                    >
                        {patternLabel(id)}
                    </button>
                ))}
            </div>
            <svg
                className={styles.plot}
                viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                role="img"
                aria-label={i18n.t('Made-up forecasts made one month ahead, against reported cases. {{verdict}}', { verdict: patternVerdict(pattern) })}
            >
                <defs>
                    <clipPath id={clipId}>
                        <rect x={MARGIN.left} y={MARGIN.top} width={plotWidth} height={plotHeight} />
                    </clipPath>
                </defs>
                {Y_TICKS.map(tick => (
                    <g key={tick}>
                        <line className={styles.grid} x1={MARGIN.left} x2={WIDTH - MARGIN.right} y1={y(tick)} y2={y(tick)} />
                        <text className={styles.tick} x={MARGIN.left - 4} y={y(tick)} textAnchor="end" dominantBaseline="middle">{tick}</text>
                    </g>
                ))}
                {series.reported.map((_, index) => (index % 2 === 0
                    ? <text key={index} className={styles.tick} x={x(index)} y={HEIGHT - MARGIN.bottom + 13} textAnchor="middle">{index + 1}</text>
                    : null))}
                <text className={styles.axisTitle} x={MARGIN.left + plotWidth / 2} y={HEIGHT - 3} textAnchor="middle">{i18n.t('Month')}</text>
                <text className={styles.axisTitle} x={4} y={10} textAnchor="start">{i18n.t('Cases')}</text>
                <g clipPath={`url(#${clipId})`}>
                    <path className={styles.band80} d={area(series.low80, series.high80)} />
                    <path className={styles.band50} d={area(series.low50, series.high50)} />
                    <path className={styles.median} d={line(series.median)} />
                    <path className={styles.reported} d={line(series.reported)} />
                    {series.reported.map((value, index) => {
                        const isInside = value >= series.low80[index] && value <= series.high80[index];
                        return (
                            <circle
                                key={index}
                                className={isInside ? styles.pointInside : styles.pointOutside}
                                cx={x(index)}
                                cy={y(value)}
                                r={3}
                            />
                        );
                    })}
                </g>
            </svg>
            <ul className={styles.legend}>
                <li>
                    <span className={cx(styles.swatch, styles.swatchReported)} />
                    {i18n.t('Actual values')}
                </li>
                <li>
                    <span className={cx(styles.swatch, styles.swatchMedian)} />
                    {i18n.t('Median prediction')}
                </li>
                <li>
                    <span className={cx(styles.swatch, styles.swatchBand80)} />
                    {i18n.t('80% prediction interval')}
                </li>
                <li>
                    <span className={cx(styles.swatch, styles.swatchBand50)} />
                    {i18n.t('50% prediction interval')}
                </li>
                <li>
                    <span className={cx(styles.swatch, styles.swatchOutside)} />
                    {i18n.t('Outside the 80% band')}
                </li>
            </ul>
            <div className={styles.readout} aria-live="polite">
                <p className={styles.verdict}>{patternVerdict(pattern)}</p>
                <p className={styles.count}>
                    {i18n.t('{{inside}} of {{total}} reported values are inside the 80% band. An honest band holds about 8 in 10.', { inside, total: count })}
                </p>
            </div>
        </div>
    );
};
