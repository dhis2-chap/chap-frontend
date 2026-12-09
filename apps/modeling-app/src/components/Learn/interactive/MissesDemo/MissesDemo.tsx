import { useId, useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import cx from 'classnames';
import { allSameSize, meanAbsoluteError, rootMeanSquareError } from './misses';
import styles from './MissesDemo.module.css';

type Props = {
    /** The misses that stay fixed, in cases. Made up. */
    misses?: number[];
    /** Where the adjustable miss starts. */
    defaultBigMiss?: number;
    /** The largest value the adjustable miss can take. */
    max?: number;
};

const format = (value: number, digits = 1) => (Number.isFinite(value) ? value.toLocaleString(undefined, { maximumFractionDigits: digits }) : '–');

const casesText = (count: number) => i18n.t('{{count}} cases', {
    count,
    defaultValue: '{{count}} case',
    defaultValue_plural: '{{count}} cases',
});

/** A few misses of the median forecast, one of them yours to change, with MAE and RMSE updating live. */
export const MissesDemo = ({ misses = [10, 10, 10, 10, 10], defaultBigMiss = 50, max = 150 }: Props) => {
    const id = useId();
    const [bigMiss, setBigMiss] = useState(defaultBigMiss);
    const all = [...misses, bigMiss];
    const mae = meanAbsoluteError(all);
    const rmse = rootMeanSquareError(all);
    const top = Math.max(max, ...all);

    return (
        <div className={styles.demo}>
            <div className={styles.chart} role="img" aria-label={i18n.t('The size of each miss, in cases, with MAE and RMSE marked')}>
                <span className={cx(styles.marker, styles.maeMarker)} style={{ bottom: `${(mae / top) * 100}%` }}>
                    <span className={styles.markerLabel}>{i18n.t('MAE {{value}}', { value: format(mae) })}</span>
                </span>
                <span className={cx(styles.marker, styles.rmseMarker)} style={{ bottom: `${(rmse / top) * 100}%` }}>
                    <span className={styles.markerLabel}>{i18n.t('RMSE {{value}}', { value: format(rmse) })}</span>
                </span>
                {all.map((miss, index) => (
                    <div key={index} className={styles.column}>
                        <span
                            className={cx(styles.bar, { [styles.bigBar]: index === all.length - 1 })}
                            style={{ height: `${(miss / top) * 100}%` }}
                        />
                    </div>
                ))}
            </div>
            <div className={styles.labels} aria-hidden="true">
                {all.map((miss, index) => <span key={index} className={styles.label}>{format(miss)}</span>)}
            </div>
            <div className={styles.slider}>
                <label htmlFor={id} className={styles.sliderLabel}>{i18n.t('The miss you can change')}</label>
                <input
                    id={id}
                    type="range"
                    min={0}
                    max={max}
                    step={1}
                    value={bigMiss}
                    aria-valuetext={casesText(bigMiss)}
                    onChange={event => setBigMiss(Number(event.target.value))}
                />
                <span className={styles.sliderValue}>{casesText(bigMiss)}</span>
            </div>
            <div className={styles.readout}>
                <div className={styles.score}>
                    <span className={styles.scoreValue}>{format(mae)}</span>
                    <span className={styles.scoreLabel}>{i18n.t('MAE, the plain average')}</span>
                </div>
                <div className={styles.score}>
                    <span className={styles.scoreValue}>{format(rmse)}</span>
                    <span className={styles.scoreLabel}>{i18n.t('RMSE, square, average, then square root')}</span>
                </div>
                <p className={styles.note} aria-live="polite">
                    {allSameSize(all)
                        ? i18n.t('Every miss is the same size, so RMSE equals MAE.')
                        : i18n.t('RMSE is {{gap}} cases above MAE. The further this miss is from the others, the bigger the gap.', { gap: format(rmse - mae, 2) })}
                </p>
            </div>
        </div>
    );
};
