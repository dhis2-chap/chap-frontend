import {
    comparePeriodIds,
    DEFAULT_DHIS2_CALENDAR,
    DEFAULT_DHIS2_LOCALE,
    getFixedPeriodByDate,
    getLastNPeriodIds,
    getNextPeriodIds,
    getPeriodsInRange,
    getTodayInCalendar,
    sortPeriodIds,
    toDhis2FixedPeriodType,
} from '@dhis2-chap/core';
import type { Dhis2Calendar } from '@dhis2-chap/core';
import type {
    EndemicThresholdPoint,
    PredictionEntry,
    QuantileKey,
} from '@dhis2-chap/ui';
import type { ImportOutbreakIndicator } from './policyOutbreakIndicators';

export const STANDARD_QUANTILES = [0.1, 0.25, 0.5, 0.75, 0.9];

const CLEAR_WINDOW_PERIODS_BY_TYPE = {
    MONTHLY: 12,
    WEEKLY: 52,
} as const;

const QUANTILE_STRINGS = {
    QUANTILE_LOW: 'quantile_low',
    MEDIAN: 'median',
    QUANTILE_HIGH: 'quantile_high',
    QUANTILE_MID_LOW: 'quantile_mid_low',
    QUANTILE_MID_HIGH: 'quantile_mid_high',
} as const;

const QUANTILE_MAP: Record<number, QuantileKey> = {
    0.1: QUANTILE_STRINGS.QUANTILE_LOW,
    0.25: QUANTILE_STRINGS.QUANTILE_MID_LOW,
    0.5: QUANTILE_STRINGS.MEDIAN,
    0.75: QUANTILE_STRINGS.QUANTILE_MID_HIGH,
    0.9: QUANTILE_STRINGS.QUANTILE_HIGH,
};

export type QuantileMapping = {
    quantileLowId: string;
    quantileMedianId: string;
    quantileHighId: string;
    quantileMidLowId: string;
    quantileMidHighId: string;
    outbreakIndicatorId: string;
    endemicThresholdId: string;
};

export type PredictionDataValue = {
    dataElement: string;
    period: string;
    orgUnit: string;
    value: string;
};

export type PredictionClearDataValue = {
    dataElement: string;
    period: string;
    orgUnit: string;
};

type BuildClearPeriodIdsOptions = {
    forecastPeriodIds: string[];
    periodType: string | null | undefined;
    calendar?: Dhis2Calendar;
    locale?: string;
};

type BuildClearDataValuesOptions = BuildClearPeriodIdsOptions & {
    dataElementIds: string[];
    orgUnitIds: string[];
    endemicThresholdId?: string;
    endemicThresholdPeriodIds?: string[];
    /**
     * The latest period DHIS2 accepts values for, by data element. Periods
     * after it are left out of the clear: DHIS2 rejects them as conflicts, and
     * no value can be stored there anyway.
     */
    latestOpenPeriodIdByDataElement?: Map<string, string>;
};

export type DataElementDataSets = {
    id: string;
    dataSetElements?: Array<{
        dataSet?: {
            periodType?: string | null;
            openFuturePeriods?: number | null;
        } | null;
    }> | null;
};

type LatestOpenPeriodOptions = {
    dataElements: DataElementDataSets[];
    periodType: string | null | undefined;
    calendar?: Dhis2Calendar;
    locale?: string;
    timeZone?: string;
    /** Today, as a date in the calendar. Defaults to the current date. */
    date?: string;
};

const mapQuantileToKey = (quantile: number): QuantileKey | null => QUANTILE_MAP[quantile] ?? null;

const mapQuantileKeyToDataElement = (
    quantileKey: QuantileKey,
    quantileMapping: QuantileMapping,
): string => {
    switch (quantileKey) {
        case QUANTILE_STRINGS.QUANTILE_LOW:
            return quantileMapping.quantileLowId;
        case QUANTILE_STRINGS.MEDIAN:
            return quantileMapping.quantileMedianId;
        case QUANTILE_STRINGS.QUANTILE_HIGH:
            return quantileMapping.quantileHighId;
        case QUANTILE_STRINGS.QUANTILE_MID_LOW:
            return quantileMapping.quantileMidLowId;
        case QUANTILE_STRINGS.QUANTILE_MID_HIGH:
            return quantileMapping.quantileMidHighId;
        default:
            throw new Error(`Unknown quantile key: ${quantileKey}`);
    }
};

export const deduplicateIds = (ids: string[]): string[] => (
    Array.from(new Set(ids.filter(Boolean)))
);

export const getSelectedOutputDataElementIds = (
    quantileMapping: QuantileMapping,
): string[] => (
    deduplicateIds([
        quantileMapping.quantileHighId,
        quantileMapping.quantileMidHighId,
        quantileMapping.quantileMedianId,
        quantileMapping.quantileMidLowId,
        quantileMapping.quantileLowId,
        quantileMapping.outbreakIndicatorId,
        quantileMapping.endemicThresholdId,
    ])
);

export const transformPredictionEntriesToDataValues = (
    predictionEntries: PredictionEntry[],
    quantileMapping: QuantileMapping,
): PredictionDataValue[] => (
    predictionEntries
        .map((entry) => {
            const quantileKey = mapQuantileToKey(entry.quantile);
            if (!quantileKey) {
                return null;
            }

            return {
                dataElement: mapQuantileKeyToDataElement(quantileKey, quantileMapping),
                period: entry.period,
                orgUnit: entry.orgUnit,
                value: entry.value.toString(),
            };
        })
        .filter((value): value is PredictionDataValue => value !== null)
);

export const transformOutbreakIndicatorsToDataValues = (
    outbreakIndicators: ImportOutbreakIndicator[],
    outbreakIndicatorId: string,
): PredictionDataValue[] => {
    if (!outbreakIndicatorId) {
        return [];
    }

    return outbreakIndicators.map(indicator => ({
        dataElement: outbreakIndicatorId,
        period: indicator.period,
        orgUnit: indicator.orgUnitId,
        value: indicator.value,
    }));
};

export const transformEndemicThresholdsToDataValues = (
    thresholdMap: Map<string, EndemicThresholdPoint[]> | undefined,
    endemicThresholdId: string,
): PredictionDataValue[] => {
    if (!endemicThresholdId || !thresholdMap) {
        return [];
    }

    return Array.from(thresholdMap.entries()).flatMap(([orgUnit, points]) => (
        points
            .filter(point => point.value !== null)
            .map(point => ({
                dataElement: endemicThresholdId,
                period: point.period,
                orgUnit,
                value: String(point.value),
            }))
    ));
};

export const getEndemicThresholdPeriodIds = (
    thresholdMap: Map<string, EndemicThresholdPoint[]> | undefined,
): string[] => {
    if (!thresholdMap) {
        return [];
    }

    return deduplicateIds(
        Array.from(thresholdMap.values()).flatMap(points => points.map(point => point.period)),
    );
};

export const buildClearPeriodIds = ({
    forecastPeriodIds,
    periodType,
    calendar = DEFAULT_DHIS2_CALENDAR,
    locale = DEFAULT_DHIS2_LOCALE,
}: BuildClearPeriodIdsOptions): string[] => {
    const periodEngineOptions = { calendar, locale };
    const sortedForecastPeriods = sortPeriodIds(deduplicateIds(forecastPeriodIds), periodEngineOptions);
    const firstForecastPeriod = sortedForecastPeriods[0];
    const lastForecastPeriod = sortedForecastPeriods[sortedForecastPeriods.length - 1];

    if (!firstForecastPeriod || !lastForecastPeriod) {
        return [];
    }

    const dhis2PeriodType = toDhis2FixedPeriodType(periodType);

    if (dhis2PeriodType !== 'MONTHLY' && dhis2PeriodType !== 'WEEKLY') {
        throw new Error(`Unsupported prediction period type "${periodType ?? ''}"`);
    }

    const periodCount = CLEAR_WINDOW_PERIODS_BY_TYPE[dhis2PeriodType];
    const startPeriodId = getLastNPeriodIds({
        periodId: firstForecastPeriod,
        count: periodCount + 1,
        ...periodEngineOptions,
    })[0] ?? firstForecastPeriod;
    const endPeriodId = getNextPeriodIds({
        periodId: lastForecastPeriod,
        count: periodCount,
        ...periodEngineOptions,
    }).at(-1) ?? lastForecastPeriod;
    return getPeriodsInRange({
        startPeriodId,
        endPeriodId,
        ...periodEngineOptions,
    }).map(period => period.id);
};

/**
 * Mirrors DHIS2's DataElement.getLatestOpenFuturePeriod: the largest
 * openFuturePeriods of the data element's data sets, counted from the period
 * before the current one, so 0 means the current period is closed. Only data
 * sets with the prediction's period type are used; a data element without
 * such a data set gets no limit.
 */
export const getLatestOpenPeriodIdByDataElement = ({
    dataElements,
    periodType,
    calendar = DEFAULT_DHIS2_CALENDAR,
    locale = DEFAULT_DHIS2_LOCALE,
    timeZone,
    date,
}: LatestOpenPeriodOptions): Map<string, string> => {
    const dhis2PeriodType = toDhis2FixedPeriodType(periodType);
    const latestOpenPeriodIds = new Map<string, string>();

    if (!dhis2PeriodType) {
        return latestOpenPeriodIds;
    }

    const periodEngineOptions = { calendar, locale };
    const currentPeriodId = getFixedPeriodByDate({
        periodType: dhis2PeriodType,
        date: date ?? getTodayInCalendar({ calendar, timeZone }),
        ...periodEngineOptions,
    }).id;
    const previousPeriodId = getLastNPeriodIds({
        periodId: currentPeriodId,
        count: 2,
        ...periodEngineOptions,
    })[0] ?? currentPeriodId;

    dataElements.forEach(({ id, dataSetElements }) => {
        const openFuturePeriods = (dataSetElements ?? [])
            .map(({ dataSet }) => dataSet)
            .filter(dataSet => toDhis2FixedPeriodType(dataSet?.periodType) === dhis2PeriodType)
            .map(dataSet => dataSet?.openFuturePeriods ?? 0);

        if (!openFuturePeriods.length) {
            return;
        }

        const count = Math.max(...openFuturePeriods);
        latestOpenPeriodIds.set(
            id,
            count > 0
                ? getNextPeriodIds({ periodId: previousPeriodId, count, ...periodEngineOptions }).at(-1) ?? previousPeriodId
                : previousPeriodId,
        );
    });

    return latestOpenPeriodIds;
};

export const buildClearDataValues = ({
    dataElementIds,
    orgUnitIds,
    forecastPeriodIds,
    endemicThresholdId,
    endemicThresholdPeriodIds,
    periodType,
    calendar,
    locale,
    latestOpenPeriodIdByDataElement,
}: BuildClearDataValuesOptions): PredictionClearDataValue[] => {
    const clearPeriodIds = buildClearPeriodIds({
        forecastPeriodIds,
        periodType,
        calendar,
        locale,
    });
    // The endemic threshold is imported for the plotted historical periods as
    // well, so its clear window must span those in addition to the forecast.
    const thresholdClearPeriodIds = endemicThresholdId && endemicThresholdPeriodIds?.length
        ? buildClearPeriodIds({
                forecastPeriodIds: [...forecastPeriodIds, ...endemicThresholdPeriodIds],
                periodType,
                calendar,
                locale,
            })
        : clearPeriodIds;
    const selectedDataElementIds = deduplicateIds(dataElementIds);
    const selectedOrgUnitIds = deduplicateIds(orgUnitIds);

    return selectedDataElementIds.flatMap((dataElement) => {
        const windowPeriodIds = dataElement === endemicThresholdId
            ? thresholdClearPeriodIds
            : clearPeriodIds;
        const latestOpenPeriodId = latestOpenPeriodIdByDataElement?.get(dataElement);
        const periodIds = latestOpenPeriodId
            ? windowPeriodIds.filter(period => comparePeriodIds({
                    a: period,
                    b: latestOpenPeriodId,
                    calendar: calendar ?? DEFAULT_DHIS2_CALENDAR,
                    locale,
                }) <= 0)
            : windowPeriodIds;

        return selectedOrgUnitIds.flatMap(orgUnit => (
            periodIds.map(period => ({
                dataElement,
                period,
                orgUnit,
            }))
        ));
    });
};
