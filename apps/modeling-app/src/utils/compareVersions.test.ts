import { describe, expect, it } from 'vitest';
import { getLatestCompatibleVersion, getNewerRelease } from './compareVersions';

describe('getLatestCompatibleVersion', () => {
    it('picks the newest stable version this DHIS2 version can run', () => {
        const versions = [
            { version: '7.9.0', channel: 'stable', minDhisVersion: '2.40' },
            { version: '7.12.0', channel: 'development', minDhisVersion: '2.40' },
            { version: '7.11.0', channel: 'stable', minDhisVersion: '2.43' },
        ];

        expect(getLatestCompatibleVersion(versions, '2.42.7.1')?.version).toBe('7.9.0');
        expect(getLatestCompatibleVersion(versions, '2.43.0')?.version).toBe('7.11.0');
    });
});

const release = { version: '7.10.0', url: 'https://github.com/dhis2-chap/chap-frontend/releases/tag/v7.10.0' };

describe('getNewerRelease', () => {
    it('offers a release newer than the running version', () => {
        expect(getNewerRelease('7.9.2', release)).toEqual({ ...release, currentVersion: '7.9.2' });
    });

    it('offers nothing when the running version is the same or newer, or unknown', () => {
        expect(getNewerRelease('7.10.0', release)).toBeUndefined();
        expect(getNewerRelease('7.11.0', release)).toBeUndefined();
        expect(getNewerRelease(undefined, release)).toBeUndefined();
    });
});
