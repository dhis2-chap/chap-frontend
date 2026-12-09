// Where the splits of a backtest fall, laid out as Chap Core lays them out: train_test_generator in
// chap_core/assessment/dataset_splitting.py places the splits from the end of the data, and
// _retrain_split_indices in chap_core/assessment/prediction_evaluator.py picks the splits the model is trained at.

export type BacktestPeriodType = 'MONTH' | 'WEEK';

/** The backtest parameters that decide how much history an evaluation needs. */
export type SplitParameters = {
    nPeriods: number;
    nSplits: number;
    stride: number;
};

/** The backtest defaults Chap Core ships with (default_settings in chap_core/database/settings.py). */
export const CHAP_CORE_BACKTEST_DEFAULTS: Record<BacktestPeriodType, SplitParameters> = {
    MONTH: { nPeriods: 3, nSplits: 7, stride: 1 },
    WEEK: { nPeriods: 12, nSplits: 7, stride: 4 },
};

export type BacktestGridParameters = SplitParameters & {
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
    /** Index of the last period the model used at this split was trained on. Later periods it only reads as input. */
    trainedUpTo: number;
};

export type BacktestLayout = {
    /** How many periods at the end of the data the forecasts cover. */
    windowLength: number;
    /** Index of the first now-point. The first training uses the periods up to and including it. */
    trainEnd: number;
    splits: BacktestSplit[];
};

/** The periods the forecasts cover, counted back from the end of the data: forecast periods + (splits − 1) × step. */
export const backtestWindowLength = ({ nPeriods, nSplits, stride }: SplitParameters) =>
    nPeriods + (nSplits - 1) * stride;

/**
 * The fewest periods of data these parameters need: every forecast, plus one period to train on before the first.
 * The same rule as the New evaluation form (getMinimumEvaluationPeriods), see backtestLayout.test.ts.
 */
export const minimumPeriods = (parameters: SplitParameters) => backtestWindowLength(parameters) + 1;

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
    let trainedUpTo = trainEnd;
    const splits = Array.from({ length: nSplits }, (_, index) => {
        const point = trainEnd + index * stride;
        const trains = retrainAt.has(index);
        // A later training run uses all the data up to its split; the splits after it keep that model.
        if (trains) trainedUpTo = point;
        return { point, first: point + 1, last: point + nPeriods, trains, trainedUpTo };
    });
    return { windowLength, trainEnd, splits };
};

/** The most splits that forecast one and the same period. More than 1 means the forecasts overlap. */
export const maxForecastsPerPeriod = ({ nPeriods, nSplits, stride }: SplitParameters) =>
    Math.min(nSplits, Math.ceil(nPeriods / stride));

/** Made-up periods counted back from the last one: months, or weeks numbered 1 to 52 in every year. */
export const makePeriods = (periodType: BacktestPeriodType, count: number, last: { year: number; period: number }) => {
    const perYear = periodType === 'MONTH' ? 12 : 52;
    return Array.from({ length: count }, (_, index) => {
        const back = count - 1 - index;
        const zeroBased = last.year * perYear + (last.period - 1) - back;
        return { year: Math.floor(zeroBased / perYear), period: (zeroBased % perYear) + 1 };
    });
};
