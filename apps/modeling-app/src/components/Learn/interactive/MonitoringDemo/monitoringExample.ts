export type Scenario = 'holds' | 'drifts';

/** One scored run. Value is the improvement over the baseline: 0.2 means 20% better, negative means worse. */
export type DemoPoint = { index: number; value: number; nObserved: number };

export type MonitoringExample = {
    splits: DemoPoint[];
    evaluationAverage: number;
    runs: DemoPoint[];
    trend: DemoPoint[];
};

// Made-up improvements over a baseline, not results from any real model.
const SPLITS = [0.22, 0.12, 0.27, 0.18, 0.24, 0.15];
const SPLIT_FORECASTS = 36;
const RUN_NOISE = [0.04, -0.06, 0.05, -0.02, 0.07, -0.05, 0.03, -0.03];
// The newest runs have had fewer of their forecasts come true yet, so fewer are scored.
const RUN_FORECASTS = [36, 36, 36, 36, 36, 36, 24, 12];
const HOLDS_LEVEL = 0.17;
const DRIFT_FROM = 0.16;
const DRIFT_TO = -0.35;

export const mean = (values: number[]) => (
    values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0
);

/** Every run so far pooled, weighted by how many forecasts each had scored: steadier than single runs. */
export const runningTrend = (runs: DemoPoint[]): DemoPoint[] => {
    let weighted = 0;
    let count = 0;
    return runs.map((run) => {
        weighted += run.value * run.nObserved;
        count += run.nObserved;
        return { index: run.index, value: count ? weighted / count : 0, nObserved: count };
    });
};

const round = (value: number) => Math.round(value * 1000) / 1000;

export const makeMonitoringExample = (scenario: Scenario): MonitoringExample => {
    const splits = SPLITS.map((value, index) => ({ index, value, nObserved: SPLIT_FORECASTS }));
    const last = RUN_NOISE.length - 1;
    const runs = RUN_NOISE.map((noise, i) => {
        const level = scenario === 'holds'
            ? HOLDS_LEVEL
            : DRIFT_FROM + ((DRIFT_TO - DRIFT_FROM) * i) / last;
        return { index: splits.length + i, value: round(level + noise), nObserved: RUN_FORECASTS[i] };
    });
    return {
        splits,
        evaluationAverage: round(mean(SPLITS)),
        runs,
        trend: runningTrend(runs),
    };
};

/** A symmetric axis limit, rounded up to the step, that keeps every value and some room in view. */
export const symmetricExtent = (values: number[], step = 0.1) => {
    const largest = Math.max(0, ...values.map(Math.abs));
    return Math.max(step, Math.ceil((largest * 1.15) / step) * step);
};
