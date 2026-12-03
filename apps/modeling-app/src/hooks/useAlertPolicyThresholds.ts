import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    ApiError,
    buildEndemicThresholdMap,
    DatasetsService,
    getThresholdLineRoles,
    OpenAPI,
    type AlertLevel,
    type AlertPolicyRead,
    type EndemicThresholdPoint,
    type PredictionOrgUnitSeries,
    type SeasonalParams,
    type ThresholdChartLine,
} from '@dhis2-chap/ui';
import { describeThreshold, single } from '@/components/BackendAlerts/describeAlertLevel';
import { getThresholdQueryState } from '@/utils/thresholdQueryState';
import { THRESHOLDS_CACHE_TIME, useThresholdScope } from './useEndemicThresholds';

type Props = {
    datasetId: number;
    series: PredictionOrgUnitSeries[];
    historyPeriods?: string[];
    policies: AlertPolicyRead[];
    enabled: boolean;
};

// Levels often share threshold parameters and differ only in the exceedance
// probability, so one line is drawn per distinct set of parameters.
const getDistinctThresholdParams = (policies: AlertPolicyRead[]) => {
    const byParams = new Map<string, AlertLevel['thresholdParams']>();
    for (const level of policies.flatMap(policy => policy.levels ?? [])) {
        byParams.set(JSON.stringify(level.thresholdParams), level.thresholdParams);
    }
    return [...byParams.values()];
};

const getSeasonalMultiplier = (params: SeasonalParams) => single(params.stdMultiplier) ?? 2;

export const useAlertPolicyThresholds = ({ datasetId, series, historyPeriods, policies, enabled }: Props) => {
    const { periodIds, locations } = useThresholdScope(series, historyPeriods);
    const paramsList = useMemo(() => getDistinctThresholdParams(policies), [policies]);
    const isQueryEnabled = enabled && paramsList.length > 0 && periodIds.length > 0;
    const query = useQuery<Map<string, EndemicThresholdPoint[]>[], ApiError>({
        queryKey: ['alert-policy-thresholds', OpenAPI.BASE, datasetId, periodIds, locations, paramsList],
        queryFn: () => {
            const fetchThresholds = (params: AlertLevel['thresholdParams']) =>
                DatasetsService.computeThresholdsV1AnalyticsThresholdsPost({ datasetId, periodIds, locations, params });
            const seasonalParams = paramsList.filter(params => params.type === 'seasonal');
            const seasonalResponse = seasonalParams.length > 1
                ? fetchThresholds({ type: 'seasonal', stdMultiplier: seasonalParams.map(getSeasonalMultiplier) })
                : undefined;

            return Promise.all(paramsList.map(async (params) => {
                if (seasonalResponse && params.type === 'seasonal') {
                    const { entries, lines } = await seasonalResponse;
                    return buildEndemicThresholdMap(entries, { upperIndex: lines.indexOf(getSeasonalMultiplier(params)) });
                }
                const response = await fetchThresholds(params);
                return buildEndemicThresholdMap(response.entries, getThresholdLineRoles(response.lines));
            }));
        },
        enabled: isQueryEnabled,
        staleTime: Infinity,
        cacheTime: THRESHOLDS_CACHE_TIME,
        retry: false,
    });
    const linesByOrgUnit = useMemo(() => {
        const result = new Map<string, ThresholdChartLine[]>();
        query.data?.forEach((thresholds, index) => {
            const label = describeThreshold(paramsList[index]);
            thresholds.forEach((points, orgUnit) => {
                result.set(orgUnit, [...result.get(orgUnit) ?? [], { label, points }]);
            });
        });
        return result;
    }, [query.data, paramsList]);

    return {
        linesByOrgUnit,
        ...getThresholdQueryState(isQueryEnabled, query),
        error: isQueryEnabled ? query.error : null,
        refetch: query.refetch,
    };
};
