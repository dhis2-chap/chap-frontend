import { layoutBacktest, type BacktestSplit } from '../BacktestGrid/backtestLayout';
import { getMinimumEvaluationPeriods } from '@/components/NewEvaluationForm/hooks/backtestDefaults';

export type HistoryPeriodType = 'MONTH' | 'WEEK';

/** The backtest parameters that decide how much history an evaluation needs. */
export type SplitParameters = {
    nPeriods: number;
    nSplits: number;
    stride: number;
};

/** Chap Core's stored backtest defaults (BacktestParamsBase in chap_core/api_types.py, Chap Core 2.4 or newer). */
export const CHAP_CORE_BACKTEST_DEFAULTS: Record<HistoryPeriodType, SplitParameters> = {
    MONTH: { nPeriods: 3, nSplits: 7, stride: 1 },
    WEEK: { nPeriods: 12, nSplits: 7, stride: 4 },
};

export type HistoryTimeline = {
    /** False while a parameter or the length of the data is not a whole number greater than zero. */
    isValid: boolean;
    /** The fewest periods the parameters need, from the app's own rule. Undefined while a parameter is invalid. */
    minimum: number | undefined;
    hasEnoughHistory: boolean;
    /** Empty when there is not enough history. */
    splits: BacktestSplit[];
    /** Periods before the first forecast: what the model is trained on with one training run. */
    trainingPeriods: number;
    /** Periods from the first forecast to the end of the data: the stretch the scores come from. */
    testedPeriods: number;
};

const isCount = (value: number) => Number.isInteger(value) && value > 0;

/**
 * Lays out the splits of a backtest with the default single training run, using the same layout as BacktestGrid
 * (backtestLayout.ts), and checks the length of the data against the minimum the New evaluation form uses.
 */
export const getHistoryTimeline = (
    periodType: HistoryPeriodType,
    dataPeriods: number,
    parameters: SplitParameters,
): HistoryTimeline => {
    const minimum = getMinimumEvaluationPeriods(periodType, parameters);
    const isValid = minimum !== undefined && isCount(dataPeriods);
    const layout = isValid ? layoutBacktest(dataPeriods, { ...parameters, nRetrain: 1 }) : null;
    if (!isValid || !layout || dataPeriods < minimum) {
        return { isValid, minimum, hasEnoughHistory: false, splits: [], trainingPeriods: 0, testedPeriods: 0 };
    }
    return {
        isValid,
        minimum,
        hasEnoughHistory: true,
        splits: layout.splits,
        trainingPeriods: layout.trainEnd + 1,
        testedPeriods: layout.windowLength,
    };
};
