// Where the splits of a backtest fall, laid out as Chap Core lays them out: train_test_generator in
// chap_core/assessment/dataset_splitting.py places the splits from the end of the data, and
// _retrain_split_indices in chap_core/assessment/prediction_evaluator.py picks the splits the model is trained at.

export type BacktestGridParameters = {
    /** Forecast periods: how many periods each split forecasts. */
    nPeriods: number;
    /** Number of splits. */
    nSplits: number;
    /** Step between splits, in periods. */
    stride: number;
    /** Number of training runs, evenly spaced across the splits. */
    nRetrain: number;
};

export type BacktestSplit = {
    /** Index of the last period the model may read at this split: the pretended now-point. */
    point: number;
    /** Index of the first and the last period this split forecasts. */
    first: number;
    last: number;
    /** Whether the model is trained (again) at this split. */
    trains: boolean;
};

export type BacktestLayout = {
    /** How many periods at the end of the data the forecasts cover. */
    windowLength: number;
    /** Index of the first now-point. The first training uses the periods up to and including it. */
    trainEnd: number;
    splits: BacktestSplit[];
};

/** The periods the forecasts cover, counted back from the end of the data: forecast periods + (splits − 1) × step. */
export const backtestWindowLength = ({ nPeriods, nSplits, stride }: Pick<BacktestGridParameters, 'nPeriods' | 'nSplits' | 'stride'>) =>
    nPeriods + (nSplits - 1) * stride;

/** The splits at which the model is trained: evenly spaced, always including the first. */
export const retrainSplitIndices = (nSplits: number, nRetrain: number): Set<number> => {
    const runs = Math.max(1, Math.min(nRetrain, nSplits));
    return new Set(Array.from({ length: runs }, (_, run) => Math.floor((run * nSplits) / runs)));
};

/** The splits Chap makes for data with `length` periods, or null when the data is too short for these values. */
export const layoutBacktest = (length: number, parameters: BacktestGridParameters): BacktestLayout | null => {
    const { nPeriods, nSplits, stride, nRetrain } = parameters;
    const windowLength = backtestWindowLength(parameters);
    const trainEnd = length - windowLength - 1;
    if (trainEnd < 0) return null;
    const retrainAt = retrainSplitIndices(nSplits, nRetrain);
    const splits = Array.from({ length: nSplits }, (_, index) => {
        const point = trainEnd + index * stride;
        return { point, first: point + 1, last: point + nPeriods, trains: retrainAt.has(index) };
    });
    return { windowLength, trainEnd, splits };
};

/** The most splits that forecast one and the same period. More than 1 means the forecasts overlap. */
export const maxForecastsPerPeriod = ({ nPeriods, nSplits, stride }: Pick<BacktestGridParameters, 'nPeriods' | 'nSplits' | 'stride'>) =>
    Math.min(nSplits, Math.ceil(nPeriods / stride));
