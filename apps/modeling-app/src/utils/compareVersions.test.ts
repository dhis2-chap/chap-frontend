import { describe, expect, it } from 'vitest';
import { getNewerRelease } from './compareVersions';

const release = { version: '7.10.0', url: 'https://github.com/dhis2-chap/chap-frontend/releases/tag/v7.10.0' };

describe('getNewerRelease', () => {
    it('offers a release newer than the running version', () => {
        expect(getNewerRelease('7.9.2', release)).toBe(release);
    });

    it('offers nothing when the running version is the same or newer, or unknown', () => {
        expect(getNewerRelease('7.10.0', release)).toBeUndefined();
        expect(getNewerRelease('7.11.0', release)).toBeUndefined();
        expect(getNewerRelease(undefined, release)).toBeUndefined();
    });
});
