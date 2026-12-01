import { useDataEngine } from '@dhis2/app-runtime';
import i18n from '@dhis2/d2-i18n';
import { queryWithAliasFallback } from '@/utils/queryAlias';

export const ORG_UNIT_BATCH_SIZE = 200;

export type AnalyticsResponse = {
    response: {
        metaData: {
            dimensions: { ou: string[] };
        };
        rows: [string, string, string, string][];
    };
};

export type OrgUnitResponse = {
    geojson: {
        organisationUnits: {
            id: string;
            displayName: string;
            geometry: {
                type: string;
                coordinates: number[][];
            };
            parent?: {
                id: string;
            } | null;
            level: number;
            code?: string;
        }[];
    };
};

export const fetchAnalytics = async (
    dataElements: string[],
    periods: string[],
    orgUnits: string[],
    dataEngine: ReturnType<typeof useDataEngine>,
    onProgress?: (message: string) => void,
): Promise<AnalyticsResponse> => {
    const query = (ou: string[], skipData: boolean) => queryWithAliasFallback<AnalyticsResponse['response']>(dataEngine, {
        resource: 'analytics',
        params: {
            paging: false,
            dimension: `dx:${dataElements.join(';')},ou:${ou.join(';')},pe:${periods.join(';')}`,
            skipData,
            cacheBust: Date.now(),
        },
    });
    // A request without data has DHIS2 resolve levels and groups to the units to batch.
    const ids = (await query(orgUnits, true)).metaData.dimensions.ou;
    const rows: AnalyticsResponse['response']['rows'] = [];
    // Sequential batches bound both response size and server load.
    for (let start = 0; start < ids.length; start += ORG_UNIT_BATCH_SIZE) {
        onProgress?.(i18n.t('Fetching data for locations {{start}}–{{end}} of {{total}}', {
            start: start + 1, end: Math.min(start + ORG_UNIT_BATCH_SIZE, ids.length), total: ids.length,
        }));
        const batch = await query(ids.slice(start, start + ORG_UNIT_BATCH_SIZE), false);
        // Avoid spreading potentially large observation arrays into function arguments.
        for (const row of batch.rows) rows.push(row);
    }
    return { response: { metaData: { dimensions: { ou: ids } }, rows } };
};

export const fetchOrgUnits = async (
    orgUnitIds: string[],
    dataEngine: ReturnType<typeof useDataEngine>,
    onProgress?: (message: string) => void,
): Promise<OrgUnitResponse> => {
    const organisationUnits: OrgUnitResponse['geojson']['organisationUnits'] = [];
    for (let start = 0; start < orgUnitIds.length; start += ORG_UNIT_BATCH_SIZE) {
        onProgress?.(i18n.t('Fetching geometry for locations {{start}}–{{end}} of {{total}}', {
            start: start + 1, end: Math.min(start + ORG_UNIT_BATCH_SIZE, orgUnitIds.length), total: orgUnitIds.length,
        }));
        const batch = await queryWithAliasFallback<OrgUnitResponse['geojson']>(dataEngine, {
            resource: 'organisationUnits',
            params: {
                filter: `id:in:[${orgUnitIds.slice(start, start + ORG_UNIT_BATCH_SIZE).join(',')}]`,
                fields: 'id,geometry,parent[id],level,displayName,code',
                paging: false,
                cacheBust: Date.now(),
            },
        });
        organisationUnits.push(...batch.organisationUnits);
    }
    return { geojson: { organisationUnits } };
};
