import { useMemo } from 'react';
import { PERIOD_TYPES } from '@dhis2-chap/core';
import { buildPredictionSeries, ModelSpecRead, PredictionInfo } from '@dhis2-chap/ui';
import { useOrgUnitsById } from '../../../../hooks/useOrgUnitsById';
import { useDataItemById } from '../../../../hooks/useDataItemById';
import { useActualCasesByDatasetId } from '../../../../hooks/useActualCasesByDatasetId';
import { usePredictionEntries } from './usePredictionEntries';
import { getPredictionHistoryPeriods } from './predictionHistoryPeriods';

type Props = {
    prediction: PredictionInfo;
    model: ModelSpecRead;
    includeActualCases?: boolean;
};

export const usePredictionSeries = ({ prediction, model, includeActualCases = true }: Props) => {
    const {
        dataset,
    } = prediction;
    const orgUnitIds = prediction.orgUnits?.length
        ? prediction.orgUnits
        : dataset.orgUnits ?? [];

    const {
        predictionEntries,
        isLoading: isPredictionEntriesLoading,
        error: predictionEntriesError,
    } = usePredictionEntries(prediction.id);

    const {
        data: orgUnitsData,
        isLoading: isOrgUnitsLoading,
        error: orgUnitsError,
    } = useOrgUnitsById(orgUnitIds);

    const periods = useMemo(() => getPredictionHistoryPeriods(dataset.lastPeriod, predictionEntries), [
        dataset.lastPeriod, predictionEntries,
    ]);

    const {
        data: actualCasesData,
        isInitialLoading: isActualCasesLoading,
        error: actualCasesError,
    } = useActualCasesByDatasetId({
        datasetId: dataset.id,
        orgUnits: includeActualCases ? orgUnitIds : [],
        periods,
    });

    const predictionTargetId: string = dataset.dataSources?.find(
        dataSource => dataSource.covariate === model.target.name,
    )?.dataElementId ?? '';
    const shouldLoadPredictionTarget = !!predictionTargetId;

    const { dataItem, isLoading: isDataItemLoading } = useDataItemById(predictionTargetId);
    const isOrgUnitsQueryEnabled = orgUnitIds.length > 0;

    const orgUnitsMap = useMemo(() => {
        const map = new Map<string, { id: string; displayName: string }>();
        orgUnitsData?.organisationUnits?.forEach((ou) => {
            map.set(ou.id, ou);
        });
        return map;
    }, [orgUnitsData]);

    const series = useMemo(() => {
        if (!predictionEntries.length || !orgUnitsMap.size) return [];
        const builtSeries = buildPredictionSeries(
            predictionEntries,
            orgUnitsMap,
            predictionTargetId,
            actualCasesData?.data,
            dataset.periodType as keyof typeof PERIOD_TYPES,
        );
        return builtSeries.sort((a, b) => a.orgUnitName.localeCompare(b.orgUnitName));
    }, [predictionEntries, orgUnitsMap, predictionTargetId, actualCasesData, dataset.periodType]);

    return {
        series,
        historyPeriods: periods,
        predictionTargetName: dataItem?.displayName ?? (predictionTargetId || model.target.displayName),
        isLoading: isPredictionEntriesLoading
            || (isOrgUnitsQueryEnabled && isOrgUnitsLoading)
            || (shouldLoadPredictionTarget && isDataItemLoading)
            || isActualCasesLoading,
        error: predictionEntriesError || orgUnitsError || actualCasesError,
    };
};
