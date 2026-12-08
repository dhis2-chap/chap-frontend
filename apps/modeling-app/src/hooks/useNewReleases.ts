import { useConfig, useDataEngine } from '@dhis2/app-runtime';
import { useChapStatus, useRoute } from '@dhis2-chap/ui';
import { useQuery } from '@tanstack/react-query';
import { getLatestCompatibleVersion, getNewerRelease } from '../utils/compareVersions';
import { useAuthority } from './useAuthority';

// The `id` in d2.config.js: the Modeling App's id on the App Hub.
const APP_HUB_ID = 'a29851f9-82a7-4ecd-8b2c-58e0f220bc75';

type AppHubVersion = {
    version: string;
    channel: string;
    minDhisVersion?: string;
};

type AppHubResponse = {
    app: { versions: AppHubVersion[] };
};

// App Management offers the same version, through the same App Hub proxy in DHIS2.
const useLatestAppVersion = () => {
    const engine = useDataEngine();
    const { systemInfo } = useConfig();

    return useQuery({
        queryKey: ['appHub', APP_HUB_ID],
        queryFn: async () => {
            const { app } = await engine.query({
                app: { resource: 'appHub/v1/apps', id: APP_HUB_ID },
            }) as AppHubResponse;
            return getLatestCompatibleVersion(app.versions, systemInfo?.version);
        },
        staleTime: Infinity,
        // DHIS2 without internet access cannot reach the App Hub: there is simply nothing to show.
        retry: false,
    }).data;
};

const useLatestChapCoreVersion = () => useQuery({
    queryKey: ['latestRelease', 'chap-core'],
    queryFn: async () => {
        // Pre-releases are never "latest".
        const response = await fetch('https://api.github.com/repos/dhis2-chap/chap-core/releases/latest');
        if (!response.ok) {
            throw new Error(`GitHub responded ${response.status}`);
        }
        const { tag_name: tag, html_url: url } = await response.json();
        return { version: tag.replace(/^v/, ''), url };
    },
    // GitHub allows 60 requests an hour without a token.
    staleTime: Infinity,
    retry: false,
}).data;

export const useNewReleases = () => {
    const { appVersion, baseUrl } = useConfig();
    const { route } = useRoute();
    const { status } = useChapStatus({ route });
    const latestAppVersion = useLatestAppVersion();
    const latestChapCoreVersion = useLatestChapCoreVersion();
    // Training build: only a superuser can act on an update, so others are not shown it.
    const { isSuperUser } = useAuthority();

    if (!isSuperUser) {
        return { modelingApp: undefined, chapCore: undefined };
    }

    return {
        modelingApp: getNewerRelease(appVersion?.full, latestAppVersion && {
            version: latestAppVersion.version,
            // DHIS2 2.42 and later redirect this to App Management in the global shell, keeping the hash.
            url: `${baseUrl}/dhis-web-app-management/index.html#/app/${APP_HUB_ID}`,
        }),
        chapCore: getNewerRelease(status?.chap_core_version, latestChapCoreVersion),
    };
};
