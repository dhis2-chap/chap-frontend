import { useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import cx from 'classnames';
import { addMonths } from 'date-fns';
import { type CellKind, rangeOf, windowCells } from './trainingWindowCells';
import styles from './TrainingWindow.module.css';

// A made-up monthly setup. Index 0 is the training start period.
const START = new Date(Date.UTC(2023, 0, 1));
const TOTAL = 34;
const LAST_COMPLETED = 30;
const HORIZON = 3;

const formatMonth = (index: number) => new Intl.DateTimeFormat(i18n.language || undefined, {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
}).format(addMonths(START, index));

const kindLabels = (): Record<CellKind, string> => ({
    training: i18n.t('Training period'),
    prediction: i18n.t('Prediction periods'),
    unused: i18n.t('Not used in this run'),
    notCompleted: i18n.t('Not completed yet'),
});

/** One prediction run on a monthly strip: the reader moves the last training period and sees which months are forecast. */
export const TrainingWindow = () => {
    const [lastTraining, setLastTraining] = useState(LAST_COMPLETED);
    const cells = windowCells({ total: TOTAL, lastTraining, horizon: HORIZON, lastCompleted: LAST_COMPLETED });
    const labels = kindLabels();
    const prediction = rangeOf(cells, 'prediction');

    return (
        <div className={styles.container}>
            <div className={styles.strip} role="img" aria-label={i18n.t('Months used for training and forecast in one prediction run')}>
                {cells.map((kind, index) => (
                    <span
                        key={index}
                        className={cx(styles.cell, styles[kind])}
                        title={`${formatMonth(index)} · ${labels[kind]}`}
                    />
                ))}
            </div>
            <div className={styles.axis}>
                <span>{formatMonth(0)}</span>
                <span>{formatMonth(TOTAL - 1)}</span>
            </div>

            <label className={styles.sliderLabel}>
                {i18n.t('Last training period')}
                <input
                    type="range"
                    className={styles.slider}
                    min={0}
                    max={LAST_COMPLETED}
                    value={lastTraining}
                    aria-valuetext={formatMonth(lastTraining)}
                    onChange={event => setLastTraining(Number(event.target.value))}
                />
            </label>

            <dl className={styles.summary}>
                <div className={styles.row}>
                    <dt>{i18n.t('Training start period')}</dt>
                    <dd>{formatMonth(0)}</dd>
                </div>
                <div className={styles.row}>
                    <dt>{i18n.t('Last training period')}</dt>
                    <dd>{formatMonth(lastTraining)}</dd>
                </div>
                <div className={styles.row}>
                    <dt>{i18n.t('Prediction periods')}</dt>
                    <dd>{prediction ? `${formatMonth(prediction.first)} – ${formatMonth(prediction.last)}` : '-'}</dd>
                </div>
            </dl>

            <div className={styles.legend}>
                {(Object.keys(labels) as CellKind[]).map(kind => (
                    <span key={kind} className={styles.legendItem}>
                        <span className={cx(styles.swatch, styles[kind])} />
                        {labels[kind]}
                    </span>
                ))}
            </div>
            <p className={styles.note}>
                {lastTraining === LAST_COMPLETED
                    ? i18n.t('The run trains on every completed month and forecasts the next {{count}} months.', {
                            count: HORIZON,
                            defaultValue: 'The run trains on every completed month and forecasts the next month.',
                            defaultValue_plural: 'The run trains on every completed month and forecasts the next {{count}} months.',
                        })
                    : i18n.t('With an earlier last training period, some or all of the forecast months are already over, and the newest data is left out.')}
            </p>
        </div>
    );
};
