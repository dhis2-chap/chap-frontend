import { describe, expect, it } from 'vitest';
import { getMinimumSelectionBiasSplits } from './selectionBiasSplits';

describe('getMinimumSelectionBiasSplits', () => {
    it('gives the minimums Chap Core documents for one to three forecast periods', () => {
        // crud.py, selection-bias endpoint: "20 with three horizon distances and 9 with two, against 4 with one".
        expect([1, 2, 3].map(getMinimumSelectionBiasSplits)).toEqual([4, 9, 20]);
    });

    it('falls back to 12 splits a forecast period beyond the table', () => {
        expect(getMinimumSelectionBiasSplits(60)).toBe(720);
    });
});
