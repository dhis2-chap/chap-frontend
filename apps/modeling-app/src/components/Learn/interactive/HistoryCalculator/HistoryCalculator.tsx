import { useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import cx from 'classnames';
import { CHAP_CORE_BACKTEST_DEFAULTS, getHistoryTimeline, type HistoryPeriodType, type SplitParameters } from './historyTimeline';
import styles from './HistoryCalculator.module.css';

type Props = {
    /** Backtest parameters each period type starts with. Defaults to Chap Core's defaults. */
    defaults?: Record<HistoryPeriodType, SplitParameters>;
    /** How many periods of data each period type starts with. */
    initialDataPeriods?: Record<HistoryPeriodType, number>;
    initialPeriodType?: HistoryPeriodType;
};

const WIDTH = 400;
const PAD = 4;
const MAX_ROWS_HEIGHT = 150;
const MAX_PARAMETER = 60;
const MAX_DATA_PERIODS = 520;

/** Try backtest parameters and a length of data, and see whether the splits fit and what the model is trained on. */
export const HistoryCalculator = ({
    defaults = CHAP_CORE_BACKTEST_DEFAULTS,
    initialDataPeriods = { MONTH: 24, WEEK: 104 },
    initialPeriodType = 'MONTH',
}: Props) => {
    const [periodType, setPeriodType] = useState<HistoryPeriodType>(initialPeriodType);
    const [parameters, setParameters] = useState<SplitParameters>(defaults[initialPeriodType]);
    const [dataPeriods, setDataPeriods] = useState(initialDataPeriods[initialPeriodType]);
    const timeline = getHistoryTimeline(periodType, dataPeriods, parameters);
    const { isValid, minimum, hasEnoughHistory, splits, trainingPeriods } = timeline;

    const choosePeriodType = (next: HistoryPeriodType) => {
        setPeriodType(next);
        setParameters(defaults[next]);
        setDataPeriods(initialDataPeriods[next]);
    };

    const fields: { key: keyof SplitParameters; label: string }[] = [
        { key: 'nPeriods', label: i18n.t('Forecast periods') },
        { key: 'nSplits', label: i18n.t('Number of splits') },
        { key: 'stride', label: i18n.t('Step between splits') },
    ];

    const total = Math.max(isValid ? dataPeriods : 0, minimum ?? 0, 1);
    const x = (index: number) => PAD + (index / total) * (WIDTH - 2 * PAD);
    const rowCount = hasEnoughHistory ? splits.length : 2;
    const rowHeight = Math.max(3, Math.min(14, MAX_ROWS_HEIGHT / rowCount));
    const rowGap = rowHeight > 6 ? 3 : 1;
    const height = rowCount * (rowHeight + rowGap) + PAD;

    return (
        <div className={styles.calculator}>
            <div className={styles.periodTypes} role="group" aria-label={i18n.t('Period type')}>
                {(['MONTH', 'WEEK'] as const).map(type => (
                    <button
                        key={type}
                        type="button"
                        aria-pressed={periodType === type}
                        className={cx(styles.periodType, { [styles.selected]: periodType === type })}
                        onClick={() => choosePeriodType(type)}
                    >
                        {type === 'MONTH' ? i18n.t('Monthly') : i18n.t('Weekly')}
                    </button>
                ))}
            </div>

            <div className={styles.fields}>
                {fields.map(({ key, label }) => (
                    <label key={key} className={styles.field}>
                        <span>{label}</span>
                        <input
                            type="number"
                            min={1}
                            max={MAX_PARAMETER}
                            value={Number.isNaN(parameters[key]) ? '' : parameters[key]}
                            onChange={event => setParameters({ ...parameters, [key]: Math.min(MAX_PARAMETER, event.target.valueAsNumber) })}
                        />
                    </label>
                ))}
                <label className={styles.field}>
                    <span>{i18n.t('Periods of data')}</span>
                    <input
                        type="number"
                        min={1}
                        max={MAX_DATA_PERIODS}
                        value={Number.isNaN(dataPeriods) ? '' : dataPeriods}
                        onChange={event => setDataPeriods(Math.min(MAX_DATA_PERIODS, event.target.valueAsNumber))}
                    />
                </label>
            </div>

            {isValid && minimum !== undefined && (
                <svg className={styles.chart} viewBox={`0 0 ${WIDTH} ${height}`} role="img" aria-label={i18n.t('Splits of the backtest')}>
                    {hasEnoughHistory
                        ? splits.map((split, row) => {
                                const y = PAD + row * (rowHeight + rowGap);
                                return (
                                    <g key={row}>
                                        <rect className={styles.training} x={x(0)} y={y} width={x(trainingPeriods) - x(0)} height={rowHeight} />
                                        <rect className={styles.input} x={x(trainingPeriods)} y={y} width={x(split.point + 1) - x(trainingPeriods)} height={rowHeight} />
                                        <rect className={styles.forecast} x={x(split.first)} y={y} width={x(split.last + 1) - x(split.first)} height={rowHeight} />
                                    </g>
                                );
                            })
                        : (
                                <>
                                    <rect className={styles.training} x={x(0)} y={PAD} width={x(dataPeriods) - x(0)} height={rowHeight} />
                                    <rect className={styles.missing} x={x(0)} y={PAD + rowHeight + rowGap} width={x(minimum) - x(0)} height={rowHeight} />
                                </>
                            )}
                </svg>
            )}

            {hasEnoughHistory
                ? (
                        <ul className={styles.legend}>
                            <li>
                                <span className={cx(styles.swatch, styles.training)} />
                                {i18n.t('Data the model is trained on')}
                            </li>
                            <li>
                                <span className={cx(styles.swatch, styles.input)} />
                                {i18n.t('Later data it only reads as input')}
                            </li>
                            <li>
                                <span className={cx(styles.swatch, styles.forecast)} />
                                {i18n.t('Forecast, scored against what was reported')}
                            </li>
                        </ul>
                    )
                : (
                        <ul className={styles.legend}>
                            <li>
                                <span className={cx(styles.swatch, styles.training)} />
                                {i18n.t('Data you have')}
                            </li>
                            <li>
                                <span className={cx(styles.swatch, styles.missing)} />
                                {i18n.t('Periods needed')}
                            </li>
                        </ul>
                    )}

            <p className={cx(styles.result, { [styles.problem]: !hasEnoughHistory })} role="status">
                {!isValid
                    ? i18n.t('Enter whole numbers greater than zero.')
                    : hasEnoughHistory
                        ? i18n.t('Enough history. These settings need at least {{minimum}} periods. With one training run the model is trained on the first {{training}} periods, and all scored forecasts fall in the last {{tested}} periods.', {
                                minimum,
                                training: trainingPeriods,
                                tested: timeline.testedPeriods,
                            })
                        : i18n.t('Not enough history. These settings need at least {{minimum}} periods, and the data has {{count}}.', {
                                minimum,
                                count: dataPeriods,
                            })}
            </p>
        </div>
    );
};
