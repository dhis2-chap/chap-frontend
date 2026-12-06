import { describe, expect, it } from 'vitest';
import { rangeOf, windowCells } from './trainingWindowCells';

describe('windowCells', () => {
    it('trains up to the last training period and forecasts the periods right after it', () => {
        const cells = windowCells({ total: 10, lastTraining: 5, horizon: 3, lastCompleted: 7 });
        expect(cells).toEqual([
            'training', 'training', 'training', 'training', 'training', 'training',
            'prediction', 'prediction', 'prediction',
            'notCompleted',
        ]);
    });

    it('leaves completed periods after the forecast unused', () => {
        const cells = windowCells({ total: 8, lastTraining: 2, horizon: 2, lastCompleted: 6 });
        expect(cells.slice(5)).toEqual(['unused', 'unused', 'notCompleted']);
    });
});

describe('rangeOf', () => {
    it('finds the first and last period of a kind', () => {
        const cells = windowCells({ total: 10, lastTraining: 5, horizon: 3, lastCompleted: 7 });
        expect(rangeOf(cells, 'prediction')).toEqual({ first: 6, last: 8 });
        expect(rangeOf(cells, 'unused')).toBeUndefined();
    });
});
