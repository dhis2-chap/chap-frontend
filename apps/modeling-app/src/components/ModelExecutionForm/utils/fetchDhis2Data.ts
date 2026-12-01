import type { useDataEngine } from '@dhis2/app-runtime';
import type { QueryClient } from '@tanstack/react-query';
import { generateBacktestDataHash } from './hashUtils';
import { fetchAnalytics, fetchOrgUnits } from './queryUtils';

/** Caches the DHIS2 data and locations of a selection under `cacheKey`, so an import right after its check does not fetch them again. */
export const fetchDhis2Data = async (
    cacheKey: string,
    dataItems: string[],
    periods: string[],
    orgUnits: string[],
    dataEngine: ReturnType<typeof useDataEngine>,
    queryClient: QueryClient,
    onProgress?: (message: string) => void,
) => {
    const hash = generateBacktestDataHash(dataItems, periods, orgUnits);
    const analyticsResponse = await queryClient.fetchQuery({
        queryKey: [cacheKey, 'analytics', hash],
        queryFn: () => fetchAnalytics(dataItems, periods, orgUnits, dataEngine, onProgress),
        staleTime: Infinity,
        retry: false,
    });
    const orgUnitIds = analyticsResponse.response.metaData.dimensions.ou;
    const orgUnitResponse = await queryClient.fetchQuery({
        queryKey: [cacheKey, 'org-units', hash],
        queryFn: () => fetchOrgUnits(orgUnitIds, dataEngine, onProgress),
        staleTime: Infinity,
        retry: false,
    });
    return { analyticsResponse, orgUnitResponse, orgUnitIds, hash };
};
