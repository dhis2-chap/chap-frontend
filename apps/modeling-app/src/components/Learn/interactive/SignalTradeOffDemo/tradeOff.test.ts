import { describe, expect, it } from 'vitest';
import { countConfusion } from '../ConfusionMatrixDemo/confusionMatrix';
import { makePastMonths } from './tradeOff';

describe('the made-up backtest', () => {
    const months = makePastMonths();

    it('has three years with six outbreak months', () => {
        expect(months).toHaveLength(36);
        expect(months.filter(month => month.outbreak)).toHaveLength(6);
    });

    it('catches more outbreaks and raises more false alarms as the minimum probability goes down', () => {
        const levels = [0.9, 0.75, 0.5, 0.25, 0.1].map(min => countConfusion(months, min));
        expect(levels.map(counts => counts.tp)).toEqual([1, 2, 3, 5, 6]);
        expect(levels.map(counts => counts.fp)).toEqual([0, 1, 3, 6, 10]);
    });
});
