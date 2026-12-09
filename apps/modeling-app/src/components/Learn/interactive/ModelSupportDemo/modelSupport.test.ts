import { describe, expect, it } from 'vitest';
import { getSupport } from './modelSupport';

const models = [
    { name: 'Default', reads: ['rainfall', 'mean_temperature'] },
    { name: 'With humidity', reads: ['rainfall', 'mean_temperature', 'humidity'] },
    { name: 'Seasonal median', reads: [] },
];

describe('getSupport', () => {
    it('lets a model run when every column it reads is there', () => {
        const support = getSupport(models, ['rainfall', 'mean_temperature']);
        expect(support.rows.map(row => row.missing)).toEqual([[], ['humidity'], []]);
        expect(support.supportedCount).toBe(2);
    });

    it('matches names exactly, so a capital letter does not count', () => {
        const support = getSupport(models, ['Rainfall', 'mean_temperature']);
        expect(support.rows[0].missing).toEqual(['rainfall']);
        expect(support.rows[1].missing).toEqual(['rainfall', 'humidity']);
        expect(support.supportedCount).toBe(1);
    });

    it('ignores columns no model reads', () => {
        expect(getSupport(models, ['rainfall', 'mean_temperature', 'humidity', 'wind']).supportedCount).toBe(3);
    });

    it('always lets a model that reads no columns run', () => {
        expect(getSupport(models, []).rows[2].missing).toEqual([]);
    });
});
