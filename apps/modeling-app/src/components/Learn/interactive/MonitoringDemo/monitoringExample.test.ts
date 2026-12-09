import { describe, expect, it } from 'vitest';
import { makeMonitoringExample, mean, runningTrend, symmetricExtent } from './monitoringExample';

describe('runningTrend', () => {
    it('pools every run so far, weighted by the forecasts scored', () => {
        const trend = runningTrend([
            { index: 0, value: 0.2, nObserved: 10 },
            { index: 1, value: -0.1, nObserved: 30 },
        ]);
        expect(trend[0].value).toBeCloseTo(0.2);
        expect(trend[1].value).toBeCloseTo((0.2 * 10 - 0.1 * 30) / 40);
        expect(trend[1].nObserved).toBe(40);
    });

    it('is empty without runs', () => {
        expect(runningTrend([])).toEqual([]);
    });
});

describe('makeMonitoringExample', () => {
    it('places the prediction runs after the evaluation splits', () => {
        const { splits, runs } = makeMonitoringExample('holds');
        expect(runs[0].index).toBe(splits.length);
        expect(runs.map(run => run.index)).toEqual(runs.map((_, i) => splits.length + i));
    });

    it('uses the mean of the splits as the evaluation average', () => {
        const { splits, evaluationAverage } = makeMonitoringExample('holds');
        expect(evaluationAverage).toBeCloseTo(mean(splits.map(split => split.value)), 3);
    });

    it('stays better than the baseline when the model holds up', () => {
        const { runs, trend } = makeMonitoringExample('holds');
        expect(runs.every(run => run.value > 0)).toBe(true);
        expect(trend[trend.length - 1].value).toBeGreaterThan(0.1);
    });

    it('ends worse than the baseline when the model drifts', () => {
        const { runs, trend, evaluationAverage } = makeMonitoringExample('drifts');
        expect(runs[0].value).toBeGreaterThan(0);
        expect(runs[runs.length - 1].value).toBeLessThan(0);
        expect(trend[trend.length - 1].value).toBeLessThan(evaluationAverage);
    });

    it('lets the trend itself cross zero when the model drifts, not only single runs', () => {
        const { trend } = makeMonitoringExample('drifts');
        expect(trend[0].value).toBeGreaterThan(0);
        expect(trend[trend.length - 1].value).toBeLessThan(0);
    });
});

describe('symmetricExtent', () => {
    it('rounds the largest distance from zero up to the step, with some room', () => {
        expect(symmetricExtent([0.27, -0.21])).toBeCloseTo(0.4);
        expect(symmetricExtent([0.05])).toBeCloseTo(0.1);
        expect(symmetricExtent([])).toBeCloseTo(0.1);
    });
});
