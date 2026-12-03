import type { BacktestRead } from '@dhis2-chap/ui';
import { usePlotDataForEvaluations } from './usePlotDataForEvaluations';

export const usePlotDataForEvaluationsByOrgUnit = (backtest: BacktestRead, orgUnitId?: string) => {
    const { combined, isLoading, error } = usePlotDataForEvaluations([backtest], { orgUnits: orgUnitId ? [orgUnitId] : [] });
    return { viewData: combined.viewData, isLoading, error };
};
