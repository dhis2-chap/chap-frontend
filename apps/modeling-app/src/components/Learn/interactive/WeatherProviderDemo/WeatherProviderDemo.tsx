import { useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import cx from 'classnames';
import { ToggleGroup } from '../../blocks/ToggleGroup';
import { linePath, linearScale, niceMax } from '../svgGeometry';
import {
    EXAMPLE_FUTURE,
    EXAMPLE_HISTORY,
    WEATHER_PROVIDER_IDS,
    monthOfYear,
    provideWeather,
    type WeatherProviderId,
} from './weatherProviders';
import styles from './WeatherProviderDemo.module.css';

// Small, so the labels stay readable when the chart shrinks to the side panel.
const WIDTH = 340;
const HEIGHT = 190;
const LEFT = 34;
const RIGHT = 8;
const TOP = 22;
const BOTTOM = 22;
// How many months before the now-point to draw.
const SHOWN_HISTORY = 24;

type Props = {
    /** Rainfall in mm, one value a month up to and including the now-point, starting in January. */
    history?: number[];
    /** What really fell in the months after the now-point. Its length is the number of forecast months. */
    future?: number[];
    initialProvider?: WeatherProviderId;
};

const providerName = (id: WeatherProviderId) => ({
    climatology: i18n.t('Seasonal climatology'),
    damped: i18n.t('Damped persistence'),
    observed: i18n.t('Observed weather'),
})[id];

const providerRule = (id: WeatherProviderId) => ({
    climatology: i18n.t('The average of the same month in the earlier years. A wet spell at the now-point makes no difference.'),
    damped: i18n.t('The average of the same month, plus how far the last month was from its average. Here that difference halves each month ahead. chap-core works out how fast it fades from each place\'s own data.'),
    observed: i18n.t('The rainfall that really fell. The model could never have it when forecasting for real.'),
})[id];

const monthName = (index: number) => {
    try {
        // DHIS2 locales such as pt_BR use underscores, which Intl does not accept.
        const locale = (i18n.language || 'en').replace(/_/g, '-');
        return new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2001, monthOfYear(index), 1)));
    } catch {
        return String(monthOfYear(index) + 1);
    }
};

const millimetres = (value: number) => i18n.t('{{value}} mm', { value: Math.round(value) });

/**
 * Made-up monthly rainfall up to a now-point, and what three of Chap Core's future-weather providers hand the model
 * for the months after it. Only Observed weather matches what really fell, because it looks ahead.
 */
export const WeatherProviderDemo = ({ history = EXAMPLE_HISTORY, future = EXAMPLE_FUTURE, initialProvider = 'climatology' }: Props) => {
    const [provider, setProvider] = useState<WeatherProviderId>(initialProvider);
    const given = provideWeather(provider, history, future);
    const looksAhead = provider === 'observed';

    const start = Math.max(0, history.length - SHOWN_HISTORY);
    const end = history.length + future.length - 1;
    const x = linearScale([start, end], [LEFT, WIDTH - RIGHT]);
    const yMax = niceMax([...history.slice(start), ...future, ...given]);
    const y = linearScale([0, yMax], [HEIGHT - BOTTOM, TOP]);
    const ticks = [0, 0.5, 1].map(share => Math.round(share * yMax));
    const now = history.length - 1;
    const nowX = (x(now) + x(now + 1)) / 2;
    const yearStarts = Array.from({ length: end - start + 1 }, (_, offset) => start + offset)
        .filter(index => index > start && monthOfYear(index) === 0);

    const before = history.slice(start).map((value, offset) => ({ x: x(start + offset), y: y(value) }));
    // Both lines after the now-point start at the now-point's own value, so they join the history.
    const joined = (values: number[]) => [
        { x: x(now), y: y(history[now] ?? 0) },
        ...values.map((value, step) => ({ x: x(now + 1 + step), y: y(value) })),
    ];

    return (
        <div className={styles.demo}>
            <ToggleGroup
                label={i18n.t('Future-weather provider')}
                options={WEATHER_PROVIDER_IDS.map(id => ({ id, label: providerName(id) }))}
                value={provider}
                onChange={id => setProvider(id as WeatherProviderId)}
            />

            <svg
                className={styles.chart}
                viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                role="img"
                aria-label={i18n.t('Made-up monthly rainfall up to the now-point, what really fell after it, and what {{provider}} gives the model', {
                    provider: providerName(provider),
                    interpolation: { escapeValue: false },
                })}
            >
                <text className={styles.axisLabel} x={4} y={12}>{i18n.t('Rainfall (mm)')}</text>
                {ticks.map(tick => (
                    <g key={tick}>
                        <line className={styles.grid} x1={LEFT} x2={WIDTH - RIGHT} y1={y(tick)} y2={y(tick)} />
                        <text className={styles.axisLabel} x={LEFT - 4} y={y(tick) + 4} textAnchor="end">{tick}</text>
                    </g>
                ))}
                {yearStarts.map(index => (
                    <g key={index}>
                        <line className={styles.yearLine} x1={x(index)} x2={x(index)} y1={TOP} y2={HEIGHT - BOTTOM} />
                        <text className={styles.axisLabel} x={x(index) + 3} y={HEIGHT - 6}>
                            {i18n.t('Year {{year}}', { year: Math.floor(index / 12) + 1 })}
                        </text>
                    </g>
                ))}
                <path className={styles.history} d={linePath(before)} />
                <path className={styles.actual} d={linePath(joined(future))} />
                <path className={cx(styles.given, { [styles.leaks]: looksAhead })} d={linePath(joined(given))} />
                {given.map((value, step) => (
                    <circle
                        key={step}
                        className={cx(styles.givenDot, { [styles.leaksDot]: looksAhead })}
                        cx={x(now + 1 + step)}
                        cy={y(value)}
                        r={2.6}
                    />
                ))}
                <line className={styles.nowLine} x1={nowX} x2={nowX} y1={TOP} y2={HEIGHT - BOTTOM} />
                <text className={styles.nowLabel} x={nowX - 4} y={TOP + 10} textAnchor="end">{i18n.t('Now')}</text>
            </svg>

            <ul className={styles.legend}>
                <li>
                    <span className={cx(styles.swatch, styles.swatchHistory)} />
                    {i18n.t('Rainfall up to the now-point')}
                </li>
                <li>
                    <span className={cx(styles.swatch, styles.swatchActual)} />
                    {i18n.t('What really fell after it')}
                </li>
                <li>
                    <span className={cx(styles.swatch, styles.swatchGiven, { [styles.swatchLeaks]: looksAhead })} />
                    {i18n.t('What the model is given')}
                </li>
            </ul>

            <p className={styles.rule}>
                <strong>{providerName(provider)}</strong>
                {looksAhead && <span className={styles.tag}>{i18n.t('Looks ahead')}</span>}
                {' '}
                {providerRule(provider)}
            </p>

            <table className={styles.table}>
                <thead>
                    <tr>
                        <th scope="col">{i18n.t('Month')}</th>
                        <th scope="col">{i18n.t('Given to the model')}</th>
                        <th scope="col">{i18n.t('Really fell')}</th>
                    </tr>
                </thead>
                <tbody>
                    {future.map((value, step) => (
                        <tr key={step}>
                            <th scope="row">{monthName(now + 1 + step)}</th>
                            <td>{millimetres(given[step])}</td>
                            <td>{millimetres(value)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};
