import { describe, expect, it } from 'vitest';
import { groupIntoPhases, moveIndex, numberSteps } from './flowLayout';

describe('groupIntoPhases', () => {
    it('groups consecutive steps of the same phase and keeps their index', () => {
        const groups = groupIntoPhases([
            { id: 'a', phase: 'Data' },
            { id: 'b', phase: 'Data' },
            { id: 'c', phase: 'Predict' },
        ]);
        expect(groups.map(group => group.phase)).toEqual(['Data', 'Predict']);
        expect(groups[0].items.map(item => item.index)).toEqual([0, 1]);
        expect(groups[1].items.map(item => item.step.id)).toEqual(['c']);
    });

    it('starts a new group when a phase comes back later', () => {
        const groups = groupIntoPhases([{ phase: 'A' }, { phase: 'B' }, { phase: 'A' }]);
        expect(groups.map(group => group.phase)).toEqual(['A', 'B', 'A']);
    });

    it('puts steps without a phase in one group', () => {
        const groups = groupIntoPhases([{}, {}]);
        expect(groups).toHaveLength(1);
        expect(groups[0].items).toHaveLength(2);
    });

    it('returns no groups for no steps', () => {
        expect(groupIntoPhases([])).toEqual([]);
    });
});

describe('numberSteps', () => {
    it('numbers the steps in order', () => {
        expect(numberSteps([{}, {}, {}])).toEqual({ numbers: [1, 2, 3], total: 3 });
    });

    it('leaves a result step out of the numbers and the count', () => {
        expect(numberSteps([{}, {}, {}, { isResult: true }])).toEqual({ numbers: [1, 2, 3, undefined], total: 3 });
    });

    it('returns no numbers for no steps', () => {
        expect(numberSteps([])).toEqual({ numbers: [], total: 0 });
    });
});

describe('moveIndex', () => {
    it('moves one step and stops at the ends', () => {
        expect(moveIndex(0, 'ArrowRight', 3)).toBe(1);
        expect(moveIndex(2, 'ArrowDown', 3)).toBe(2);
        expect(moveIndex(1, 'ArrowLeft', 3)).toBe(0);
        expect(moveIndex(0, 'ArrowUp', 3)).toBe(0);
    });

    it('jumps to the first and last step', () => {
        expect(moveIndex(1, 'Home', 5)).toBe(0);
        expect(moveIndex(1, 'End', 5)).toBe(4);
    });

    it('ignores other keys and empty flows', () => {
        expect(moveIndex(1, 'Enter', 5)).toBeUndefined();
        expect(moveIndex(0, 'ArrowRight', 0)).toBeUndefined();
    });
});
