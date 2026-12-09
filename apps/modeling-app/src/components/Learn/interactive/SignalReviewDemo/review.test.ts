import { describe, expect, it } from 'vitest';
import { applyReview, countReview, groupByOrgUnit, makeSignals } from './review';

const signals = makeSignals(['A', 'B', 'C']);

describe('applyReview', () => {
    it('approves every pending signal of the organisation unit and records the reviewer', () => {
        const reviewed = applyReview(signals, 'A', 'approved', 'admin');
        expect(reviewed.filter(signal => signal.orgUnit === 'A').map(signal => [signal.status, signal.reviewedBy]))
            .toEqual([['approved', 'admin'], ['approved', 'admin']]);
        expect(reviewed.filter(signal => signal.orgUnit !== 'A').every(signal => signal.status === 'pending')).toBe(true);
    });

    it('never overturns an earlier decision with a new one', () => {
        const declined = applyReview(signals, 'B', 'declined', 'first');
        const again = applyReview(declined, 'B', 'approved', 'second');
        expect(again.find(signal => signal.orgUnit === 'B')).toMatchObject({ status: 'declined', reviewedBy: 'first' });
    });

    it('resets every signal of the organisation unit to pending and clears the reviewer', () => {
        const reset = applyReview(applyReview(signals, 'A', 'declined', 'admin'), 'A', 'pending', 'admin');
        expect(reset.filter(signal => signal.orgUnit === 'A').every(signal => signal.status === 'pending' && !signal.reviewedBy)).toBe(true);
    });
});

describe('countReview and groupByOrgUnit', () => {
    it('counts the signals awaiting review', () => {
        const reviewed = applyReview(applyReview(signals, 'A', 'approved', 'x'), 'C', 'declined', 'x');
        expect(countReview(reviewed)).toEqual({ pending: 1, approved: 2, declined: 1, total: 4 });
    });

    it('gives one row per organisation unit', () => {
        const groups = groupByOrgUnit(signals);
        expect(groups.map(group => [group.orgUnit, group.signals.length])).toEqual([['A', 2], ['B', 1], ['C', 1]]);
    });
});
