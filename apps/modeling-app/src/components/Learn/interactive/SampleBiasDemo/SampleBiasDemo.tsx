import { useId, useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import cx from 'classnames';
import {
    DEMO_FORECASTS,
    HONEST_SPREAD,
    NARROW_SPREAD,
    allOnOneSide,
    leanOf,
    meanRatio,
    scoreForecasts,
    type DemoForecast,
    type Lean,
} from './sampleBias';
import demo from '../demo.module.css';
import styles from './SampleBiasDemo.module.css';

type Props = {
    /** Made-up forecasts, one per month. Defaults to eight months with no lean. */
    forecasts?: DemoForecast[];
};

const WIDTH = 360;
const TOP = 8;
const PLOT_HEIGHT = 150;
/* Values are drawn relative to the reported value, from 0 to this many times it, so every month shares one scale. */
const MAX_RELATIVE = 2.4;

const toY = (value: number, reported: number) => {
    const relative = Math.min(Math.max(value / reported, 0), MAX_RELATIVE);
    return TOP + PLOT_HEIGHT * (1 - relative / MAX_RELATIVE);
};

const formatRatio = (value: number) => value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const leanText = (lean: Lean) => ({
    none: i18n.t('No clear lean on average. Across the months, about half the forecast is above what was reported.'),
    high: i18n.t('The forecasts are too high. Most of the forecast is above what was reported.'),
    low: i18n.t('The forecasts are too low. Most of the forecast is below what was reported.'),
})[lean];

/** Forecast samples against the reported value for made-up months, with a slider that shifts every forecast. */
export const SampleBiasDemo = ({ forecasts = DEMO_FORECASTS }: Props) => {
    const sliderId = useId();
    const [shift, setShift] = useState(0);
    const [tooSure, setTooSure] = useState(false);
    const scored = scoreForecasts(forecasts, shift / 100, tooSure ? NARROW_SPREAD : HONEST_SPREAD);
    const ratio = meanRatio(scored);
    const lean = leanOf(ratio);
    const hiddenWidthProblem = lean === 'none' && allOnOneSide(scored);
    const slot = WIDTH / Math.max(scored.length, 1);

    return (
        <div className={demo.demo}>
            <div className={demo.control}>
                <label htmlFor={sliderId}>{i18n.t('Shift every forecast')}</label>
                <input
                    id={sliderId}
                    type="range"
                    min={-40}
                    max={40}
                    step={10}
                    value={shift}
                    onChange={event => setShift(Number(event.target.value))}
                />
                <strong className={demo.value}>{i18n.t('{{value}}%', { value: shift > 0 ? `+${shift}` : shift })}</strong>
            </div>
            <label className={styles.checkbox}>
                <input type="checkbox" checked={tooSure} onChange={event => setTooSure(event.target.checked)} />
                {i18n.t('Make the forecast far too sure')}
            </label>

            <svg
                className={styles.chart}
                viewBox={`0 0 ${WIDTH} ${TOP + PLOT_HEIGHT + 26}`}
                role="img"
                aria-label={i18n.t('Forecast samples and the reported value for each month')}
            >
                {scored.map((forecast, index) => {
                    const left = index * slot;
                    const centre = left + slot / 2;
                    const reportedY = toY(forecast.reported, forecast.reported);
                    return (
                        <g key={index}>
                            {forecast.samples.map((sample, sampleIndex) => (
                                <circle
                                    key={sampleIndex}
                                    className={cx(styles.sample, { [styles.above]: sample > forecast.reported })}
                                    cx={centre + (sampleIndex % 2 === 0 ? -5 : 5)}
                                    cy={toY(sample, forecast.reported)}
                                    r={3}
                                />
                            ))}
                            <line className={styles.reported} x1={left + 6} x2={left + slot - 6} y1={reportedY} y2={reportedY} />
                            <text className={styles.ratio} x={centre} y={TOP + PLOT_HEIGHT + 20} textAnchor="middle">
                                {formatRatio(forecast.ratio)}
                            </text>
                        </g>
                    );
                })}
            </svg>
            <p className={styles.note}>
                {i18n.t('Each column is one month. Dots are forecast samples, filled when above the reported value, which is the black line. The number is the share of samples above it.')}
            </p>

            <div className={cx(styles.readout, { [styles.offTarget]: lean !== 'none' })} aria-live="polite">
                <span className={styles.readoutLabel}>{i18n.t('Ratio Above Truth')}</span>
                <strong>{formatRatio(ratio)}</strong>
                <span>{leanText(lean)}</span>
                {hiddenWidthProblem && (
                    <span className={styles.warning}>
                        {i18n.t('But look at each month. The forecast is either all above or all below what was reported, so the band is far too narrow. The ratio does not see the width.')}
                    </span>
                )}
            </div>
        </div>
    );
};
