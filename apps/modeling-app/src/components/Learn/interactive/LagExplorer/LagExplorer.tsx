import { useMemo, useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import cx from 'classnames';
import { lagCorrelations, makeLagSeries, shiftLater } from './lag';
import styles from './LagExplorer.module.css';

type Props = {
    /** How many months after the rain the made-up cases rise. */
    trueLag?: number;
    /** The largest lag the reader can try. */
    maxLag?: number;
    months?: number;
};

const WIDTH = 400;
const HEIGHT = 160;
const TOP = 8;
const BOTTOM = 18;

/** Move made-up rainfall later, month by month, and see when it lines up with the cases. */
export const LagExplorer = ({ trueLag = 2, maxLag = 4, months = 36 }: Props) => {
    const [lag, setLag] = useState(0);
    const series = useMemo(() => makeLagSeries(months, trueLag), [months, trueLag]);
    const correlations = useMemo(() => lagCorrelations(series, maxLag), [series, maxLag]);
    const shifted = shiftLater(series.rainfall, lag);

    const maxRain = Math.max(...series.rainfall, 1);
    const maxCases = Math.max(...series.cases, 1);
    const step = WIDTH / months;
    const plotHeight = HEIGHT - TOP - BOTTOM;
    const y = (value: number, max: number) => TOP + plotHeight * (1 - value / max);
    const casesPath = series.cases
        .map((value, index) => `${index ? 'L' : 'M'}${(index + 0.5) * step},${y(value, maxCases)}`)
        .join(' ');
    const formatScore = new Intl.NumberFormat(i18n.language || 'en', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format;
    const score = formatScore(correlations[lag] ?? 0);

    return (
        <div className={styles.explorer}>
            <svg
                className={styles.chart}
                viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                role="img"
                aria-label={lag === 0
                    ? i18n.t('Made-up monthly rainfall and cases, rainfall not moved')
                    : i18n.t('Made-up monthly rainfall and cases, rainfall moved {{count}} months later', {
                            count: lag,
                            defaultValue: 'Made-up monthly rainfall and cases, rainfall moved {{count}} month later',
                            defaultValue_plural: 'Made-up monthly rainfall and cases, rainfall moved {{count}} months later',
                        })}
            >
                {shifted.map((value, index) => value !== null && (
                    <rect
                        key={index}
                        className={styles.rain}
                        x={index * step + 1}
                        y={y(value, maxRain)}
                        width={Math.max(step - 2, 1)}
                        height={TOP + plotHeight - y(value, maxRain)}
                    />
                ))}
                <path className={styles.cases} d={casesPath} />
                <line className={styles.axis} x1={0} x2={WIDTH} y1={TOP + plotHeight} y2={TOP + plotHeight} />
                {Array.from({ length: Math.ceil(months / 12) }, (_, year) => (
                    <text key={year} className={styles.tick} x={year * 12 * step + 2} y={HEIGHT - 4}>
                        {i18n.t('Year {{year}}', { year: year + 1 })}
                    </text>
                ))}
            </svg>

            <ul className={styles.legend}>
                <li>
                    <span className={cx(styles.swatch, styles.rainSwatch)} />
                    {i18n.t('Rainfall, moved later by the lag')}
                </li>
                <li>
                    <span className={cx(styles.swatch, styles.casesSwatch)} />
                    {i18n.t('Cases')}
                </li>
            </ul>

            <div className={styles.lags} role="group" aria-label={i18n.t('Lag in months')}>
                <span className={styles.lagsLabel}>{i18n.t('Lag in months')}</span>
                <div className={styles.lagButtons}>
                    {correlations.map((value, index) => (
                        <button
                            key={index}
                            type="button"
                            aria-pressed={lag === index}
                            aria-label={index === 0
                                ? i18n.t('Same month, match {{score}}', { score: formatScore(value) })
                                : i18n.t('{{count}} months earlier, match {{score}}', {
                                        count: index,
                                        score: formatScore(value),
                                        defaultValue: '{{count}} month earlier, match {{score}}',
                                        defaultValue_plural: '{{count}} months earlier, match {{score}}',
                                    })}
                            className={cx(styles.lagButton, { [styles.selected]: lag === index })}
                            onClick={() => setLag(index)}
                        >
                            <span className={styles.bar} aria-hidden="true" style={{ height: `${Math.max(0, value) * 28}px` }} />
                            <span>{index}</span>
                        </button>
                    ))}
                </div>
            </div>

            <p className={styles.result} role="status">
                {lag === 0
                    ? i18n.t('With rainfall from the same month, the match with cases is {{score}}. A match of 1 means the two rise and fall exactly together, 0 means they do not rise and fall together. The bars above each lag show its match.', { score })
                    : i18n.t('With rainfall from {{count}} months earlier, the match with cases is {{score}}. A match of 1 means the two rise and fall exactly together, 0 means they do not rise and fall together. The bars above each lag show its match.', {
                            count: lag,
                            score,
                            defaultValue: 'With rainfall from {{count}} month earlier, the match with cases is {{score}}. A match of 1 means the two rise and fall exactly together, 0 means they do not rise and fall together. The bars above each lag show its match.',
                            defaultValue_plural: 'With rainfall from {{count}} months earlier, the match with cases is {{score}}. A match of 1 means the two rise and fall exactly together, 0 means they do not rise and fall together. The bars above each lag show its match.',
                        })}
            </p>
        </div>
    );
};
