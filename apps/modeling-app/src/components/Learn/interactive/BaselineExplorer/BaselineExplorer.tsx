import { useId, useMemo, useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import cx from 'classnames';
import { BaselineChart } from './BaselineChart';
import {
    BASELINE_IDS,
    forecastBaseline,
    makeExampleSeries,
    meanAbsoluteMiss,
    monthOf,
    type BaselineId,
} from './baselines';
import styles from './BaselineExplorer.module.css';

const MIN_TRAINING = 24;

const baselineName = (id: BaselineId) => ({
    seasonal_shift_persistence: i18n.t('Seasonal shift persistence'),
    persistence: i18n.t('Persistence'),
    seasonal_median: i18n.t('Seasonal median'),
    global_median: i18n.t('Global median'),
})[id];

const baselineRule = (id: BaselineId) => ({
    seasonal_shift_persistence: i18n.t('Starts from the last reported month, then rises or falls the way cases changed over the same number of months, at the same time of year, in earlier years.'),
    persistence: i18n.t('Repeats the last reported month. The band comes from how much cases changed over the same number of months before.'),
    seasonal_median: i18n.t('For each month, takes the values of the same month in earlier years. The middle line is their median.'),
    global_median: i18n.t('Takes every month seen so far and forecasts their median for every month. A flat line with no season.'),
})[id];

const monthName = (index: number) => {
    try {
        // DHIS2 locales such as pt_BR use underscores, which Intl does not accept.
        const locale = (i18n.language || 'en').replace(/_/g, '-');
        return new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2001, monthOf(index) - 1, 1)));
    } catch {
        return String(monthOf(index));
    }
};

type Props = {
    /** How many months each forecast covers. */
    horizon?: number;
    /** The first forecast month, counted from the first month of the made-up data. */
    initialNow?: number;
    initialBaseline?: BaselineId;
    /** Changes the made-up data. */
    seed?: number;
};

/**
 * The four baseline models of Chap Core on a made-up monthly case series. Pick a now-point and a baseline to see
 * its forecast, and how far each baseline's middle line was from what was reported next.
 */
export const BaselineExplorer = ({ horizon = 6, initialNow = 40, initialBaseline = 'seasonal_shift_persistence', seed }: Props) => {
    const series = useMemo(() => makeExampleSeries(seed), [seed]);
    const lastNow = series.length - horizon;
    const [now, setNow] = useState(() => Math.min(Math.max(initialNow, MIN_TRAINING), lastNow));
    const [selected, setSelected] = useState<BaselineId>(initialBaseline);
    const sliderId = useId();

    const forecasts = useMemo(() => {
        const training = series.slice(0, now);
        return Object.fromEntries(BASELINE_IDS.map(id => [id, forecastBaseline(id, training, horizon)])) as Record<BaselineId, ReturnType<typeof forecastBaseline>>;
    }, [series, now, horizon]);
    const reported = series.slice(now, now + horizon);
    // Rounded, so every baseline showing the smallest number is marked.
    const misses = BASELINE_IDS.map(id => ({ id, miss: Math.round(meanAbsoluteMiss(forecasts[id], reported)) }));
    const smallest = Math.min(...misses.map(item => item.miss));
    const nowValues = { month: monthName(now - 1), year: Math.floor((now - 1) / 12) + 1, interpolation: { escapeValue: false } };

    return (
        <div className={styles.explorer}>
            <div className={styles.sliderRow}>
                <label className={styles.sliderLabel} htmlFor={sliderId}>
                    {i18n.t('Pretend it is the end of {{month}}, year {{year}}', nowValues)}
                </label>
                <input
                    id={sliderId}
                    className={styles.slider}
                    type="range"
                    min={MIN_TRAINING}
                    max={lastNow}
                    value={now}
                    aria-valuetext={i18n.t('End of {{month}}, year {{year}}', nowValues)}
                    onChange={event => setNow(Number(event.target.value))}
                />
            </div>

            <BaselineChart series={series} now={now} forecast={forecasts[selected]} history={24} />

            <ul className={styles.legend}>
                <li>
                    <span className={cx(styles.swatch, styles.swatchReported)} />
                    {i18n.t('Reported')}
                </li>
                <li>
                    <span className={cx(styles.swatch, styles.swatchAfter)} />
                    {i18n.t('Reported after the now-point')}
                </li>
                <li>
                    <span className={cx(styles.swatch, styles.swatchMedian)} />
                    {i18n.t('Median forecast')}
                </li>
                <li>
                    <span className={cx(styles.swatch, styles.swatch50)} />
                    {i18n.t('50% band')}
                </li>
                <li>
                    <span className={cx(styles.swatch, styles.swatch80)} />
                    {i18n.t('80% band')}
                </li>
            </ul>

            <p className={styles.rule}>
                <strong>{baselineName(selected)}</strong>
                {' '}
                {baselineRule(selected)}
            </p>

            <p className={styles.listTitle}>
                {i18n.t('Average miss of the middle line over the next {{count}} month', {
                    count: horizon,
                    defaultValue: 'Average miss of the middle line over the next {{count}} month',
                    defaultValue_plural: 'Average miss of the middle line over the next {{count}} months',
                })}
            </p>
            <div className={styles.choices} role="group" aria-label={i18n.t('Baseline')}>
                {misses.map(({ id, miss }) => (
                    <button
                        key={id}
                        type="button"
                        aria-pressed={selected === id}
                        className={cx(styles.choice, { [styles.chosen]: selected === id })}
                        onClick={() => setSelected(id)}
                    >
                        <span className={styles.choiceName}>
                            {baselineName(id)}
                            {id === 'seasonal_shift_persistence' && <span className={styles.tag}>{i18n.t('Chap default')}</span>}
                        </span>
                        <span className={cx(styles.choiceMiss, { [styles.best]: miss === smallest })}>
                            {i18n.t('{{count}} case', {
                                count: miss,
                                defaultValue: '{{count}} case',
                                defaultValue_plural: '{{count}} cases',
                            })}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
};
