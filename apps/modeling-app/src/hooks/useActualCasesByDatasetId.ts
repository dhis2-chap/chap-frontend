import { useQuery } from '@tanstack/react-query';
import { canonicalizePeriodId } from '@dhis2-chap/core';
import { ApiError, BacktestsService, DataList, OpenAPI } from '@dhis2-chap/ui';

type Props = {
    datasetId: number;
    orgUnits: string[];
    periods: string[];
};

export const useActualCasesByDatasetId = ({ datasetId, orgUnits, periods }: Props) => {
    const startPeriod = periods[0];
    const endPeriod = periods.at(-1);
    return useQuery<DataList, ApiError>({
        queryKey: ['actual-cases-by-dataset', OpenAPI.BASE, datasetId, orgUnits, startPeriod, endPeriod],
        queryFn: async () => {
            const result = await BacktestsService.getActualCasesAliasV1AnalyticsActualCasesBacktestIdGet(
                datasetId, orgUnits, true, startPeriod, endPeriod,
            );
            // Older Chap Core versions ignore the bounds.
            const periodIds = new Set(periods.map(canonicalizePeriodId));
            return { ...result, data: result.data.filter(row => periodIds.has(canonicalizePeriodId(row.pe))) };
        },
        enabled: orgUnits.length > 0 && periods.length > 0,
        staleTime: 5 * 60 * 1000,
        cacheTime: 5 * 60 * 1000,
        retry: 0,
    });
};
