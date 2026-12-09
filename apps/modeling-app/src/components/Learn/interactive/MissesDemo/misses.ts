/*
 * MAE and RMSE of a list of misses (absolute errors of the median forecast), as Chap Core aggregates them:
 * MAE with the mean, RMSE with the root of the mean square (chap_core/assessment/metrics/base.py, AggregationOp).
 */

export const meanAbsoluteError = (misses: number[]) =>
    misses.length ? misses.reduce((sum, miss) => sum + Math.abs(miss), 0) / misses.length : Number.NaN;

export const rootMeanSquareError = (misses: number[]) =>
    misses.length ? Math.sqrt(misses.reduce((sum, miss) => sum + miss * miss, 0) / misses.length) : Number.NaN;

/** True when every miss is the same size, ignoring the sign: then RMSE equals MAE. */
export const allSameSize = (misses: number[]) => misses.every(miss => Math.abs(miss) === Math.abs(misses[0]));
