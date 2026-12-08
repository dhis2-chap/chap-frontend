import { useMemo, useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import { DEFAULT_PROBABILITY, PROBABILITY_OPTIONS } from '../outbreakProbability';
import {
    CURRENT_YEAR,
    FORECAST,
    MONTHS,
    baselineYearRange,
    computeThresholds,
    exceedanceProbability,
    forecastSamples,
    makeHistory,
    quantile,
    type ThresholdSettings,
    type ThresholdStrategy,
} from './thresholds';
import styles from './ThresholdDemo.module.css';

const SD_OPTIONS = [1, 1.5, 2, 2.5, 3];
const PERCENTILE_OPTIONS = [50, 75, 80, 90];
const BASELINE_OPTIONS = [3, 5];

const VIEW = { width: 400, height: 220, left: 34, right: 8, top: 10, bottom: 24 };

const monthLabel = (month: number, width: 'narrow' | 'long') => {
    try {
        const locale = (i18n.language || 'en').replace('_', '-');
        return new Intl.DateTimeFormat(locale, { month: width, timeZone: 'UTC' }).format(new Date(Date.UTC(2001, month - 1, 1)));
    } catch {
        return String(month);
    }
};

const percent = (share: number) => (Number.isFinite(share) ? `${Math.round(share * 100)}%` : '–');

type Props = {
    /** Adds a minimum probability and marks the months that would raise a signal. */
    showMinProbability?: boolean;
    /** Shows the strategy and its settings. Turn off to let the reader change only the minimum probability. */
    showStrategyControls?: boolean;
    /** The minimum probabilities to choose from, in percent. */
    probabilityOptions?: readonly number[];
    defaultProbability?: number;
};

/** Made-up monthly cases for six years, the threshold a strategy draws through them, and a forecast measured against it. */
export const ThresholdDemo = ({
    showMinProbability = false,
    showStrategyControls = true,
    probabilityOptions = PROBABILITY_OPTIONS,
    defaultProbability = DEFAULT_PROBABILITY,
}: Props) => {
    const history = useMemo(makeHistory, []);
    const [strategy, setStrategy] = useState<ThresholdStrategy>('percentile');
    const [stdMultiplier, setStdMultiplier] = useState(2);
    const [percentile, setPercentile] = useState(75);
    const [baselineYears, setBaselineYears] = useState<number | null>(5);
    const [minProbability, setMinProbability] = useState<number>(defaultProbability);

    const settings: ThresholdSettings = strategy === 'seasonal'
        ? { strategy, stdMultiplier }
        : { strategy, percentile, baselineYears };
    const thresholds = computeThresholds(history, settings);
    const range = strategy === 'percentile' ? baselineYearRange(history, baselineYears) : { first: 1, last: Infinity };
    const forecast = FORECAST.map((item) => {
        const samples = forecastSamples(item.median, item.spread);
        const threshold = thresholds[item.month - 1];
        const probability = exceedanceProbability(samples, threshold);
        return {
            ...item,
            low: quantile(samples, 0.1),
            high: quantile(samples, 0.9),
            threshold,
            probability,
            raised: probability * 100 >= minProbability,
        };
    });

    const completeYears = [...new Set(history.map(observation => observation.year))].filter(year => year < CURRENT_YEAR);
    const hasYearsOutside = completeYears.some(year => year < range.first || year > range.last);
    const highest = Math.max(...history.map(o => o.cases), ...thresholds.filter(Number.isFinite), ...forecast.map(f => f.high));
    // Four gridline steps of a round size, so the axis reads 0, 100, 200 and not 0, 91, 181.
    const step = Math.ceil(highest / 4 / 50) * 50;
    const maxY = step * 4;
    const x = (month: number) => VIEW.left + ((month - 0.5) / 12) * (VIEW.width - VIEW.left - VIEW.right);
    const y = (value: number) => VIEW.height - VIEW.bottom - (value / maxY) * (VIEW.height - VIEW.top - VIEW.bottom);
    const ticks = [0, 1, 2, 3, 4].map(index => index * step);
    const linePath = (values: number[]) => values
        .map((value, index) => (Number.isFinite(value) ? `${index === 0 || !Number.isFinite(values[index - 1]) ? 'M' : 'L'}${x(index + 1)},${y(value)}` : ''))
        .join(' ');

    return (
        <div className={styles.demo}>
            <div className={styles.controls}>
                {showStrategyControls && (
                    <>
                        <label className={styles.control}>
                            {i18n.t('Strategy')}
                            <select value={strategy} onChange={event => setStrategy(event.target.value as ThresholdStrategy)}>
                                <option value="percentile">{i18n.t('Seasonal percentile (WHO)')}</option>
                                <option value="seasonal">{i18n.t('Seasonal mean + k*std')}</option>
                            </select>
                        </label>
                        {strategy === 'seasonal' && (
                            <label className={styles.control}>
                                {i18n.t('SD above mean')}
                                <select value={stdMultiplier} onChange={event => setStdMultiplier(Number(event.target.value))}>
                                    {SD_OPTIONS.map(value => <option key={value} value={value}>{value}</option>)}
                                </select>
                            </label>
                        )}
                        {strategy === 'percentile' && (
                            <>
                                <label className={styles.control}>
                                    {i18n.t('Percentile (%)')}
                                    <select value={percentile} onChange={event => setPercentile(Number(event.target.value))}>
                                        {PERCENTILE_OPTIONS.map(value => <option key={value} value={value}>{value}</option>)}
                                    </select>
                                </label>
                                <label className={styles.control}>
                                    {i18n.t('Baseline years')}
                                    <select value={baselineYears ?? 'all'} onChange={event => setBaselineYears(event.target.value === 'all' ? null : Number(event.target.value))}>
                                        {BASELINE_OPTIONS.map(value => <option key={value} value={value}>{value}</option>)}
                                        <option value="all">{i18n.t('All history')}</option>
                                    </select>
                                </label>
                            </>
                        )}
                    </>
                )}
                {showMinProbability && (
                    <label className={styles.control}>
                        {i18n.t('Min. probability')}
                        <select value={minProbability} onChange={event => setMinProbability(Number(event.target.value))}>
                            {probabilityOptions.map(value => <option key={value} value={value}>{`${value}%`}</option>)}
                        </select>
                    </label>
                )}
            </div>

            <svg
                className={styles.chart}
                viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
                role="img"
                aria-label={i18n.t('Monthly cases in six past years, the threshold for each month and the forecast for the next three months')}
            >
                {ticks.map(tick => (
                    <g key={tick}>
                        <line className={styles.grid} x1={VIEW.left} x2={VIEW.width - VIEW.right} y1={y(tick)} y2={y(tick)} />
                        <text className={styles.tick} x={VIEW.left - 4} y={y(tick) + 3} textAnchor="end">{tick}</text>
                    </g>
                ))}
                {MONTHS.map(month => (
                    <text key={month} className={styles.tick} x={x(month)} y={VIEW.height - 8} textAnchor="middle">{monthLabel(month, 'narrow')}</text>
                ))}
                {completeYears.map(year => (
                    <path
                        key={year}
                        className={year >= range.first && year <= range.last ? styles.yearInBaseline : styles.yearOutside}
                        d={linePath(MONTHS.map(month => history.find(o => o.year === year && o.month === month)?.cases ?? NaN))}
                    />
                ))}
                <path className={styles.threshold} d={linePath(thresholds)} />
                {forecast.map(item => (
                    <g key={item.month}>
                        <line className={styles.band} x1={x(item.month)} x2={x(item.month)} y1={y(item.low)} y2={y(item.high)} />
                        <circle className={showMinProbability && item.raised ? styles.medianRaised : styles.median} cx={x(item.month)} cy={y(item.median)} r={4.5} />
                    </g>
                ))}
            </svg>

            <p className={styles.legend}>
                <span>
                    <span className={`${styles.key} ${styles.keyYear}`} />
                    {i18n.t('Past years used')}
                </span>
                {hasYearsOutside && (
                    <span>
                        <span className={`${styles.key} ${styles.keyOutside}`} />
                        {i18n.t('Past years not used')}
                    </span>
                )}
                <span>
                    <span className={`${styles.key} ${styles.keyThreshold}`} />
                    {i18n.t('Threshold')}
                </span>
                <span>
                    <span className={`${styles.key} ${styles.keyForecast}`} />
                    {i18n.t('Forecast, median and 80% band')}
                </span>
            </p>

            <table className={styles.table}>
                <thead>
                    <tr>
                        <th>{i18n.t('Month')}</th>
                        <th>{i18n.t('Threshold')}</th>
                        <th>{i18n.t('Probability above')}</th>
                        {showMinProbability && <th>{i18n.t('Signal')}</th>}
                    </tr>
                </thead>
                <tbody>
                    {forecast.map(item => (
                        <tr key={item.month}>
                            <td>{monthLabel(item.month, 'long')}</td>
                            <td>{Number.isFinite(item.threshold) ? Math.round(item.threshold) : i18n.t('Unavailable')}</td>
                            <td>{percent(item.probability)}</td>
                            {showMinProbability && (
                                <td className={item.raised ? styles.raised : undefined}>
                                    {item.raised ? i18n.t('Raised') : i18n.t('None')}
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};
