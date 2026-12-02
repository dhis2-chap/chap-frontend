import i18n from '@dhis2/d2-i18n';
import { getPeriodsInRange } from '@dhis2-chap/core';
import type { DatasetMakeRequest, ObservationBase, ObservationColumns } from '@dhis2-chap/ui';
import type { useDataEngine } from '@dhis2/app-runtime';
import type { QueryClient } from '@tanstack/react-query';
import { fetchDhis2Data } from '../../ModelExecutionForm/utils/fetchDhis2Data';
import { buildOrgUnitFeatureCollection } from '../../ModelExecutionForm/utils/orgUnitGeoJson';
import type { DatasetFormValues } from '../hooks/useDatasetFormState';
import type { Dhis2PeriodSettings } from '@/hooks/useDhis2PeriodSettings';

export type PreparedDataset = {
    request: DatasetMakeRequest;
    /** Names of every organisation unit the selection resolved to, for Chap's import summary. */
    orgUnitNames: Map<string, string>;
    periods: string[];
};

/** One row per (org unit, period), with `null` where a feature has no value. */
const toObservationColumns = (observations: ObservationBase[], features: string[]): ObservationColumns => {
    const columns: ObservationColumns = {
        orgUnit: [],
        period: [],
        values: Object.fromEntries(features.map(feature => [feature, []])),
    };
    const rowIndexes = new Map<string, number>();
    for (const { orgUnit, period, featureName, value } of observations) {
        const key = JSON.stringify([orgUnit, period]);
        let index = rowIndexes.get(key);
        if (index === undefined) {
            index = columns.orgUnit.length;
            rowIndexes.set(key, index);
            columns.orgUnit.push(orgUnit);
            columns.period.push(period);
            features.forEach(feature => columns.values[feature].push(null));
        }
        columns.values[featureName!][index] = value;
    }
    return columns;
};

/** Kept apart from predictions, so an import only reuses data its own form checked. */
export const DATASET_DATA_KEY = 'new-dataset-data';

export const prepareDataset = async (
    formData: DatasetFormValues,
    dataEngine: ReturnType<typeof useDataEngine>,
    periodSettings: Dhis2PeriodSettings,
    supportsColumnar: boolean,
    queryClient: QueryClient,
    onProgress?: (message: string) => void,
): Promise<PreparedDataset> => {
    const periods = getPeriodsInRange({
        startPeriodId: formData.fromPeriodId,
        endPeriodId: formData.toPeriodId,
        calendar: periodSettings.calendar,
        locale: periodSettings.locale,
    }).map(period => period.id);

    const { analyticsResponse: { response }, orgUnitResponse: { geojson } } = await fetchDhis2Data(
        DATASET_DATA_KEY,
        [...new Set(formData.columns.map(column => column.dataItem.id))],
        periods,
        formData.orgUnits.map(orgUnit => orgUnit.id),
        dataEngine,
        queryClient,
        onProgress,
    );

    // A data item may be imported under several covariate names, so map per column rather than per row.
    const providedData = formData.columns.flatMap(column => response.rows
        .filter(row => row[0] === column.dataItem.id)
        .map(row => ({
            featureName: column.covariateName,
            orgUnit: row[1],
            period: row[2],
            value: row[3] === '' || !Number.isFinite(Number(row[3])) ? null : Number(row[3]),
        })));

    const emptyColumn = formData.columns.find(column => (
        !providedData.some(observation => observation.featureName === column.covariateName)
    ));
    if (emptyColumn) {
        throw new Error(i18n.t('{{covariate}} has no observations for these periods and organisation units', {
            covariate: emptyColumn.covariateName,
        }));
    }

    // Chap leaves out locations without a polygon and lists them as rejected, so only fail when that would be all of them.
    const withGeometry = geojson.organisationUnits.filter(orgUnit => orgUnit.geometry);
    if (!withGeometry.length) {
        throw new Error(i18n.t('The selected organisation units must have geometry'));
    }

    return {
        request: {
            name: formData.name,
            targetColumn: formData.targetColumn || undefined,
            ...(formData.maskedRanges.length > 0 && { maskedRanges: formData.maskedRanges }),
            type: 'evaluation',
            geojson: buildOrgUnitFeatureCollection(withGeometry),
            ...(supportsColumnar
                ? { providedDataColumns: toObservationColumns(providedData, formData.columns.map(column => column.covariateName)) }
                : { providedData }),
            dataSources: formData.columns.map(column => ({
                covariate: column.covariateName,
                dataElementId: column.dataItem.id,
            })),
            dataToBeFetched: [],
        },
        orgUnitNames: new Map(geojson.organisationUnits.map(orgUnit => [orgUnit.id, orgUnit.displayName])),
        periods,
    };
};
