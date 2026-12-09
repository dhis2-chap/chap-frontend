import { describe, expect, it } from 'vitest';
import {
    DEMO_PERIODS,
    countConfusion,
    outcomeOf,
    ppv,
    raisesSignal,
    sensitivity,
    specificity,
} from './confusionMatrix';

describe('confusionMatrix', () => {
    it('raises a signal when the probability reaches the minimum', () => {
        expect(raisesSignal({ outbreak: true, probability: 0.55 }, 0.55)).toBe(true);
        expect(raisesSignal({ outbreak: true, probability: 0.5 }, 0.55)).toBe(false);
    });

    it('names each outcome', () => {
        expect(outcomeOf({ outbreak: true, probability: 0.9 }, 0.5)).toBe('tp');
        expect(outcomeOf({ outbreak: true, probability: 0.1 }, 0.5)).toBe('fn');
        expect(outcomeOf({ outbreak: false, probability: 0.9 }, 0.5)).toBe('fp');
        expect(outcomeOf({ outbreak: false, probability: 0.1 }, 0.5)).toBe('tn');
    });

    it('counts the demo months at a minimum probability of 50%', () => {
        const counts = countConfusion(DEMO_PERIODS, 0.5);
        expect(counts).toEqual({ tp: 3, fp: 1, fn: 1, tn: 7 });
        expect(sensitivity(counts)).toBe(0.75);
        expect(ppv(counts)).toBe(0.75);
        expect(specificity(counts)).toBe(7 / 8);
    });

    it('trades missed outbreaks for false alarms as the minimum drops', () => {
        const low = countConfusion(DEMO_PERIODS, 0.25);
        const high = countConfusion(DEMO_PERIODS, 0.75);
        expect(low).toEqual({ tp: 4, fp: 3, fn: 0, tn: 5 });
        expect(high).toEqual({ tp: 2, fp: 0, fn: 2, tn: 8 });
        expect(sensitivity(low)).toBe(1);
        expect(ppv(high)).toBe(1);
    });

    it('leaves a metric undefined when nothing is counted', () => {
        const none = countConfusion(DEMO_PERIODS, 0.95);
        expect(none.tp + none.fp).toBe(0);
        expect(ppv(none)).toBeUndefined();
        expect(sensitivity(countConfusion([], 0.5))).toBeUndefined();
    });
});
