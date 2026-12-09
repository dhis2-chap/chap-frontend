import { useMemo, useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import cx from 'classnames';
import { linePath, linearScale } from '../svgGeometry';
import { makeMonitoringExample, type Scenario, symmetricExtent } from './monitoringExample';
import styles from './MonitoringDemo.module.css';

const WIDTH = 400;
const HEIGHT = 220;
const PAD = { left: 44, right: 10, top: 10, bottom: 26 };

const formatPercent = (value: number) => value.toLocaleString(i18n.language || undefined, {
    style: 'percent',
    maximumFractionDigits: 0,
    signDisplay: 'exceptZero',
});

const scenarioLabels = (): Record<Scenario, string> => ({
    holds: i18n.t('Model holds up'),
    drifts: i18n.t('Model drifts'),
});

const scenarioExplanations = (): Record<Scenario, string> => ({
    holds: i18n.t('The prediction runs scatter around the evaluation average and the trend stays in the green. The model does in use about as well as the backtest said.'),
    drifts: i18n.t('The runs start where the backtest was, then slide down. The trend crosses zero, so the model now does worse than the baseline. Time to find out why and evaluate again.'),
});

/** A made-up version of the monitoring chart, with a model that holds up and one that drifts. */
export const MonitoringDemo = () => {
    const [scenario, setScenario] = useState<Scenario>('holds');
    const { splits, evaluationAverage, runs, trend } = useMemo(() => makeMonitoringExample(scenario), [scenario]);
    const labels = scenarioLabels();

    const total = splits.length + runs.length;
    const extent = symmetricExtent([...splits, ...runs].map(point => point.value));
    const x = linearScale([0, total - 1], [PAD.left + 8, WIDTH - PAD.right - 8]);
    const y = linearScale([-extent, extent], [HEIGHT - PAD.bottom, PAD.top]);
    const toXY = (point: { index: number; value: number }) => ({ x: x(point.index), y: y(point.value) });
    const lastSplit = splits[splits.length - 1];
    const lastRun = runs[runs.length - 1];
    const dividerX = (x(lastSplit.index) + x(runs[0].index)) / 2;

    return (
        <div className={styles.container}>
            <div className={styles.toggle} role="group" aria-label={i18n.t('Choose an example model')}>
                {(Object.keys(labels) as Scenario[]).map(key => (
                    <button
                        key={key}
                        type="button"
                        className={cx(styles.toggleButton, { [styles.active]: scenario === key })}
                        aria-pressed={scenario === key}
                        onClick={() => setScenario(key)}
                    >
                        {labels[key]}
                    </button>
                ))}
            </div>

            <svg
                className={styles.chart}
                viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                role="img"
                aria-label={i18n.t('Made-up monitoring chart comparing a model with a baseline over time')}
            >
                <rect className={styles.better} x={PAD.left} y={PAD.top} width={WIDTH - PAD.left - PAD.right} height={y(0) - PAD.top} />
                <rect className={styles.worse} x={PAD.left} y={y(0)} width={WIDTH - PAD.left - PAD.right} height={HEIGHT - PAD.bottom - y(0)} />
                <text className={styles.betterLabel} x={PAD.left + 6} y={PAD.top + 14}>{i18n.t('Better than the baseline')}</text>
                <text className={styles.worseLabel} x={PAD.left + 6} y={HEIGHT - PAD.bottom - 6}>{i18n.t('Worse than the baseline')}</text>
                {[-extent, 0, extent].map(tick => (
                    <text key={tick} className={styles.tick} x={PAD.left - 6} y={y(tick) + 4} textAnchor="end">
                        {formatPercent(tick)}
                    </text>
                ))}
                <line className={styles.zero} x1={PAD.left} x2={WIDTH - PAD.right} y1={y(0)} y2={y(0)} />
                <line className={styles.divider} x1={dividerX} x2={dividerX} y1={PAD.top} y2={HEIGHT - PAD.bottom} />

                <path className={styles.splitLine} d={linePath(splits.map(toXY))} />
                {splits.map(point => <circle key={point.index} className={styles.splitDot} cx={x(point.index)} cy={y(point.value)} r={4} />)}
                <path
                    className={styles.average}
                    d={linePath([
                        { x: x(lastSplit.index), y: y(evaluationAverage) },
                        { x: x(lastRun.index), y: y(evaluationAverage) },
                    ])}
                />
                <path className={styles.runLine} d={linePath(runs.map(toXY))} />
                {runs.map(point => (
                    <circle key={point.index} className={styles.runDot} cx={x(point.index)} cy={y(point.value)} r={4}>
                        <title>
                            {i18n.t('{{count}} forecasts scored', {
                                count: point.nObserved,
                                defaultValue: '{{count}} forecast scored',
                                defaultValue_plural: '{{count}} forecasts scored',
                            })}
                        </title>
                    </circle>
                ))}
                <path className={styles.trend} d={linePath(trend.map(toXY))} />

                <text className={styles.tick} x={(PAD.left + dividerX) / 2} y={HEIGHT - 8} textAnchor="middle">
                    {i18n.t('Backtest')}
                </text>
                <text className={styles.tick} x={(dividerX + WIDTH - PAD.right) / 2} y={HEIGHT - 8} textAnchor="middle">
                    {i18n.t('In use')}
                </text>
            </svg>

            <div className={styles.legend}>
                <span className={styles.legendItem}>
                    <span className={cx(styles.swatch, styles.swatchSplit)} />
                    {i18n.t('Evaluation splits')}
                </span>
                <span className={styles.legendItem}>
                    <span className={cx(styles.swatch, styles.swatchAverage)} />
                    {i18n.t('Evaluation average')}
                </span>
                <span className={styles.legendItem}>
                    <span className={cx(styles.swatch, styles.swatchRun)} />
                    {i18n.t('Prediction runs')}
                </span>
                <span className={styles.legendItem}>
                    <span className={cx(styles.swatch, styles.swatchTrend)} />
                    {i18n.t('Prediction trend')}
                </span>
            </div>
            <p className={styles.explanation} aria-live="polite">{scenarioExplanations()[scenario]}</p>
        </div>
    );
};
