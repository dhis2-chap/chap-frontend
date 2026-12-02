import {
    createFixedPeriodFromPeriodId,
    DEFAULT_DHIS2_CALENDAR,
    getLastNPeriodIds,
    sortPeriodIds,
    type Dhis2FixedPeriodType,
} from '@dhis2-chap/core';
import type { PredictionEntry } from '@dhis2-chap/ui';

const calendar = DEFAULT_DHIS2_CALENDAR;
const historyLength: Partial<Record<Dhis2FixedPeriodType, number>> = {
    DAILY: 730, WEEKLY: 104, WEEKLYSUN: 104, MONTHLY: 24,
};

export const getPredictionHistoryPeriods = (
    lastPeriod: string | null | undefined,
    entries: PredictionEntry[],
): string[] => {
    try {
        // Older datasets lack lastPeriod. Their observed window ends just before the forecast.
        const periodId = lastPeriod ?? sortPeriodIds([...new Set(entries.map(entry => entry.period))], { calendar })[0];
        if (!periodId) return [];

        const { periodType } = createFixedPeriodFromPeriodId({ periodId, calendar });
        const count = historyLength[periodType];
        if (!count) return [];

        const periods = getLastNPeriodIds({ periodId, calendar, count: lastPeriod ? count : count + 1 });
        return lastPeriod ? periods : periods.slice(0, -1);
    } catch {
        // A period the calendar cannot parse should still leave the forecasts available.
        return [];
    }
};
