import { useId, useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import cx from 'classnames';
import { getMinimumEvaluationPeriods } from '@/components/NewEvaluationForm/hooks/backtestDefaults';
import { CHAP_CORE_BACKTEST_DEFAULTS } from '../HistoryCalculator/historyTimeline';
import { layoutBacktest, maxForecastsPerPeriod, type BacktestGridParameters } from './backtestLayout';
import styles from './BacktestGrid.module.css';

// A backtest as a grid: one column a month, one row a split. Each row shows the months the model may read, the months it
// forecasts and the months still hidden from it, laid out as Chap Core lays out the splits (backtestLayout.ts).
// It shows months only, no case numbers, so it needs no data.

/** Which sliders to show: all of them, none, or only the ones named. */
export type BacktestGridControls = boolean | (keyof BacktestGridParameters)[];

type Props = {
    /** The values to start from. Defaults to Chap Core's defaults for monthly data. */
    initial?: BacktestGridParameters;
    controls?: BacktestGridControls;
    /** How many months of made-up data to lay the splits over. */
    periodCount?: number;
    /** The last month of the made-up data. */
    lastMonth?: { year: number; month: number };
};

// Chap Core trains once by default (n_retrain in BacktestParamsBase, chap_core/api_types.py).
const MONTHLY_DEFAULTS: BacktestGridParameters = { ...CHAP_CORE_BACKTEST_DEFAULTS.MONTH, nRetrain: 1 };

const LIMITS: Record<keyof BacktestGridParameters, { min: number; max: number }> = {
    nPeriods: { min: 1, max: 6 },
    nSplits: { min: 1, max: 10 },
    stride: { min: 1, max: 6 },
    // Never more than the number of splits: the slider's max follows the splits slider below.
    nRetrain: { min: 1, max: 10 },
};

const makeMonths = (count: number, last: { year: number; month: number }) =>
    Array.from({ length: count }, (_, index) => new Date(Date.UTC(last.year, last.month - 1 - (count - 1 - index), 1)));

const formatMonth = (date: Date, style: 'narrow' | 'short') =>
    new Intl.DateTimeFormat(i18n.language || 'en', {
        month: style,
        year: style === 'short' ? 'numeric' : undefined,
        timeZone: 'UTC',
    }).format(date);

const Slider = ({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (value: number) => void }) => {
    const id = useId();
    return (
        <div className={styles.slider}>
            <label htmlFor={id}>{label}</label>
            <input
                id={id}
                type="range"
                min={min}
                max={max}
                step={1}
                value={value}
                onChange={event => onChange(Number(event.target.value))}
            />
            <output htmlFor={id}>{value}</output>
        </div>
    );
};

export const BacktestGrid = ({ initial = MONTHLY_DEFAULTS, controls = false, periodCount = 30, lastMonth = { year: 2025, month: 12 } }: Props) => {
    const [values, setValues] = useState(() => ({ ...initial, nRetrain: Math.min(initial.nRetrain, initial.nSplits) }));
    const months = makeMonths(periodCount, lastMonth);
    const layout = layoutBacktest(periodCount, values);
    const shows = (key: keyof BacktestGridParameters) => controls === true || (Array.isArray(controls) && controls.includes(key));
    const showTrains = shows('nRetrain') || values.nRetrain > 1;
    const overlap = maxForecastsPerPeriod(values);

    const set = (key: keyof BacktestGridParameters) => (value: number) => setValues((current) => {
        const next = { ...current, [key]: value };
        return { ...next, nRetrain: Math.min(next.nRetrain, next.nSplits) };
    });

    const labels: Record<keyof BacktestGridParameters, string> = {
        nPeriods: i18n.t('Forecast periods'),
        nSplits: i18n.t('Number of splits'),
        stride: i18n.t('Step between splits'),
        nRetrain: i18n.t('Number of training runs'),
    };
    const keys = (Object.keys(LIMITS) as (keyof BacktestGridParameters)[]).filter(shows);

    return (
        <div className={styles.grid}>
            {keys.length > 0 && (
                <div className={styles.controls}>
                    {keys.map(key => (
                        <Slider
                            key={key}
                            label={labels[key]}
                            value={values[key]}
                            min={LIMITS[key].min}
                            max={key === 'nRetrain' ? values.nSplits : LIMITS[key].max}
                            onChange={set(key)}
                        />
                    ))}
                </div>
            )}
            <div
                className={styles.table}
                style={{ gridTemplateColumns: `minmax(52px, auto) repeat(${periodCount}, minmax(0, 1fr))` }}
                role="img"
                aria-label={i18n.t('A backtest over {{months}} months. Number of splits is {{splits}} and forecast periods is {{periods}}. Each split reads the months up to and including its now-point and forecasts the months after it.', {
                    splits: values.nSplits,
                    months: periodCount,
                    periods: values.nPeriods,
                })}
            >
                <span />
                {months.map((date, index) => (
                    <span key={index} className={styles.year}>
                        {date.getUTCMonth() === 0 || index === 0 ? date.getUTCFullYear() : ''}
                    </span>
                ))}
                <span />
                {months.map((date, index) => (
                    <span key={index} className={styles.month}>{formatMonth(date, 'narrow')}</span>
                ))}
                {layout?.splits.map((split, row) => (
                    <div key={row} className={styles.row}>
                        <span className={styles.rowLabel}>
                            {i18n.t('Split {{number}}', { number: row + 1 })}
                            {showTrains && split.trains && <span className={styles.trains} aria-hidden="true" />}
                        </span>
                        {months.map((_, index) => (
                            <span
                                key={index}
                                className={cx(styles.cell, {
                                    [styles.read]: index <= split.point,
                                    [styles.forecast]: index > split.point && index <= split.last,
                                })}
                            />
                        ))}
                    </div>
                ))}
            </div>
            <div className={styles.legend}>
                <span>
                    <i className={cx(styles.key, styles.read)} />
                    {i18n.t('Months the model can read')}
                </span>
                <span>
                    <i className={cx(styles.key, styles.forecast)} />
                    {i18n.t('Months it forecasts')}
                </span>
                <span>
                    <i className={styles.key} />
                    {i18n.t('Months hidden from it')}
                </span>
                {showTrains && (
                    <span>
                        <i className={styles.trains} />
                        {i18n.t('The model is trained here')}
                    </span>
                )}
            </div>
            {layout ? (
                <ul className={styles.readout} aria-live="polite">
                    <li>
                        {i18n.t('The model is first trained on {{count}} months, up to {{month}}.', {
                            count: layout.trainEnd + 1,
                            month: formatMonth(months[layout.trainEnd], 'short'),
                            defaultValue: 'The model is first trained on {{count}} month, up to {{month}}.',
                            defaultValue_plural: 'The model is first trained on {{count}} months, up to {{month}}.',
                        })}
                    </li>
                    <li>
                        {i18n.t('Chap scores {{count}} forecasts in each organisation unit, {{splits}} splits times {{periods}} forecast periods.', {
                            count: values.nSplits * values.nPeriods,
                            splits: values.nSplits,
                            periods: values.nPeriods,
                            defaultValue: 'Chap scores {{count}} forecast in each organisation unit, from one split and one forecast period.',
                            defaultValue_plural: 'Chap scores {{count}} forecasts in each organisation unit, {{splits}} splits times {{periods}} forecast periods.',
                        })}
                    </li>
                    {overlap > 1 && (
                        <li>
                            {i18n.t('The splits overlap. The same month is forecast from up to {{count}} now-points.', { count: overlap })}
                        </li>
                    )}
                </ul>
            ) : (
                <p className={styles.tooShort} aria-live="polite">
                    {i18n.t('{{count}} months of data is too short for these values. They need at least {{required}} months.', {
                        count: periodCount,
                        required: getMinimumEvaluationPeriods('MONTH', values),
                    })}
                </p>
            )}
        </div>
    );
};
