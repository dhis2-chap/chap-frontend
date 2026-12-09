import { useMemo, useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import { CircularLoader, MenuItem, NoticeBox, SingleSelect } from '@dhis2/ui';
import { sortPeriods, PERIOD_TYPES } from '@dhis2-chap/core';
import { getStableMaxYByOrgUnitId, LeaderboardBacktestRead, ResultPlot } from '@dhis2-chap/ui';
import { SplitPeriodSlider } from '../../features/evaluation-compare/SplitPeriodSlider';
import { useOrgUnitsById } from '../../hooks/useOrgUnitsById';
import { usePlotDataForEvaluationsByOrgUnit } from '../../hooks/usePlotDataForEvaluationsByOrgUnit';
import { getRunModelName } from './useGuidedProgress';
import styles from './GuidedSetupPage.module.css';

/** What the model predicted from one split period of the evaluation, next to what happened, for one location. */
export const ForecastCheck = ({ run }: { run: LeaderboardBacktestRead }) => {
    const [chosenOrgUnitId, setOrgUnitId] = useState<string>();
    const { data: orgUnits } = useOrgUnitsById(run.orgUnits ?? []);
    const locations = [...orgUnits?.organisationUnits ?? []].sort((a, b) => a.displayName.localeCompare(b.displayName));
    const orgUnitId = chosenOrgUnitId ?? locations[0]?.id;
    const splitPeriods = useMemo(
        () => sortPeriods(run.splitPeriods ?? [], run.dataset.periodType as keyof typeof PERIOD_TYPES),
        [run.splitPeriods, run.dataset.periodType],
    );
    const [chosenSplitPeriod, setSplitPeriod] = useState<string>();
    const splitPeriod = chosenSplitPeriod ?? splitPeriods[0];
    const { viewData, isLoading, error } = usePlotDataForEvaluationsByOrgUnit(run, orgUnitId);
    // The same y axis for every split period, so moving the slider does not rescale the chart.
    const maxY = useMemo(() => orgUnitId ? getStableMaxYByOrgUnitId(viewData)[orgUnitId] : undefined, [viewData, orgUnitId]);
    const forecast = viewData.find(window => window.splitPoint === splitPeriod)?.evaluation[0]?.models[0]?.data;

    return (
        <div className={styles.forecast} data-test="guided-forecast-check">
            <div className={styles.sectionHeader}>
                <div>
                    <p className={styles.checkQuestion}>{i18n.t('What it predicted, and what happened')}</p>
                    <p className={styles.muted}>
                        {i18n.t('What the model predicted from the chosen split period, up to {{count}} periods ahead. The orange line shows what happened.', { count: run.nPeriods })}
                    </p>
                </div>
                <SingleSelect dense selected={orgUnitId} onChange={({ selected }) => setOrgUnitId(selected)} dataTest="guided-forecast-location">
                    {locations.map(location => <MenuItem key={location.id} value={location.id} label={location.displayName} />)}
                </SingleSelect>
            </div>
            {isLoading ? <CircularLoader small /> : error ? (
                <NoticeBox warning title={i18n.t('Could not load the forecasts')} />
            ) : !forecast?.periods.length ? (
                <p className={styles.muted}>{i18n.t('No forecasts for this location.')}</p>
            ) : (
                <ResultPlot data={forecast} modelName={getRunModelName(run)} nameLabel={i18n.t('Model')} maxY={maxY} />
            )}
            {splitPeriod && (
                <SplitPeriodSlider
                    splitPeriods={splitPeriods}
                    selectedSplitPeriod={splitPeriod}
                    onChange={setSplitPeriod}
                    periods={forecast?.periods}
                    splitPeriodLength={run.nPeriods}
                />
            )}
        </div>
    );
};
