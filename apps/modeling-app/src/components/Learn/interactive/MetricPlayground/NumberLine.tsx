import i18n from '@dhis2/d2-i18n';
import { bandOf, median, penaltyFactor, type Band, type PlaygroundMetric } from './playgroundScores';
import styles from './MetricPlayground.module.css';

/* Drawn in a 400-wide box that scales with its container, so it fits the side panel. */
const WIDTH = 400;
const HEIGHT = 134;
const PAD = 16;
export const AXIS_MAX = 350;
const BIN_SIZE = 10;
const TICKS = [0, 50, 100, 150, 200, 250, 300, 350];

const xOf = (cases: number) => PAD + (Math.min(Math.max(cases, 0), AXIS_MAX) / AXIS_MAX) * (WIDTH - 2 * PAD);
const round = (value: number) => Math.round(value).toLocaleString();

type Props = {
    samples: number[];
    metric: PlaygroundMetric;
    band: Band;
    /** One reported value, for the single forecast view. */
    observed?: number;
    /** Many reported values, for the view of many periods. */
    reported?: number[];
};

/** The forecast's values as a histogram, its 80% and 50% bands and median, and the reported value or values. */
export const NumberLine = ({ samples, metric, band, observed, reported }: Props) => {
    const bins = Array.from({ length: AXIS_MAX / BIN_SIZE }, () => 0);
    samples.forEach((value) => {
        const bin = Math.floor(value / BIN_SIZE);
        if (bin >= 0 && bin < bins.length) bins[bin] += 1;
    });
    const tallest = Math.max(...bins, 1);
    const outer = bandOf(samples, '10_90');
    const inner = bandOf(samples, '25_75');
    const scored = bandOf(samples, band);
    const middle = median(samples);
    const showMiss = observed !== undefined && (metric === 'mae' || metric === 'crps') && Math.round(Math.abs(observed - middle)) > 0;
    const outside = observed !== undefined && (observed < scored.low || observed > scored.high);
    const edge = observed !== undefined && observed > scored.high ? scored.high : scored.low;
    const labelX = (a: number, b: number) => Math.min(Math.max((xOf(a) + xOf(b)) / 2, PAD + 60), WIDTH - PAD - 60);

    return (
        <svg
            className={styles.numberLine}
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            role="img"
            aria-label={i18n.t('A made-up forecast on a line of case counts, with the reported value')}
        >
            {bins.map((count, index) => count > 0 && (
                <rect
                    key={index}
                    className={styles.bin}
                    x={xOf(index * BIN_SIZE) + 0.5}
                    y={48 - (count / tallest) * 42}
                    width={xOf(BIN_SIZE) - xOf(0) - 1}
                    height={(count / tallest) * 42}
                />
            ))}
            <rect
                className={metric === 'coverage' && band === '10_90' && observed !== undefined ? (outside ? styles.bandMiss : styles.bandHit) : styles.bandOuter}
                x={xOf(outer.low)}
                y={56}
                width={Math.max(xOf(outer.high) - xOf(outer.low), 1)}
                height={24}
            />
            <rect
                className={metric === 'coverage' && band === '25_75' && observed !== undefined ? (outside ? styles.bandMiss : styles.bandHit) : styles.bandInner}
                x={xOf(inner.low)}
                y={56}
                width={Math.max(xOf(inner.high) - xOf(inner.low), 1)}
                height={24}
            />
            <line className={styles.median} x1={xOf(middle)} x2={xOf(middle)} y1={52} y2={84} />
            {showMiss && (
                <>
                    <line className={styles.missLine} x1={xOf(middle)} x2={xOf(observed)} y1={92} y2={92} />
                    <text className={styles.lineLabel} x={labelX(middle, observed)} y={104} textAnchor="middle">
                        {i18n.t('{{count}} cases off', {
                            count: Math.round(Math.abs(observed - middle)),
                            defaultValue: '{{count}} case off',
                            defaultValue_plural: '{{count}} cases off',
                        })}
                    </text>
                </>
            )}
            {metric === 'winkler' && observed !== undefined && outside && (
                <>
                    <line className={styles.penaltyLine} x1={xOf(edge)} x2={xOf(observed)} y1={92} y2={92} />
                    <text className={styles.lineLabel} x={labelX(edge, observed)} y={104} textAnchor="middle">
                        {i18n.t('{{distance}} outside × {{factor}}', { distance: round(Math.abs(observed - edge)), factor: penaltyFactor(band) })}
                    </text>
                </>
            )}
            {observed !== undefined && <circle className={styles.observed} cx={xOf(observed)} cy={68} r={6} />}
            {reported?.map((value, index) => {
                const inside = scored.low <= value && value <= scored.high;
                return (
                    <circle
                        key={index}
                        className={inside ? styles.reportedInside : styles.reportedOutside}
                        cx={xOf(value)}
                        cy={90 + (index % 3) * 7}
                        r={3.5}
                    />
                );
            })}
            <line className={styles.axis} x1={PAD} x2={WIDTH - PAD} y1={114} y2={114} />
            {TICKS.map(tick => (
                <text key={tick} className={styles.tick} x={xOf(tick)} y={128} textAnchor="middle">{tick}</text>
            ))}
        </svg>
    );
};
