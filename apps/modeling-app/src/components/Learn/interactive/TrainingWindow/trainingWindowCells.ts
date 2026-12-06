export type CellKind = 'training' | 'prediction' | 'unused' | 'notCompleted';

export type WindowOptions = {
    /** Number of periods shown, starting at the training start period. */
    total: number;
    /** Index of the last training period, counted from the training start. */
    lastTraining: number;
    /** How many periods each run forecasts. */
    horizon: number;
    /** Index of the last completed period. Later periods are still under way or in the future. */
    lastCompleted: number;
};

/** What each period is used for in one prediction run. */
export const windowCells = ({ total, lastTraining, horizon, lastCompleted }: WindowOptions): CellKind[] => (
    Array.from({ length: total }, (_, index) => {
        if (index <= lastTraining) return 'training';
        if (index <= lastTraining + horizon) return 'prediction';
        if (index > lastCompleted) return 'notCompleted';
        return 'unused';
    })
);

/** First and last index of a kind, or undefined when no period has it. */
export const rangeOf = (cells: CellKind[], kind: CellKind) => {
    const first = cells.indexOf(kind);
    if (first === -1) return undefined;
    return { first, last: cells.lastIndexOf(kind) };
};
