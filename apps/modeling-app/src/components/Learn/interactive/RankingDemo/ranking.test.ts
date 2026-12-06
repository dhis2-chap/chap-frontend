import { describe, expect, it } from 'vitest';
import { DEMO_DISTRICTS, ranks, scoreDistricts, spearman } from './ranking';

describe('ranking', () => {
    it('ranks the highest value first and shares ties', () => {
        expect(ranks([10, 30, 20])).toEqual([3, 1, 2]);
        expect(ranks([5, 5, 1])).toEqual([1.5, 1.5, 3]);
    });

    it('gives 1 for the same order, -1 for the reverse and NaN without variation', () => {
        expect(spearman([1, 2, 3], [10, 20, 30])).toBeCloseTo(1);
        expect(spearman([1, 2, 3], [30, 20, 10])).toBeCloseTo(-1);
        expect(spearman([1, 1, 1], [1, 2, 3])).toBeNaN();
        expect(spearman([1], [1])).toBeNaN();
    });

    it('ranks the demo districts perfectly at any forecast size, while the miss in cases changes', () => {
        const low = scoreDistricts(DEMO_DISTRICTS, 1, 'same');
        const high = scoreDistricts(DEMO_DISTRICTS, 1.4, 'same');
        expect(low.ranking).toBeCloseTo(1);
        expect(high.ranking).toBeCloseTo(1);
        expect(low.mae).toBeCloseTo(569 / 6);
        expect(high.mae).toBeLessThan(low.mae);
    });

    it('drops a little when two neighbours swap and a lot when the top swaps with a low one', () => {
        const neighbours = scoreDistricts(DEMO_DISTRICTS, 1, 'neighbours');
        const far = scoreDistricts(DEMO_DISTRICTS, 1, 'far');
        expect(neighbours.ranking).toBeCloseTo(1 - (6 * 2) / (6 * 35));
        expect(far.ranking).toBeCloseTo(1 - (6 * 32) / (6 * 35));
    });

    it('lists the districts by reported incidence, highest first', () => {
        const { districts } = scoreDistricts(DEMO_DISTRICTS, 1, 'same');
        expect(districts.map(district => district.id)).toEqual(['D', 'B', 'F', 'A', 'C', 'E']);
        expect(districts[0].reportedIncidence).toBeCloseTo(45);
    });
});
