import { compareVersions, isVersionCompatible } from '@/utils/compareVersions';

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
