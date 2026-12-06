import { describe, expect, it } from 'vitest';
import { CHAP_CORE_BACKTEST_DEFAULTS, getHistoryTimeline } from './historyTimeline';

const { MONTH: MONTHLY, WEEK: WEEKLY } = CHAP_CORE_BACKTEST_DEFAULTS;

// The split layout itself is tested in BacktestGrid/backtestLayout.test.ts.
describe('getHistoryTimeline', () => {
    it('uses the minimum of the evaluation form', () => {
        expect(getHistoryTimeline('MONTH', 24, MONTHLY).minimum).toBe(10);
        expect(getHistoryTimeline('WEEK', 104, WEEKLY).minimum).toBe(37);
    });

    it('fits the splits exactly at the minimum, with one training period', () => {
        const timeline = getHistoryTimeline('MONTH', 10, MONTHLY);
        expect(timeline.hasEnoughHistory).toBe(true);
        expect(timeline.trainingPeriods).toBe(1);
        expect(timeline.testedPeriods).toBe(9);
        expect(timeline.splits).toHaveLength(7);
    });

    it('trains only at the first split', () => {
        const timeline = getHistoryTimeline('MONTH', 36, MONTHLY);
        expect(timeline.splits.map(split => split.trains)).toEqual([true, false, false, false, false, false, false]);
    });

    it('has no splits when the data is too short', () => {
        const timeline = getHistoryTimeline('MONTH', 9, MONTHLY);
        expect(timeline.isValid).toBe(true);
        expect(timeline.hasEnoughHistory).toBe(false);
        expect(timeline.splits).toEqual([]);
        expect(timeline.minimum).toBe(10);
    });

    it('is invalid while a parameter is not a whole number above zero', () => {
        const timeline = getHistoryTimeline('MONTH', 24, { ...MONTHLY, nSplits: 0 });
        expect(timeline.isValid).toBe(false);
        expect(timeline.minimum).toBeUndefined();
    });

    it('is invalid, not too short, while the length of the data is not a whole number above zero', () => {
        for (const dataPeriods of [24.5, 0, -5, Number.NaN]) {
            const timeline = getHistoryTimeline('MONTH', dataPeriods, MONTHLY);
            expect(timeline.isValid).toBe(false);
            expect(timeline.hasEnoughHistory).toBe(false);
        }
    });
});
