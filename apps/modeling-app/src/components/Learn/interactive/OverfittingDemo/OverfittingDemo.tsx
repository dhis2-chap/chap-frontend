import { useId, useMemo, useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import {
    MAX_COMPLEXITY,
    RAINFALL_MAX,
    fitCurve,
    fitVerdict,
    makeDemoData,
    missesByComplexity,
    type FitVerdict,
} from './overfitting';
import styles from './OverfittingDemo.module.css';

// Overfitting in one picture: a curve of chosen complexity is fitted to twelve made-up training months, and then
// scored on new months it has not seen. All numbers are made up.

type Props = {
    /** The complexity to start at, 1 to 10. Starts at a straight line, which is plainly too simple. */
    initialComplexity?: number;
    /** Whether the new months are shown from the start. */
    initialShowUnseen?: boolean;
};

const WIDTH = 400;
const HEIGHT = 230;
const PLOT = { left: 34, right: 8, top: 10, bottom: 34 };
const CASES_MAX = 80;
// The miss bars are drawn on a fixed scale up to this many cases, so the small misses near the best fit stay visible.
// A larger miss, such as the most complex curve on new months, fills the whole track; its number still shows the size.
const BAR_SCALE_MAX_CASES = 40;

const x = (rainfall: number) => PLOT.left + (rainfall / RAINFALL_MAX) * (WIDTH - PLOT.left - PLOT.right);
const y = (cases: number) => HEIGHT - PLOT.bottom - (cases / CASES_MAX) * (HEIGHT - PLOT.top - PLOT.bottom);

const verdictText = (verdict: FitVerdict) => {
    if (verdict === 'too-simple') return i18n.t('Too simple. The curve misses the shape, in the training months and in the new ones.');
    if (verdict === 'too-complex') return i18n.t('Too complex. The curve bends to every training month, noise included, and misses the new months.');
    return i18n.t('About right. The curve follows the shape and ignores the noise, so it does well on new months too.');
};

export const OverfittingDemo = ({ initialComplexity = 1, initialShowUnseen = false }: Props) => {
    const sliderId = useId();
    const clipId = `overfitting-clip-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
    const [complexity, setComplexity] = useState(initialComplexity);
    const [showUnseen, setShowUnseen] = useState(initialShowUnseen);
    const data = useMemo(() => makeDemoData(), []);
    const results = useMemo(() => missesByComplexity(data), [data]);
    const current = results[complexity - 1];

    const path = useMemo(() => {
        const curve = fitCurve(data.training, complexity);
        return Array.from({ length: 151 }, (_, index) => {
            const rainfall = (index / 150) * RAINFALL_MAX;
            const cases = Math.max(-40, Math.min(CASES_MAX + 40, curve(rainfall)));
            return `${index === 0 ? 'M' : 'L'}${x(rainfall).toFixed(1)},${y(cases).toFixed(1)}`;
        }).join(' ');
    }, [data, complexity]);

    const barWidth = (miss: number) => `${Math.max(1, Math.min(100, (miss / BAR_SCALE_MAX_CASES) * 100))}%`;

    return (
        <div className={styles.demo}>
            <svg
                className={styles.chart}
                viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                role="img"
                aria-label={i18n.t('Monthly cases against rainfall, with the fitted curve')}
            >
                <defs>
                    <clipPath id={clipId}>
                        <rect x={PLOT.left} y={PLOT.top} width={WIDTH - PLOT.left - PLOT.right} height={HEIGHT - PLOT.top - PLOT.bottom} />
                    </clipPath>
                </defs>
                {[0, 20, 40, 60, 80].map(cases => (
                    <g key={cases}>
                        <line className={styles.gridLine} x1={PLOT.left} x2={WIDTH - PLOT.right} y1={y(cases)} y2={y(cases)} />
                        <text className={styles.tick} x={PLOT.left - 4} y={y(cases) + 3} textAnchor="end">{cases}</text>
                    </g>
                ))}
                {[0, 100, 200, 300].map(rainfall => (
                    <text key={rainfall} className={styles.tick} x={x(rainfall)} y={HEIGHT - PLOT.bottom + 13} textAnchor="middle">{rainfall}</text>
                ))}
                <text className={styles.axisLabel} x={(PLOT.left + WIDTH - PLOT.right) / 2} y={HEIGHT - 4} textAnchor="middle">
                    {i18n.t('Rainfall in the month (mm)')}
                </text>
                <text className={styles.axisLabel} x={PLOT.left + 4} y={PLOT.top + 10}>{i18n.t('Cases')}</text>
                <path className={styles.curve} d={path} clipPath={`url(#${clipId})`} />
                {data.training.map((point, index) => (
                    <circle key={`t${index}`} className={styles.training} cx={x(point.rainfall)} cy={y(point.cases)} r={4} />
                ))}
                {showUnseen && data.unseen.map((point, index) => (
                    <circle key={`u${index}`} className={styles.unseen} cx={x(point.rainfall)} cy={y(point.cases)} r={4} />
                ))}
            </svg>
            <div className={styles.legend}>
                <span>
                    <i className={styles.trainingKey} />
                    {i18n.t('Training months')}
                </span>
                {showUnseen && (
                    <span>
                        <i className={styles.unseenKey} />
                        {i18n.t('New months')}
                    </span>
                )}
                <span>
                    <i className={styles.curveKey} />
                    {i18n.t('What the model learned')}
                </span>
            </div>
            <div className={styles.slider}>
                <label htmlFor={sliderId}>{i18n.t('Model complexity')}</label>
                <input
                    id={sliderId}
                    type="range"
                    min={1}
                    max={MAX_COMPLEXITY}
                    step={1}
                    value={complexity}
                    onChange={event => setComplexity(Number(event.target.value))}
                />
                <output htmlFor={sliderId}>{complexity}</output>
            </div>
            <label className={styles.toggle}>
                <input type="checkbox" checked={showUnseen} onChange={event => setShowUnseen(event.target.checked)} />
                {i18n.t('Show new months the model has not seen')}
            </label>
            <div className={styles.misses}>
                <span>{i18n.t('Average miss, training months')}</span>
                <span className={styles.track}>
                    <span className={styles.trainingBar} style={{ width: barWidth(current.trainingMiss) }} />
                </span>
                <strong>{i18n.t('{{count}} cases', { count: Math.round(current.trainingMiss) })}</strong>
                <span>{i18n.t('Average miss, new months')}</span>
                <span className={styles.track}>
                    {showUnseen && <span className={styles.unseenBar} style={{ width: barWidth(current.unseenMiss) }} />}
                </span>
                {showUnseen
                    ? <strong>{i18n.t('{{count}} cases', { count: Math.round(current.unseenMiss) })}</strong>
                    : (
                            <strong>
                                <span aria-hidden="true">{'?'}</span>
                                <span className={styles.visuallyHidden}>{i18n.t('Hidden until you show the new months')}</span>
                            </strong>
                        )}
            </div>
            <p className={styles.verdict} aria-live="polite">
                {showUnseen ? verdictText(fitVerdict(results, complexity)) : null}
            </p>
        </div>
    );
};
