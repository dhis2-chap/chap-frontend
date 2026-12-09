/**
 * Compares two major.minor.patch versions: below 0 when a is older, 0 when they are equal, above 0 when a is newer.
 * The same as the app's utils/compareVersions, kept here so the illustration has no app imports (see the test).
 */
export const compareVersions = (a: string, b: string): number => {
    const aParts = a.split('.').map(Number);
    const bParts = b.split('.').map(Number);
    for (let index = 0; index < Math.max(aParts.length, bParts.length); index++) {
        const difference = (aParts[index] || 0) - (bParts[index] || 0);
        if (difference !== 0) return Math.sign(difference);
    }
    return 0;
};

export const isVersionCompatible = (version: string, minimumVersion: string) => compareVersions(version, minimumVersion) >= 0;

export type VersionedFeature = {
    id: string;
    /** The oldest Chap Core version with the feature, as major.minor.patch. */
    minVersion: string;
};

export const hasFeature = (version: string, feature: VersionedFeature) => isVersionCompatible(version, feature.minVersion);

/**
 * The versions worth choosing between: the oldest supported version, if given, every version
 * that adds a feature and the extra versions given, such as the one the reader runs.
 * Oldest first and without repeats. Feature versions older than the oldest supported one are left out.
 */
export const getVersionSteps = (
    features: VersionedFeature[],
    oldestSupported?: string,
    extraVersions: (string | undefined)[] = [],
): string[] => {
    const featureVersions = [...(oldestSupported ? [oldestSupported] : []), ...features.map(feature => feature.minVersion)]
        .filter(version => !oldestSupported || isVersionCompatible(version, oldestSupported));
    const extras = extraVersions.filter((version): version is string => !!version);
    return [...new Set([...featureVersions, ...extras])].sort(compareVersions);
};
