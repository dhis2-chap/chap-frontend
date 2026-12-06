import { useConfig } from '@dhis2/app-runtime';
import { useChapStatus, useRoute } from '@dhis2-chap/ui';
import { useQuery } from '@tanstack/react-query';
import { getNewerRelease } from '../utils/compareVersions';

type Release = {
    version: string;
    url: string;
};

const fetchLatestRelease = async (repo: string): Promise<Release> => {
    // Pre-releases, such as the latest main build, are never "latest".
    const response = await fetch(`https://api.github.com/repos/dhis2-chap/${repo}/releases/latest`);
    if (!response.ok) {
        throw new Error(`GitHub responded ${response.status}`);
    }
    const { tag_name: tag, html_url: url } = await response.json();
    return { version: tag.replace(/^v/, ''), url };
};

const useLatestRelease = (repo: string) => useQuery({
    queryKey: ['latestRelease', repo],
    queryFn: () => fetchLatestRelease(repo),
    // Releases come out every week or two, and GitHub allows 60 requests an hour.
    staleTime: Infinity,
    // Without internet access there is simply nothing to show.
    retry: false,
}).data;

export const useNewReleases = () => {
    const { appVersion } = useConfig();
    const { route } = useRoute();
    const { status } = useChapStatus({ route });

    return {
        modelingApp: getNewerRelease(appVersion?.full, useLatestRelease('chap-frontend')),
        chapCore: getNewerRelease(status?.chap_core_version, useLatestRelease('chap-core')),
    };
};
