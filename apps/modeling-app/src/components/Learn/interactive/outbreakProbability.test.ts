import { describe, expect, it } from 'vitest';
import { DEFAULT_OUTBREAK_PROBABILITY, OUTBREAK_PROBABILITY_OPTIONS } from '../../../../../../packages/ui/src/utils/outbreakAlerts';
import { DEFAULT_PROBABILITY, PROBABILITY_OPTIONS } from './outbreakProbability';

describe('outbreak probability', () => {
    it('offers the same choices and default as the app', () => {
        expect(PROBABILITY_OPTIONS).toEqual(OUTBREAK_PROBABILITY_OPTIONS);
        expect(DEFAULT_PROBABILITY).toBe(DEFAULT_OUTBREAK_PROBABILITY);
    });
});
