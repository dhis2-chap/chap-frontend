import { describe, expect, it } from 'vitest';
import { ITEMS, STAGES, isFixedAt, splitItems } from './stages';

describe('modelStages', () => {
    it('leaves the user options and extra covariates open in the modeling package', () => {
        const { fixed, open } = splitItems('package');
        expect(fixed).toEqual(['method', 'requiredCovariate']);
        expect(open).toContain('lag');
        expect(open).toContain('extraCovariate');
    });

    it('settles every choice in the configured model, but not what it learns', () => {
        expect(isFixedAt('lag', 'configured')).toBe(true);
        expect(isFixedAt('extraCovariate', 'configured')).toBe(true);
        expect(isFixedAt('learnedEffects', 'configured')).toBe(false);
        expect(isFixedAt('learnedEffects', 'trained')).toBe(true);
    });

    it('has nothing open once there is a forecast', () => {
        expect(splitItems('forecast')).toEqual({ fixed: [...ITEMS], open: [] });
    });

    it('only ever settles more at each later stage', () => {
        const fixedCounts = STAGES.map(stage => splitItems(stage).fixed.length);
        expect([...fixedCounts].sort((a, b) => a - b)).toEqual(fixedCounts);
        STAGES.forEach((stage) => {
            const { fixed, open } = splitItems(stage);
            expect(fixed.length + open.length).toBe(ITEMS.length);
        });
    });
});
