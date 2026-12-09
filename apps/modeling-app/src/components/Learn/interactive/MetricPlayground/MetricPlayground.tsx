import { useId, useMemo, useState, type ReactNode } from 'react';
import i18n from '@dhis2/d2-i18n';
import cx from 'classnames';
import { rich } from '../../rich';
import { AXIS_MAX, NumberLine } from './NumberLine';
import {
    BAND_TARGET,
    bandOf,
    makeSamples,
    penaltyFactor,
    scoreMany,
    scoreOne,
    type Band,
    type PlaygroundMetric,
} from './playgroundScores';
import styles from './MetricPlayground.module.css';

/* The made-up forecast and, in the view of many periods, the made-up truth it is checked against. */
const CENTER = 120;
const TRUE_SPREAD = 0.25;
const PERIOD_COUNT = 20;
/* At this width the 80% band still ends inside the drawn axis, and it holds every made-up reported value. */
const MAX_SPREAD = 0.45;
const REPORTED = makeSamples(CENTER, TRUE_SPREAD, PERIOD_COUNT);

type Props = {
    /** The metric the readout explains. The others are listed below it. */
    metric: PlaygroundMetric;
    /** One forecast and one reported value, or the same forecast checked against many periods. Coverage defaults to many periods. */
    view?: 'single' | 'periods';
    /** The band coverage and the Winkler score use. Coverage defaults to the 80% band, Winkler to the 50% band, as Chap's default metrics do. */
    band?: Band;
    defaultObserved?: number;
    /** How spread out the forecast starts, 0 for a single value. The honest width in the view of many periods is 0.25. */
    defaultSpread?: number;
    /** The scores listed in the table under the readout. All four by default. */
    scores?: PlaygroundMetric[];
};

const ALL_SCORES: PlaygroundMetric[] = ['mae', 'crps', 'winkler', 'coverage'];

const casesText = (count: number) => i18n.t('{{count}} cases', {
    count,
    defaultValue: '{{count}} case',
    defaultValue_plural: '{{count}} cases',
});

const format = (value: number, digits = 0) =>
    Number.isFinite(value) ? value.toLocaleString(undefined, { maximumFractionDigits: digits }) : '–';

const bandName = (band: Band) => (band === '10_90' ? i18n.t('80% band') : i18n.t('50% band'));
const coverageName = (band: Band) => (band === '10_90' ? i18n.t('Coverage 10-90') : i18n.t('Coverage 25-75'));
const winklerName = (band: Band) => (band === '10_90' ? i18n.t('Winkler 10-90') : i18n.t('Winkler 25-75'));

const Slider = ({ label, value, min, max, step, display, onChange }: {
    label: string; value: number; min: number; max: number; step: number; display: string; onChange: (value: number) => void;
}) => {
    const id = useId();
    return (
        <div className={styles.slider}>
            <label htmlFor={id} className={styles.sliderLabel}>{label}</label>
            <input
                id={id}
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                aria-valuetext={display}
                onChange={event => onChange(Number(event.target.value))}
            />
            <span className={styles.sliderValue}>{display}</span>
        </div>
    );
};

/** Move the reported value and change how wide a made-up forecast is, and watch MAE, CRPS, coverage and the Winkler score respond. */
export const MetricPlayground = ({ metric, view, band, defaultObserved = 160, defaultSpread = TRUE_SPREAD, scores = ALL_SCORES }: Props) => {
    const shownView = view ?? (metric === 'coverage' ? 'periods' : 'single');
    const shownBand = band ?? (metric === 'winkler' ? '25_75' : '10_90');
    const [observed, setObserved] = useState(defaultObserved);
    const [spread, setSpread] = useState(defaultSpread);
    const samples = useMemo(() => makeSamples(CENTER, spread), [spread]);
    const scoredBand = bandOf(samples, shownBand);
    const one = scoreOne(samples, observed, shownBand);
    const many = scoreMany(samples, REPORTED, shownBand);
    const isSingle = shownView === 'single';

    const rows: { id: PlaygroundMetric; name: string; value: string }[] = [
        { id: 'mae', name: isSingle ? i18n.t('Miss of the median (MAE)') : i18n.t('MAE'), value: format(isSingle ? one.mae : many.mae) },
        { id: 'crps', name: i18n.t('CRPS'), value: format(isSingle ? one.crps : many.crps, 1) },
        { id: 'winkler', name: winklerName(shownBand), value: format(isSingle ? one.winkler : many.winkler) },
        {
            id: 'coverage',
            name: isSingle ? i18n.t('Inside the {{band}}', { band: bandName(shownBand) }) : coverageName(shownBand),
            value: isSingle ? (one.inside ? i18n.t('Yes') : i18n.t('No')) : format(many.coverage, 2),
        },
    ];
    const main = rows.find(row => row.id === metric) ?? rows[0];
    const listed = rows.filter(row => row.id === metric || scores.includes(row.id));

    const explanation = (): ReactNode => {
        if (!isSingle) {
            switch (metric) {
                case 'coverage':
                    return i18n.t('{{inside}} of {{count}} reported values are inside the {{band}}. The target is {{target}}. Make the forecast narrower and coverage drops. Make it very wide and coverage reaches 1, while the Winkler score and CRPS get worse.', {
                        inside: many.insideCount,
                        count: PERIOD_COUNT,
                        band: bandName(shownBand),
                        target: BAND_TARGET[shownBand],
                    });
                case 'winkler':
                    return i18n.t('The average over {{count}} periods. Too narrow and the penalties pile up. Too wide and the width itself costs. The lowest score comes near the width that holds about {{share}} of the reported values.', {
                        count: PERIOD_COUNT,
                        share: BAND_TARGET[shownBand].toLocaleString(undefined, { style: 'percent' }),
                    });
                default:
                    return i18n.t('The average over {{count}} periods, in cases. Lower is better.', { count: PERIOD_COUNT });
            }
        }
        switch (metric) {
            case 'mae':
                return i18n.t('The median forecast is {{median}} and {{observed}} was reported, so the miss is {{miss}} cases. The width of the forecast plays no part.', {
                    median: format(one.median),
                    observed: format(observed),
                    miss: format(one.mae),
                });
            case 'crps':
                return i18n.t('Lowest when the reported value lands where the forecast put most of its values, and the forecast is narrow. Slide the width to zero and CRPS becomes the miss of the median, {{miss}} cases.', {
                    miss: format(one.mae),
                });
            case 'winkler':
                return one.inside
                    ? i18n.t('The reported value is inside the {{band}}, so the score is just the width of the band, {{width}} cases.', {
                            band: bandName(shownBand),
                            width: format(scoredBand.high - scoredBand.low),
                        })
                    : i18n.t('The reported value is outside the {{band}}. The score is the width of the band, {{width}}, plus {{factor}} times the distance outside it.', {
                            band: bandName(shownBand),
                            width: format(scoredBand.high - scoredBand.low),
                            factor: penaltyFactor(shownBand),
                        });
            default:
                return one.inside
                    ? i18n.t('Inside the band. One period counts as 1. Coverage is the share of all periods that land inside.')
                    : i18n.t('Outside the band. One period counts as 0. Coverage is the share of all periods that land inside.');
        }
    };

    return (
        <div className={styles.playground}>
            <NumberLine
                samples={samples}
                metric={metric}
                band={shownBand}
                observed={isSingle ? observed : undefined}
                reported={isSingle ? undefined : REPORTED}
            />
            <p className={styles.legend}>
                {rich(
                    isSingle
                        ? i18n.t('<bars>Forecast values</bars> <outer>80% band</outer> <inner>50% band</inner> <median>Median</median> <dot>Reported</dot>')
                        : i18n.t('<bars>Forecast values</bars> <outer>80% band</outer> <inner>50% band</inner> <median>Median</median> <dot>Reported, inside the {{band}}</dot> <miss>Reported, outside</miss>', { band: bandName(shownBand) }),
                    {
                        bars: children => (
                            <span className={styles.key}>
                                <span className={cx(styles.swatch, styles.swatchBars)} />
                                {children}
                            </span>
                        ),
                        outer: children => (
                            <span className={styles.key}>
                                <span className={cx(styles.swatch, styles.swatchOuter)} />
                                {children}
                            </span>
                        ),
                        inner: children => (
                            <span className={styles.key}>
                                <span className={cx(styles.swatch, styles.swatchInner)} />
                                {children}
                            </span>
                        ),
                        median: children => (
                            <span className={styles.key}>
                                <span className={cx(styles.swatch, styles.swatchMedian)} />
                                {children}
                            </span>
                        ),
                        dot: children => (
                            <span className={styles.key}>
                                <span className={cx(styles.swatch, styles.swatchDot)} />
                                {children}
                            </span>
                        ),
                        miss: children => (
                            <span className={styles.key}>
                                <span className={cx(styles.swatch, styles.swatchMiss)} />
                                {children}
                            </span>
                        ),
                    },
                )}
            </p>
            <div className={styles.controls}>
                {isSingle && (
                    <Slider
                        label={i18n.t('Reported value')}
                        value={observed}
                        min={0}
                        max={AXIS_MAX}
                        step={1}
                        display={casesText(observed)}
                        onChange={setObserved}
                    />
                )}
                <Slider
                    label={i18n.t('Width of the forecast')}
                    value={spread}
                    min={0}
                    max={MAX_SPREAD}
                    step={0.01}
                    display={spread === 0
                        ? i18n.t('One value')
                        : i18n.t('{{band}} {{low}} to {{high}}', { band: bandName(shownBand), low: format(scoredBand.low), high: format(scoredBand.high) })}
                    onChange={setSpread}
                />
            </div>
            <div className={styles.readout}>
                <div className={styles.main}>
                    <span className={styles.mainHeadline} aria-live="polite">
                        <span className={styles.mainValue}>{main.value}</span>
                        <span className={styles.mainLabel}>{isSingle ? main.name : i18n.t('{{metric}}, {{count}} periods', { metric: main.name, count: PERIOD_COUNT })}</span>
                    </span>
                    <p className={styles.explanation}>{explanation()}</p>
                </div>
                <table className={styles.others}>
                    <caption>{isSingle ? i18n.t('Every score of this forecast') : i18n.t('Every score, averaged over {{count}} periods', { count: PERIOD_COUNT })}</caption>
                    <tbody>
                        {listed.map(row => (
                            <tr key={row.id} className={cx({ [styles.current]: row.id === metric })}>
                                <th scope="row">{row.name}</th>
                                <td>{row.value}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
