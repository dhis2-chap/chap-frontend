import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { canonicalizePeriodId } from '@dhis2-chap/core';
import {
    ApiError,
    buildEndemicThresholdMap,
    DatasetsService,
    getSeriesPeriods,
    getThresholdLineRoles,
    type PredictionOrgUnitSeries,
    type ThresholdResponse,
} from '@dhis2-chap/ui';
import type { ThresholdParams } from '@/utils/thresholdStrategyParams';
import { getThresholdQueryState } from '@/utils/thresholdQueryState';

type Props = {
    datasetId: number | undefined;
    series: PredictionOrgUnitSeries[];
    historyPeriods?: string[];
    params: ThresholdParams;
    enabled?: boolean;
};

// Fresh forever while cached, but garbage-collect unused responses so a
// session of param experimentation cannot grow the query cache unboundedly.
export const THRESHOLDS_CACHE_TIME = 30 * 60 * 1000;

export const useThresholdScope = (series: PredictionOrgUnitSeries[], historyPeriods?: string[]) => {
    // The grid knows its history window before any tile loads observations.
    // Deduplicate equivalent weeks (2025W3 and 2025W03) across history and forecasts.
    const periodIds = useMemo(() => {
        if (!series.length) return [];
        const periodIdByCanonicalId = new Map<string, string>(historyPeriods?.map(id => [canonicalizePeriodId(id), id]));
        for (const periodId of series.flatMap(getSeriesPeriods)) {
            const canonicalId = canonicalizePeriodId(periodId);
            if (!periodIdByCanonicalId.has(canonicalId)) {
                periodIdByCanonicalId.set(canonicalId, periodId);
            }
        }
        return Array.from(periodIdByCanonicalId.values());
    }, [series, historyPeriods]);
    const locations = useMemo(() => (
        series.map(orgUnitSeries => orgUnitSeries.orgUnitId)
    ), [series]);
    return { periodIds, locations };
};

export const useEndemicThresholds = ({
    datasetId,
    series,
    historyPeriods,
    params,
    enabled = true,
}: Props) => {
    const { periodIds, locations } = useThresholdScope(series, historyPeriods);
    const isQueryEnabled = enabled && !!datasetId && periodIds.length > 0;

    const query = useQuery<ThresholdResponse, ApiError>({
        queryKey: ['endemic-thresholds', datasetId, periodIds, locations, params],
        queryFn: async () => {
            if (!datasetId) throw new Error('datasetId is required');

            return await DatasetsService.computeThresholdsV1AnalyticsThresholdsPost({
                datasetId,
                periodIds,
                locations,
                params,
            });
        },
        enabled: isQueryEnabled,
        keepPreviousData: true,
        staleTime: Infinity,
        cacheTime: THRESHOLDS_CACHE_TIME,
        retry: 0,
    });
    const { data, error, refetch } = query;

    const thresholdMap = useMemo(() => {
        if (!data) return undefined;

        // Derive the line roles from the lines echoed in the response: with
        // keepPreviousData the visible data can belong to the previous request.
        return buildEndemicThresholdMap(data.entries, getThresholdLineRoles(data.lines));
    }, [data]);

    return {
        thresholdMap,
        ...getThresholdQueryState(isQueryEnabled, query),
        error: isQueryEnabled ? error : null,
        refetch,
    };
};
