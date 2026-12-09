import { describe, expect, it } from 'vitest';
import * as app from '@/utils/compareVersions';
import { compareVersions, getVersionSteps, hasFeature, isVersionCompatible } from './versionFeatures';

const features = [
    { id: 'benchmarks', minVersion: '2.4.0' },
    { id: 'tuning', minVersion: '2.9.0' },
    { id: 'monitoring', minVersion: '2.6.0' },
    { id: 'outbreak', minVersion: '2.6.0' },
    { id: 'old', minVersion: '1.1.5' },
];

describe('hasFeature', () => {
    it('includes the version that adds the feature', () => {
        expect(hasFeature('2.9.0', { id: 'tuning', minVersion: '2.9.0' })).toBe(true);
        expect(hasFeature('2.8.3', { id: 'tuning', minVersion: '2.9.0' })).toBe(false);
    });
});

describe('getVersionSteps', () => {
    it('lists each version that adds a feature once, oldest first', () => {
        expect(getVersionSteps(features)).toEqual(['1.1.5', '2.4.0', '2.6.0', '2.9.0']);
    });

    it('starts at the oldest supported version and drops older ones', () => {
        expect(getVersionSteps(features, '2.3.0')).toEqual(['2.3.0', '2.4.0', '2.6.0', '2.9.0']);
    });

    it('adds extra versions in their place, also older than the oldest supported one', () => {
        expect(getVersionSteps(features, '2.3.0', ['2.7.1', undefined, '2.2.0', '2.6.0']))
            .toEqual(['2.2.0', '2.3.0', '2.4.0', '2.6.0', '2.7.1', '2.9.0']);
    });

    it('returns no versions for no features and no extras', () => {
        expect(getVersionSteps([])).toEqual([]);
    });
});

describe('compareVersions', () => {
    it('agrees with the app', () => {
        const pairs: [string, string][] = [
            ['2.9.0', '2.9.0'], ['2.10.0', '2.9.1'], ['1.1.5', '2.0'], ['2.6', '2.6.0'], ['3.0.0', '2.99.99'],
        ];
        for (const [a, b] of pairs) {
            expect(Math.sign(compareVersions(a, b))).toBe(app.compareVersions(a, b));
            expect(isVersionCompatible(a, b)).toBe(app.isVersionCompatible(a, b));
        }
    });
});
