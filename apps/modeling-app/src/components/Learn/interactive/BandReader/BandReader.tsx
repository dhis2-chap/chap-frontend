import { useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import cx from 'classnames';
import { bandPath, linePath, linearScale, niceMax } from '../svgGeometry';
import { makeExampleForecast, width80 } from './bandGeometry';
import styles from './BandReader.module.css';

type Part = 'median' | 'band50' | 'band80';

const WIDTH = 400;
const HEIGHT = 200;
const PAD = { left: 34, right: 10, top: 16, bottom: 24 };

const partLabels = (): Record<Part, string> => ({
    median: i18n.t('Median prediction'),
    band50: i18n.t('50% prediction interval'),
    band80: i18n.t('80% prediction interval'),
});

const partExplanations = (): Record<Part, string> => ({
    median: i18n.t('The median is the middle of all the values the model thinks are possible. Half are above it and half below. It is the single best guess, not a promise.'),
    band50: i18n.t('The darker band holds the middle half of the possible values, from the 25th to the 75th percentile. The reported number should land inside it about half the time.'),
    band80: i18n.t('The lighter band runs from the 10th to the 90th percentile. About 8 times in 10 the reported number should land inside it, 1 time in 10 above it and 1 time in 10 below it.'),
});

const { reported, forecast } = makeExampleForecast();

/** A made-up forecast where the reader picks a period ahead and a part of the plot to have it explained. */
export const BandReader = () => {
    const [ahead, setAhead] = useState(1);
    const [part, setPart] = useState<Part>('band80');
    const labels = partLabels();

    const total = reported.length + forecast.length;
    const x = linearScale([0, total - 1], [PAD.left, WIDTH - PAD.right]);
    const yMax = niceMax([...reported, ...forecast.map(q => q.q90)]);
    const y = linearScale([0, yMax], [HEIGHT - PAD.bottom, PAD.top]);
    const step = (WIDTH - PAD.left - PAD.right) / Math.max(1, total - 1);
    const at = (index: number, value: number) => ({ x: x(reported.length + index), y: y(value) });

    const selected = forecast[ahead - 1];
    const nowX = x(reported.length - 1) + step / 2;
    const isDim = (candidate: Part) => part !== candidate;

    const rows = [
        { label: i18n.t('Quantile 0.1 (low)'), value: selected.q10, part: 'band80' },
        { label: i18n.t('Quantile 0.25'), value: selected.q25, part: 'band50' },
        { label: i18n.t('Quantile 0.5 (median)'), value: selected.q50, part: 'median' },
        { label: i18n.t('Quantile 0.75'), value: selected.q75, part: 'band50' },
        { label: i18n.t('Quantile 0.9 (high)'), value: selected.q90, part: 'band80' },
    ];

    return (
        <div className={styles.container}>
            <svg
                className={styles.chart}
                viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                role="img"
                aria-label={i18n.t('A made-up forecast with actual values, the median prediction and the 50% and 80% prediction intervals')}
            >
                {[0, yMax / 2, yMax].map(tick => (
                    <g key={tick}>
                        <line className={styles.grid} x1={PAD.left} x2={WIDTH - PAD.right} y1={y(tick)} y2={y(tick)} />
                        <text className={styles.tick} x={PAD.left - 6} y={y(tick) + 4} textAnchor="end">{tick}</text>
                    </g>
                ))}
                <rect
                    className={styles.selectedPeriod}
                    x={x(reported.length + ahead - 1) - step / 2}
                    y={PAD.top}
                    width={step}
                    height={HEIGHT - PAD.top - PAD.bottom}
                />
                <path
                    className={cx(styles.band80, { [styles.dim]: isDim('band80') })}
                    d={bandPath(forecast.map((q, i) => at(i, q.q90)), forecast.map((q, i) => at(i, q.q10)))}
                />
                <path
                    className={cx(styles.band50, { [styles.dim]: isDim('band50') })}
                    d={bandPath(forecast.map((q, i) => at(i, q.q75)), forecast.map((q, i) => at(i, q.q25)))}
                />
                <path
                    className={cx(styles.median, { [styles.dim]: isDim('median') })}
                    d={linePath(forecast.map((q, i) => at(i, q.q50)))}
                />
                <path className={styles.reported} d={linePath(reported.map((value, i) => ({ x: x(i), y: y(value) })))} />
                <line className={styles.now} x1={nowX} x2={nowX} y1={PAD.top - 6} y2={HEIGHT - PAD.bottom} />
                <text className={styles.tick} x={nowX} y={PAD.top - 8} textAnchor="middle">{i18n.t('Now')}</text>
                {forecast.map((_, i) => (
                    <text key={i} className={styles.tick} x={x(reported.length + i)} y={HEIGHT - 8} textAnchor="middle">
                        {`+${i + 1}`}
                    </text>
                ))}
            </svg>

            <div className={styles.legend}>
                <span className={styles.legendItem}>
                    <span className={cx(styles.swatch, styles.swatchReported)} />
                    {i18n.t('Actual values')}
                </span>
                {(Object.keys(labels) as Part[]).map(key => (
                    <button
                        key={key}
                        type="button"
                        className={cx(styles.legendButton, { [styles.active]: part === key })}
                        aria-pressed={part === key}
                        onClick={() => setPart(key)}
                    >
                        <span className={cx(styles.swatch, styles[`swatch_${key}`])} />
                        {labels[key]}
                    </button>
                ))}
            </div>
            <p className={styles.explanation} aria-live="polite">{partExplanations()[part]}</p>

            <div className={styles.aheadRow} role="group" aria-label={i18n.t('Months ahead')}>
                <span className={styles.aheadLabel}>{i18n.t('Months ahead')}</span>
                {forecast.map((_, i) => (
                    <button
                        key={i}
                        type="button"
                        className={cx(styles.aheadButton, { [styles.active]: ahead === i + 1 })}
                        aria-pressed={ahead === i + 1}
                        onClick={() => setAhead(i + 1)}
                    >
                        {`+${i + 1}`}
                    </button>
                ))}
            </div>

            <dl className={styles.readout}>
                {rows.map(row => (
                    <div key={row.label} className={cx(styles.readoutRow, { [styles.highlight]: row.part === part })}>
                        <dt>{row.label}</dt>
                        <dd>{row.value}</dd>
                    </div>
                ))}
            </dl>
            <p className={styles.explanation}>
                {i18n.t('{{count}} months ahead, the 80% band is {{width}} cases wide.', {
                    count: ahead,
                    width: width80(selected),
                    defaultValue: '{{count}} month ahead, the 80% band is {{width}} cases wide.',
                    defaultValue_plural: '{{count}} months ahead, the 80% band is {{width}} cases wide.',
                })}
            </p>
        </div>
    );
};
