import { useId, useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import cx from 'classnames';
import { Slider } from '../../blocks/Slider';
import {
    CHAP_CORE_BACKTEST_DEFAULTS,
    layoutBacktest,
    makePeriods,
    maxForecastsPerPeriod,
    minimumPeriods,
    type BacktestGridParameters,
    type BacktestPeriodType,
} from './backtestLayout';
import styles from './BacktestGrid.module.css';

// A backtest as a grid: one column a period, one row a split. Each row shows the periods the model is trained on, the
// later ones it only reads, the ones it forecasts and the ones still hidden from it, laid out as Chap Core lays out the
// splits (backtestLayout.ts). It shows periods only, no case numbers, so it needs no data.

/** Which sliders to show: all of them, none, or only the ones named. */
export type BacktestGridControls = boolean | (keyof BacktestGridParameters)[];

type Props = {
    /** Sliders for the backtest parameters. */
    controls?: BacktestGridControls;
    /** Adds an input for the length of the data, and says whether it is long enough. */
    editableLength?: boolean;
    periodType?: BacktestPeriodType;
    /**
     * The values to start from. Defaults to Chap Core's defaults for the period type, one training run, and
     * 30 months or 52 weeks of data.
     */
    initial?: Partial<BacktestGridParameters & { periodCount: number }>;
};

// Chap Core trains once by default (n_retrain in BacktestParamsBase, chap_core/api_types.py).
const DEFAULT_RETRAIN = 1;
const DEFAULT_PERIOD_COUNT: Record<BacktestPeriodType, number> = { MONTH: 30, WEEK: 52 };
const MAX_PERIOD_COUNT: Record<BacktestPeriodType, number> = { MONTH: 120, WEEK: 260 };
// Above this many columns the cells are too narrow for gaps and period names.
const DENSE_FROM = 60;
const LAST_PERIOD: Record<BacktestPeriodType, { year: number; period: number }> = {
    MONTH: { year: 2025, period: 12 },
    WEEK: { year: 2025, period: 52 },
};

const LIMITS: Record<BacktestPeriodType, Record<keyof BacktestGridParameters, { min: number; max: number }>> = {
    MONTH: {
        nPeriods: { min: 1, max: 6 },
        nSplits: { min: 1, max: 10 },
        stride: { min: 1, max: 6 },
        // Never more than the number of splits: the slider's max follows the splits slider below.
        nRetrain: { min: 1, max: 10 },
    },
    WEEK: {
        nPeriods: { min: 1, max: 16 },
        nSplits: { min: 1, max: 10 },
        stride: { min: 1, max: 8 },
        nRetrain: { min: 1, max: 10 },
    },
};

const formatMonth = (year: number, month: number, style: 'narrow' | 'short') =>
    new Intl.DateTimeFormat(i18n.language || 'en', {
        month: style,
        year: style === 'short' ? 'numeric' : undefined,
        timeZone: 'UTC',
    }).format(new Date(Date.UTC(year, month - 1, 1)));

const isCount = (value: number) => Number.isInteger(value) && value > 0;

/** The words for months or weeks. Separate sentences, so translators can get each one right. */
const getText = (periodType: BacktestPeriodType) => (periodType === 'MONTH'
    ? {
            dataLength: i18n.t('Months of data'),
            label: (count: number, splits: number, periods: number) => i18n.t('A backtest over {{months}} months. Number of splits is {{splits}} and forecast periods is {{periods}}. Each split reads the months up to and including its now-point and forecasts the months after it.', { months: count, splits, periods }),
            trained: i18n.t('Months the model is trained on'),
            read: i18n.t('Months it only reads as input'),
            forecast: i18n.t('Months it forecasts'),
            hidden: i18n.t('Months hidden from it'),
            firstTraining: (count: number, period: string) => i18n.t('The model is first trained on {{count}} months, up to {{month}}.', {
                count,
                month: period,
                defaultValue: 'The model is first trained on {{count}} month, up to {{month}}.',
                defaultValue_plural: 'The model is first trained on {{count}} months, up to {{month}}.',
            }),
            overlap: (count: number) => i18n.t('The splits overlap. The same month is forecast from up to {{count}} now-points.', { count }),
            tooShort: (count: number, required: number) => i18n.t('{{count}} months of data is too short for these values. They need at least {{required}} months.', { count, required }),
            enough: (count: number, required: number) => i18n.t('Enough data. These values need at least {{required}} months, and the data has {{count}}.', { count, required }),
        }
    : {
            dataLength: i18n.t('Weeks of data'),
            label: (count: number, splits: number, periods: number) => i18n.t('A backtest over {{weeks}} weeks. Number of splits is {{splits}} and forecast periods is {{periods}}. Each split reads the weeks up to and including its now-point and forecasts the weeks after it.', { weeks: count, splits, periods }),
            trained: i18n.t('Weeks the model is trained on'),
            read: i18n.t('Weeks it only reads as input'),
            forecast: i18n.t('Weeks it forecasts'),
            hidden: i18n.t('Weeks hidden from it'),
            firstTraining: (count: number, period: string) => i18n.t('The model is first trained on {{count}} weeks, up to {{week}}.', {
                count,
                week: period,
                defaultValue: 'The model is first trained on {{count}} week, up to {{week}}.',
                defaultValue_plural: 'The model is first trained on {{count}} weeks, up to {{week}}.',
            }),
            overlap: (count: number) => i18n.t('The splits overlap. The same week is forecast from up to {{count}} now-points.', { count }),
            tooShort: (count: number, required: number) => i18n.t('{{count}} weeks of data is too short for these values. They need at least {{required}} weeks.', { count, required }),
            enough: (count: number, required: number) => i18n.t('Enough data. These values need at least {{required}} weeks, and the data has {{count}}.', { count, required }),
        });

export const BacktestGrid = ({ controls = false, editableLength = false, periodType = 'MONTH', initial = {} }: Props) => {
    const lengthId = useId();
    const [values, setValues] = useState<BacktestGridParameters>(() => {
        const start = { ...CHAP_CORE_BACKTEST_DEFAULTS[periodType], nRetrain: DEFAULT_RETRAIN, ...initial };
        return { nPeriods: start.nPeriods, nSplits: start.nSplits, stride: start.stride, nRetrain: Math.min(start.nRetrain, start.nSplits) };
    });
    const [periodCount, setPeriodCount] = useState(initial.periodCount ?? DEFAULT_PERIOD_COUNT[periodType]);
    const text = getText(periodType);
    const limits = LIMITS[periodType];
    const isValid = isCount(periodCount);
    const periods = isValid ? makePeriods(periodType, periodCount, LAST_PERIOD[periodType]) : [];
    const layout = isValid ? layoutBacktest(periodCount, values) : null;
    const required = minimumPeriods(values);
    const dense = periodCount > DENSE_FROM;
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
    const keys = (Object.keys(limits) as (keyof BacktestGridParameters)[]).filter(shows);

    const periodName = (index: number, style: 'narrow' | 'short') => {
        const { year, period } = periods[index];
        if (periodType === 'MONTH') return formatMonth(year, period, style);
        if (style === 'short') return i18n.t('week {{week}} of {{year}}', { week: period, year });
        // Every fourth week number, or the columns get too crowded to read.
        return (period - 1) % 4 === 0 ? String(period) : '';
    };

    return (
        <div className={cx(styles.grid, { [styles.dense]: dense })}>
            {(keys.length > 0 || editableLength) && (
                <div className={styles.controls}>
                    {keys.map(key => (
                        <Slider
                            key={key}
                            label={labels[key]}
                            value={values[key]}
                            min={limits[key].min}
                            max={key === 'nRetrain' ? values.nSplits : limits[key].max}
                            onChange={set(key)}
                        />
                    ))}
                    {editableLength && (
                        <div className={styles.length}>
                            <label htmlFor={lengthId}>{text.dataLength}</label>
                            <input
                                id={lengthId}
                                type="number"
                                min={1}
                                max={MAX_PERIOD_COUNT[periodType]}
                                value={Number.isNaN(periodCount) ? '' : periodCount}
                                onChange={event => setPeriodCount(Math.min(MAX_PERIOD_COUNT[periodType], event.target.valueAsNumber))}
                            />
                        </div>
                    )}
                </div>
            )}
            {isValid && (
                <div
                    className={styles.table}
                    style={{ gridTemplateColumns: `minmax(52px, auto) repeat(${periodCount}, minmax(0, 1fr))` }}
                    role="img"
                    aria-label={text.label(periodCount, values.nSplits, values.nPeriods)}
                >
                    <span />
                    {periods.map(({ year, period }, index) => (
                        <span key={index} className={styles.year}>
                            {period === 1 || index === 0 ? year : ''}
                        </span>
                    ))}
                    {!dense && (
                        <>
                            <span />
                            {periods.map((_, index) => (
                                <span key={index} className={cx(styles.period, { [styles.week]: periodType === 'WEEK' })}>
                                    {periodName(index, 'narrow')}
                                </span>
                            ))}
                        </>
                    )}
                    {layout?.splits.map((split, row) => (
                        <div key={row} className={styles.row}>
                            <span className={styles.rowLabel}>
                                {i18n.t('Split {{number}}', { number: row + 1 })}
                                {showTrains && split.trains && <span className={styles.trains} aria-hidden="true" />}
                            </span>
                            {periods.map((_, index) => (
                                <span
                                    key={index}
                                    className={cx(styles.cell, {
                                        [styles.trained]: index <= split.trainedUpTo,
                                        [styles.read]: index > split.trainedUpTo && index <= split.point,
                                        [styles.forecast]: index > split.point && index <= split.last,
                                    })}
                                />
                            ))}
                        </div>
                    ))}
                </div>
            )}
            {layout && (
                <div className={styles.legend}>
                    <span>
                        <i className={cx(styles.key, styles.trained)} />
                        {text.trained}
                    </span>
                    {layout.splits.length > 1 && (
                        <span>
                            <i className={cx(styles.key, styles.read)} />
                            {text.read}
                        </span>
                    )}
                    <span>
                        <i className={cx(styles.key, styles.forecast)} />
                        {text.forecast}
                    </span>
                    <span>
                        <i className={styles.key} />
                        {text.hidden}
                    </span>
                    {showTrains && (
                        <span>
                            <i className={styles.trains} />
                            {i18n.t('The model is trained here')}
                        </span>
                    )}
                </div>
            )}
            <div aria-live="polite">
                {!isValid && <p className={styles.problem}>{i18n.t('Enter a whole number greater than zero.')}</p>}
                {isValid && !layout && <p className={styles.problem}>{text.tooShort(periodCount, required)}</p>}
                {layout && (
                    <ul className={styles.readout}>
                        {editableLength && <li>{text.enough(periodCount, required)}</li>}
                        <li>{text.firstTraining(layout.trainEnd + 1, periodName(layout.trainEnd, 'short'))}</li>
                        <li>
                            {i18n.t('Chap scores {{count}} forecasts in each organisation unit, {{splits}} splits times {{periods}} forecast periods.', {
                                count: values.nSplits * values.nPeriods,
                                splits: values.nSplits,
                                periods: values.nPeriods,
                                defaultValue: 'Chap scores {{count}} forecast in each organisation unit, from one split and one forecast period.',
                                defaultValue_plural: 'Chap scores {{count}} forecasts in each organisation unit, {{splits}} splits times {{periods}} forecast periods.',
                            })}
                        </li>
                        {overlap > 1 && <li>{text.overlap(overlap)}</li>}
                    </ul>
                )}
            </div>
        </div>
    );
};
