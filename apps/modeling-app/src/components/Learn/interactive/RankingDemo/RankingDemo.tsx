import { useId, useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import cx from 'classnames';
import { DEMO_DISTRICTS, scoreDistricts, type DemoDistrict, type Scenario } from './ranking';
import demo from '../demo.module.css';
import styles from './RankingDemo.module.css';

type Props = {
    /** Made-up districts. Defaults to six districts whose forecast is too low but in the right order. */
    districts?: DemoDistrict[];
};

const formatNumber = (value: number, digits = 0) => value.toLocaleString(undefined, { maximumFractionDigits: digits });

const scenarioLabel = (scenario: Scenario) => ({
    same: i18n.t('Same order'),
    neighbours: i18n.t('Two neighbours swapped'),
    far: i18n.t('Top district swapped with a low one'),
})[scenario];

/** Rank shown as #1, with a spoken label for screen readers. Tied districts share an average rank such as 1.5. */
const Rank = ({ rank }: { rank: number }) => (
    <>
        <span className={styles.rank} aria-hidden="true">
            {i18n.t('#{{rank}}', { rank: formatNumber(rank, 1) })}
        </span>
        <span className={demo.visuallyHidden}>
            {i18n.t('Rank {{rank}}', { rank: formatNumber(rank, 1) })}
        </span>
        {' '}
    </>
);

/** Made-up districts ranked by forecast and reported cases per 10,000 people, with the Org Unit Ranking score. */
export const RankingDemo = ({ districts = DEMO_DISTRICTS }: Props) => {
    const sliderId = useId();
    const groupName = useId();
    const [scale, setScale] = useState(100);
    const [scenario, setScenario] = useState<Scenario>('same');
    const result = scoreDistricts(districts, scale / 100, scenario);

    return (
        <div className={demo.demo}>
            <div className={demo.control}>
                <label htmlFor={sliderId}>{i18n.t('Size of every forecast')}</label>
                <input
                    id={sliderId}
                    type="range"
                    min={50}
                    max={200}
                    step={10}
                    value={scale}
                    onChange={event => setScale(Number(event.target.value))}
                />
                <strong className={demo.value}>{i18n.t('{{value}}%', { value: scale })}</strong>
            </div>
            <fieldset className={styles.scenarios}>
                <legend>{i18n.t('Forecast order')}</legend>
                {(['same', 'neighbours', 'far'] as Scenario[]).map(item => (
                    <label key={item}>
                        <input
                            type="radio"
                            name={groupName}
                            value={item}
                            checked={scenario === item}
                            onChange={() => setScenario(item)}
                        />
                        {scenarioLabel(item)}
                    </label>
                ))}
            </fieldset>

            <div className={styles.tableWrapper}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>{i18n.t('District')}</th>
                            <th>{i18n.t('Reported per 10,000')}</th>
                            <th>{i18n.t('Forecast per 10,000')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {result.districts.map(district => (
                            <tr key={district.id}>
                                <th scope="row">{i18n.t('District {{name}}', { name: district.id })}</th>
                                <td>
                                    <Rank rank={district.reportedRank} />
                                    {formatNumber(district.reportedIncidence, 1)}
                                </td>
                                <td className={cx({ [styles.moved]: district.forecastRank !== district.reportedRank })}>
                                    <Rank rank={district.forecastRank} />
                                    {formatNumber(district.forecastIncidence, 1)}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <dl className={demo.scoreCards} aria-live="polite">
                <div>
                    <dt>{i18n.t('Org Unit Ranking')}</dt>
                    <dd>
                        <strong>{Number.isFinite(result.ranking) ? result.ranking.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : i18n.t('Not defined')}</strong>
                        <span>{i18n.t('1 is the same order as reported.')}</span>
                    </dd>
                </div>
                <div>
                    <dt>{i18n.t('MAE')}</dt>
                    <dd>
                        <strong>{i18n.t('{{value}} cases', { value: formatNumber(result.mae) })}</strong>
                        <span>{i18n.t('Average miss per district, in cases.')}</span>
                    </dd>
                </div>
            </dl>
        </div>
    );
};
