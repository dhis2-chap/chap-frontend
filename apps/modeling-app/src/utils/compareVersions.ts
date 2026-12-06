/**
 * Compares two version strings in the format "major.minor.patch".
 * Returns -1 if version1 is less than version2, 1 if version1 is greater than version2, and 0 if they are equal.
 *
 * @param {string} version1 - The first version string to compare.
 * @param {string} version2 - The second version string to compare.
 * @returns {number} - Comparison result: -1, 0, or 1.
 */
export const compareVersions = (version1: string, version2: string): number => {
    const v1Parts = version1.split('.').map(Number);
    const v2Parts = version2.split('.').map(Number);

    const maxLength = Math.max(v1Parts.length, v2Parts.length);

    for (let i = 0; i < maxLength; i++) {
        const part1 = v1Parts[i] || 0;
        const part2 = v2Parts[i] || 0;

        if (part1 < part2) {
            return -1;
        } else if (part1 > part2) {
            return 1;
        }
    }

    return 0;
};

export const isVersionCompatible = (
    version: string,
    minimumVersion: string,
): boolean => {
    return compareVersions(version, minimumVersion) >= 0;
};

/** The newest stable App Hub version that runs on this DHIS2 version, as App Management picks it. */
export const getLatestCompatibleVersion = <T extends { version: string; channel: string; minDhisVersion?: string }>(
    versions: T[],
    dhisVersion: string | undefined,
): T | undefined =>
    versions
        .filter(({ channel, minDhisVersion }) =>
            channel === 'stable' && (!dhisVersion || !minDhisVersion || compareVersions(dhisVersion, minDhisVersion) >= 0))
        .reduce<T | undefined>((latest, version) =>
            !latest || compareVersions(version.version, latest.version) > 0 ? version : latest, undefined);

// A suffix such as `.dev0` or `rc1` marks a build before that release.
const isPreRelease = (version: string) => /[a-z]/i.test(version);

export const getNewerRelease = <T extends { version: string }>(
    currentVersion: string | undefined,
    release: T | undefined,
): T | undefined => {
    if (!currentVersion || !release) {
        return undefined;
    }
    const comparison = compareVersions(release.version, currentVersion);
    return comparison > 0 || (comparison === 0 && isPreRelease(currentVersion)) ? release : undefined;
};
