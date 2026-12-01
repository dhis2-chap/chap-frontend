import { describe, expect, it } from 'vitest';
import type { BacktestRead, BacktestSpecificationSummary, DataSetInfo } from '@dhis2-chap/ui';
import { getCoverageStatus, getGuidedSetupSummary } from './guidedStatus';

const dataset = { id: 1, name: 'Dengue' } as DataSetInfo & { id: number };
const specification = (id: number, datasetId = 1) => ({ id, dataset: { id: datasetId } }) as BacktestSpecificationSummary;
const run = (id: number, specificationId: number, predictionSetupId: number | null = null, datasetId = 1) => (
    { id, specificationId, predictionSetupId, datasetId } as BacktestRead
);

describe('getGuidedSetupSummary', () => {
    // Runs 11 and 13 belong to another setup of the same data, so they never count.
    it.each([
        ['not evaluated before it has backtest parameters of its own', undefined, [run(10, 5)], 0, 'notEvaluated', 'evaluate', [], []],
        ['evaluating while its first models run', specification(5), [run(11, 3)], 2, 'evaluating', 'evaluate', [], []],
        ['ready for a prediction setup with results but none in use', specification(5), [run(10, 5), run(13, 3, 7)], 0, 'readyToChoose', 'model', [10], []],
        ['in use once one of its models has a prediction setup', specification(5), [run(10, 5), run(12, 5, 4)], 0, 'inUse', 'model', [10, 12], [12]],
    ] as const)('is %s', (_, setup, backtests, runningCount, stage, step, runIds, chosenIds) => {
        const summary = getGuidedSetupSummary(dataset, setup, [...backtests], runningCount);

        expect(summary).toMatchObject({ stage, step });
        expect(summary.runs.map(item => item.id)).toEqual(runIds);
        expect(summary.chosenRuns.map(item => item.id)).toEqual(chosenIds);
    });
});

describe('getCoverageStatus', () => {
    it('passes close to the expected share, warns a little below it and fails far below it', () => {
        expect(getCoverageStatus(0.8, 0.8)).toBe('good');
        expect(getCoverageStatus(0.75, 0.8)).toBe('good');
        expect(getCoverageStatus(0.7, 0.8)).toBe('caution');
        expect(getCoverageStatus(0.6, 0.8)).toBe('caution');
        expect(getCoverageStatus(0.55, 0.8)).toBe('bad');
    });
});
