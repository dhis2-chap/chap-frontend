import i18n from '@dhis2/d2-i18n';
import { monthOf, type Quantiles } from './baselines';
import styles from './BaselineExplorer.module.css';

// Small, so the 12-unit labels stay readable when the chart shrinks to the side panel.
const WIDTH = 340;
const HEIGHT = 200;
const LEFT = 34;
const RIGHT = 8;
const TOP = 24;
const BOTTOM = 24;

type Props = {
    series: number[];
    /** Index of the first month that is forecast: everything before it is training data. */
    now: number;
    forecast: Quantiles[];
    /** How many months before the now-point to show. */
    history: number;
};

const niceMax = (value: number) => {
    const step = value > 200 ? 50 : value > 100 ? 25 : 10;
    return Math.max(step, Math.ceil(value / step) * step);
};

const path = (points: [number, number][]) => points.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

const area = (upper: [number, number][], lower: [number, number][]) => `${path(upper)} ${path([...lower].reverse()).replace(/^M/, 'L')} Z`;

/** The reported cases, the now-point and one baseline's forecast with its median line and bands. Plain SVG, scales to its width. */
export const BaselineChart = ({ series, now, forecast, history }: Props) => {
    const start = Math.max(0, now - history);
    const end = Math.min(series.length, now + forecast.length);
    const shown = series.slice(start, end);
    const yMax = niceMax(Math.max(...shown, ...forecast.map(month => month.q90)) * 1.05);
    const x = (index: number) => LEFT + ((index - start) / Math.max(1, end - 1 - start)) * (WIDTH - LEFT - RIGHT);
    const y = (value: number) => TOP + (1 - value / yMax) * (HEIGHT - TOP - BOTTOM);
    const point = (index: number, value: number): [number, number] => [x(index), y(value)];

    const before = shown.slice(0, now - start).map((value, offset) => point(start + offset, value));
    const after = series.slice(now - 1, end).map((value, offset) => point(now - 1 + offset, value));
    const at = (key: keyof Quantiles) => forecast.map((month, step) => point(now + step, month[key]));
    const ticks = [0, 0.25, 0.5, 0.75, 1].map(share => Math.round(share * yMax));
    const yearStarts = Array.from({ length: end - start }, (_, offset) => start + offset).filter(index => monthOf(index) === 1);
    const nowX = (x(now - 1) + x(now)) / 2;

    return (
        <svg
            className={styles.chart}
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            role="img"
            aria-label={i18n.t('Reported cases by month, with the forecast of the chosen baseline after the now-point')}
        >
            <text className={styles.axisLabel} x={4} y={12}>{i18n.t('Cases')}</text>
            {ticks.map(tick => (
                <g key={tick}>
                    <line className={styles.grid} x1={LEFT} x2={WIDTH - RIGHT} y1={y(tick)} y2={y(tick)} />
                    <text className={styles.axisLabel} x={LEFT - 4} y={y(tick) + 4} textAnchor="end">{tick}</text>
                </g>
            ))}
            {yearStarts.map(index => (
                <g key={index}>
                    <line className={styles.yearLine} x1={x(index)} x2={x(index)} y1={TOP} y2={HEIGHT - BOTTOM} />
                    {/* A year that starts at the right edge has no room for its label. */}
                    {x(index) < WIDTH - RIGHT - 40 && (
                        <text className={styles.axisLabel} x={x(index) + 3} y={HEIGHT - 8}>
                            {i18n.t('Year {{year}}', { year: Math.floor(index / 12) + 1 })}
                        </text>
                    )}
                </g>
            ))}
            <path className={styles.band80} d={area(at('q90'), at('q10'))} />
            <path className={styles.band50} d={area(at('q75'), at('q25'))} />
            <path className={styles.reported} d={path(before)} />
            <path className={styles.reportedAfter} d={path(after)} />
            <path className={styles.median} d={path(at('median'))} />
            {at('median').map(([cx, cy], step) => <circle key={step} className={styles.medianDot} cx={cx} cy={cy} r={2.2} />)}
            <line className={styles.nowLine} x1={nowX} x2={nowX} y1={TOP} y2={HEIGHT - BOTTOM} />
            <text className={styles.nowLabel} x={nowX - 4} y={TOP + 10} textAnchor="end">{i18n.t('Now')}</text>
        </svg>
    );
};
