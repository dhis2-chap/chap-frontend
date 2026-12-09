import i18n from '@dhis2/d2-i18n';
import { useChapStatus, useRoute } from '@dhis2-chap/ui';
import chapConfig from '@/chap.json';
import { FEATURE_MIN_VERSIONS } from '@/hooks/useIsFeatureAvailable';
import {
    AppLink,
    ArticleLink,
    Callout,
    Check,
    Choice,
    Code,
    Figure,
    InTheApp,
    KeyPoints,
    List,
    P,
    SubSection,
    Table,
    Terms,
    rich,
} from '../../blocks';
import { ChapVersionFeatures, type ChapVersionFeature } from '../../interactive/ChapVersionFeatures/ChapVersionFeatures';
import type { Definition, Explanation } from '../types';

export const definitions = {
    'chap-core': {
        term: () => i18n.t('chap-core'),
        definition: () => i18n.t('The server behind the Modeling App. It stores the data, runs the models and scores the evaluations.'),
        article: 'chap-connection',
    },
    'route': {
        term: () => i18n.t('Route'),
        definition: () => i18n.t('A DHIS2 setting that forwards requests from an app to another server, here from the Modeling App to chap-core.'),
        article: 'chap-connection',
    },
} satisfies Record<string, Definition>;

/** The features of the app that need a newer Chap Core than the oldest one it works with. Versions come from the feature gates of the app. */
const getVersionedFeatures = (): ChapVersionFeature[] => [
    { id: 'multiModelBacktests', minVersion: FEATURE_MIN_VERSIONS.multiModelBacktests, label: i18n.t('Several models in one evaluation') },
    { id: 'benchmarks', minVersion: FEATURE_MIN_VERSIONS.benchmarks, label: i18n.t('Benchmarks, and the decision support setup built on them') },
    { id: 'backtestParameters', minVersion: FEATURE_MIN_VERSIONS.backtestParameters, label: i18n.t('Backtest parameters on New evaluation') },
    { id: 'backtestTargetColumn', minVersion: FEATURE_MIN_VERSIONS.backtestTargetColumn, label: i18n.t('Target column of an evaluation') },
    { id: 'predictionAlerts', minVersion: FEATURE_MIN_VERSIONS.predictionAlerts, label: i18n.t('Signals raised when a prediction run finishes') },
    { id: 'predictionAlertPolicy', minVersion: FEATURE_MIN_VERSIONS.predictionAlertPolicy, label: i18n.t('The signal policy recorded with each prediction run') },
    { id: 'outbreakMetrics', minVersion: FEATURE_MIN_VERSIONS.outbreakMetrics, label: i18n.t('Outbreak detection on evaluation details') },
    { id: 'predictionMonitoring', minVersion: FEATURE_MIN_VERSIONS.predictionMonitoring, label: i18n.t('Model performance monitoring on prediction setups') },
    { id: 'datasetTargetColumn', minVersion: FEATURE_MIN_VERSIONS.datasetTargetColumn, label: i18n.t('Target column chosen on the dataset') },
    { id: 'datasetMaskedRanges', minVersion: FEATURE_MIN_VERSIONS.datasetMaskedRanges, label: i18n.t('Masked ranges in datasets') },
    { id: 'jobDiagnostics', minVersion: FEATURE_MIN_VERSIONS.jobDiagnostics, label: i18n.t('Download debug info for failed jobs') },
    { id: 'completedJobDiagnostics', minVersion: FEATURE_MIN_VERSIONS.completedJobDiagnostics, label: i18n.t('Download debug info for finished and cancelled jobs') },
    { id: 'hyperparameterTuning', minVersion: FEATURE_MIN_VERSIONS.hyperparameterTuning, label: i18n.t('Tune automatically, for configurations') },
    { id: 'selectionBias', minVersion: FEATURE_MIN_VERSIONS.selectionBias, label: i18n.t('Selection bias estimate under benchmark tables') },
];

/** The version picker, starting at the Chap Core version this app is connected to, when it is known. */
const VersionFeatures = () => {
    const { route } = useRoute();
    const { status } = useChapStatus({ route });
    const currentVersion = status?.chap_core_version;

    return (
        <Figure
            caption={currentVersion
                ? i18n.t('Your chap-core version, {{version}}, is chosen. Choose another to see what it adds.', { version: currentVersion })
                : i18n.t('Choose a chap-core version to see which of these features it has. Chap settings under Settings, General shows your version.')}
        >
            <ChapVersionFeatures
                features={getVersionedFeatures()}
                oldestSupported={chapConfig.minChapVersion}
                currentVersion={currentVersion}
            />
        </Figure>
    );
};

export const explanations = {
    'chap-connection/what-chap-core-does': {
        title: () => i18n.t('What chap-core does'),
        Body: () => (
            <>
                <P>
                    {i18n.t('chap-core runs on a server of its own, outside DHIS2. It keeps the datasets, evaluations, prediction setups and predictions in its database. It runs the models as jobs, scores the evaluations and raises the signals. The Modeling App asks it for all of this and shows the results.')}
                </P>
                <P>
                    {rich(
                        i18n.t('Models run on the Chap server, so a slow evaluation is not a problem with your computer. See <jobs>Jobs</jobs>.'),
                        { jobs: children => <ArticleLink to="jobs">{children}</ArticleLink> },
                    )}
                </P>
            </>
        ),
    },
    'chap-connection/cannot-connect': {
        title: () => i18n.t('When the app cannot connect'),
        Body: () => (
            <>
                <P>
                    {i18n.t('If the app shows Could not connect to Chap, a route exists but chap-core did not answer through it. Check these in order. With no route at all, the app opens Get started instead.')}
                </P>
                <List
                    ordered
                    items={[
                        i18n.t('Is the Chap Core URL right, and does it end with /**?'),
                        i18n.t('Is the Chap server running? Whoever runs it can open {{url}} on the server, or the same path on the CHAP_BIND_ADDRESS address if one is set. It answers healthy when chap-core is up.', {
                            url: 'http://127.0.0.1:8000/health',
                            interpolation: { escapeValue: false },
                        }),
                        i18n.t('Does the server need an API token, and was it accepted?'),
                        i18n.t('Does your user have the F_CHAP_MODELING_APP authority? Only users who have it can use the route the app made. A DHIS2 administrator adds it to your user role in the Users app.'),
                    ]}
                />
            </>
        ),
    },
    'chap-connection/route': {
        title: () => i18n.t('The route to the Chap server'),
        Body: () => (
            <>
                <P>
                    {i18n.t('A DHIS2 route forwards requests from an app to another server, so the browser never talks to chap-core directly. The Modeling App uses the route with the code chap. When you add it from the app, it is named Chap Modeling App and only users with the F_CHAP_MODELING_APP authority can use it.')}
                </P>
                <P>
                    {i18n.t('So to use the Modeling App, a user role needs both the Modeling app and the F_CHAP_MODELING_APP authority. A DHIS2 administrator gives them in the Users app.')}
                </P>
                <P>
                    {i18n.t('To add or edit the route you need the authority to manage routes in DHIS2. Without it, the page says you do not have permission to add or modify routes.')}
                </P>
                <SubSection title={i18n.t('The URL')}>
                    <P>
                        {rich(
                            i18n.t('Enter the address of chap-core in <b>Chap Core URL</b>, ending with a double wildcard, /**, for example {{url}}. The wildcard lets the route forward every path under that address.', {
                                url: 'https://chap.example.org/**',
                                interpolation: { escapeValue: false },
                            }),
                        )}
                    </P>
                    <P>
                        {i18n.t('If saving fails with Route URL is not permitted, DHIS2 does not allow that server yet. The DHIS2 server administrator must add the URL to route.remote_servers_allowed in dhis.conf and restart DHIS2.')}
                    </P>
                </SubSection>
                <SubSection title={i18n.t('The response timeout')}>
                    <P>
                        {i18n.t('A route made by the app waits 30 seconds for an answer. If the timeout is below 10 seconds, the page shows Low response timeout, with a button to increase it to 30 seconds. Too short a timeout makes slow requests fail before they complete.')}
                    </P>
                </SubSection>
                <SubSection title={i18n.t('The API token')}>
                    <P>
                        {i18n.t('Chap API token (optional) is for a Chap server that requires a token. Enter the token that whoever runs chap-core made for the Modeling App, or leave it blank if the server needs none. Every user of the app works through this one token. The app stores it encrypted in DHIS2, which needs DHIS2 2.40.7, 2.41.4, 2.42 or newer. On older versions it cannot set a token.')}
                    </P>
                    <P>
                        {i18n.t('DHIS2 cannot keep an encrypted token when the route is changed. So when you edit a route that has a token, the app asks you to enter the token again, or to remove it.')}
                    </P>
                    <P>
                        {i18n.t('Under Chap settings, Authentication shows whether the server accepted the token. If the server does not report token protection, the page asks you to keep it on a private network or behind a firewall.')}
                    </P>
                    <P>
                        {i18n.t('A token is one shared password. It does not replace keeping chap-core off the public internet. Keep the server on a private network, and use HTTPS when it must be reached from outside.')}
                    </P>
                </SubSection>
                <Callout kind="warning" title={i18n.t('Public access')}>
                    <P>
                        {i18n.t('If the route is shared with all users, the page warns that anyone can use it, which can expose sensitive data. Open Sharing on the route and remove access for All users.')}
                    </P>
                </Callout>
            </>
        ),
    },
    'chap-connection/which-address': {
        title: () => i18n.t('Which address to enter'),
        Body: () => (
            <>
                <P>
                    {i18n.t('DHIS2 calls chap-core from the DHIS2 server, not from your browser. So the address must work from where DHIS2 runs. When DHIS2 runs in Docker, localhost means the DHIS2 container itself, not the computer, so it does not reach chap-core.')}
                </P>
                <Choice
                    label={i18n.t('Where DHIS2 runs')}
                    group="dhis2-host"
                    options={[
                        {
                            id: 'docker-desktop',
                            label: i18n.t('In Docker on the same Mac or Windows computer'),
                            body: (
                                <>
                                    <P>
                                        {i18n.t('Docker Desktop lets a container reach the computer it runs on by the name host.docker.internal. Enter this URL. chap-core needs no change.')}
                                    </P>
                                    <Code>{'http://host.docker.internal:8000/**'}</Code>
                                </>
                            ),
                        },
                        {
                            id: 'docker-linux',
                            label: i18n.t('In Docker on the same Linux computer'),
                            body: (
                                <>
                                    <P>
                                        {i18n.t('On Linux, use the address of the computer on the Docker network, often {{address}}. The first command shows it.', {
                                            address: '172.17.0.1',
                                        })}
                                    </P>
                                    <Code>{'ip -4 addr show docker0'}</Code>
                                    <Code>{'http://172.17.0.1:8000/**'}</Code>
                                    <P>
                                        {rich(i18n.t('chap-core only answers on 127.0.0.1 unless told otherwise. Set <code>CHAP_BIND_ADDRESS</code> to the same address in the .env file of chap-core, then start chap-core again with docker compose up -d, with the same -f files as before.'))}
                                    </P>
                                    <Code file=".env">{'CHAP_BIND_ADDRESS=172.17.0.1'}</Code>
                                </>
                            ),
                        },
                        {
                            id: 'other-server',
                            label: i18n.t('On another server'),
                            body: (
                                <>
                                    <P>
                                        {rich(i18n.t('Use the private address of the Chap server, the one DHIS2 reaches over your internal network, and set <code>CHAP_BIND_ADDRESS</code> to that address on the Chap server. The address {{address}} below is made up.', {
                                            address: '10.0.0.5',
                                        }))}
                                    </P>
                                    <Code>{'http://10.0.0.5:8000/**'}</Code>
                                    <P>
                                        {i18n.t('If DHIS2 can only reach chap-core over the internet, put a reverse proxy with HTTPS in front of chap-core, set an API token and enter the HTTPS address.')}
                                    </P>
                                    <Code>{'https://chap.example.org/**'}</Code>
                                </>
                            ),
                        },
                    ]}
                />
                <Callout kind="warning">
                    <P>
                        {rich(
                            i18n.t('Never set CHAP_BIND_ADDRESS to 0.0.0.0 on a server. <private>Who can reach chap-core</private> explains why.'),
                            { private: children => <ArticleLink to="run-chap-core" section="run-chap-core/keep-it-private">{children}</ArticleLink> },
                        )}
                    </P>
                </Callout>
            </>
        ),
    },
    'chap-connection/token-access': {
        title: () => i18n.t('What the token allows'),
        Body: () => (
            <>
                <P>
                    {i18n.t('From chap-core 2.9.0, each token has a tier. With viewer, users can read results but cannot run anything or open Jobs. With analyst, they can also import data, run evaluations and predictions, and change prediction setups. They cannot add models, change Modeling defaults or signal policies, approve signals or delete anything. Give the Modeling App an admin token, or the single CHAP_API_TOKEN, unless you mean to limit every user.')}
                </P>
                <Choice
                    label={i18n.t('Tier of the route token')}
                    group="token-tier"
                    options={[
                        {
                            id: 'viewer',
                            label: i18n.t('viewer'),
                            body: (
                                <Terms
                                    items={[
                                        {
                                            term: i18n.t('Works'),
                                            definition: i18n.t('Lists of datasets, models, evaluations, prediction setups, predictions and signals, and the results and charts of each.'),
                                        },
                                        {
                                            term: i18n.t('Fails'),
                                            definition: i18n.t('The Jobs page, the data of a dataset and its download, New dataset, New evaluation, running a prediction, and everything that fails for analyst.'),
                                        },
                                    ]}
                                />
                            ),
                        },
                        {
                            id: 'analyst',
                            label: i18n.t('analyst'),
                            body: (
                                <Terms
                                    items={[
                                        {
                                            term: i18n.t('Works'),
                                            definition: i18n.t('Everything a viewer can do, plus the Jobs page, New dataset, New evaluation, running predictions, and creating and changing prediction setups.'),
                                        },
                                        {
                                            term: i18n.t('Fails'),
                                            definition: i18n.t('New model and new configurations, Modeling defaults, creating or changing signal policies and choosing one for a prediction setup, approving and declining signals, renaming evaluations, and every delete.'),
                                        },
                                    ]}
                                />
                            ),
                        },
                        {
                            id: 'admin',
                            label: i18n.t('admin'),
                            body: (
                                <P>
                                    {i18n.t('Everything works. The single CHAP_API_TOKEN of a Chap server is an admin token.')}
                                </P>
                            ),
                        },
                    ]}
                />
                <P>
                    {i18n.t('If some actions fail with a permission error while others work, the route token has a tier that does not allow them.')}
                </P>
            </>
        ),
    },
    'chap-connection/versions': {
        title: () => i18n.t('chap-core versions'),
        Body: () => (
            <>
                <P>
                    {i18n.t('This Modeling App works with chap-core {{version}} or newer. With an older chap-core, the working pages show Incompatible versions at the top. The app also needs DHIS2 2.40 or newer, and warns that 2.40 is no longer supported.', {
                        version: chapConfig.minChapVersion,
                    })}
                </P>
                <P>
                    {i18n.t('Newer parts of the app need a newer chap-core. On an older one they are hidden or turned off, so a missing page or button can mean the server needs an update.')}
                </P>
                <VersionFeatures />
                <SubSection title={i18n.t('Update notices')}>
                    <P>
                        {i18n.t('When a newer Modeling App or chap-core is released, Update available shows at the bottom of the menu and Settings, General says which version is out. Superusers get a link to update. Everyone else is asked to tell an administrator.')}
                    </P>
                </SubSection>
            </>
        ),
    },
    'chap-connection/settings': {
        title: () => i18n.t('The settings pages'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Settings apply to everyone, not only to you. Change them with care, and agree on the modeling defaults as a team.')}
                </P>
                <Table
                    head={[i18n.t('Page'), i18n.t('What it holds'), i18n.t('Who changes it')]}
                    rows={[
                        [
                            i18n.t('General'),
                            i18n.t('The route, the Chap server status and version, and update notices.'),
                            i18n.t('A DHIS2 administrator who can manage routes.'),
                        ],
                        [
                            i18n.t('Modeling defaults'),
                            i18n.t('Default metrics, which rank models in the order listed, the default baseline model, and weekly and monthly backtest defaults. They apply to everyone using this Chap server.'),
                            i18n.t('Anyone who can use the Modeling App, if the route token is an admin token or the server needs none. Agree on changes as a team.'),
                        ],
                        [
                            i18n.t('Data Pruning'),
                            i18n.t('Permanently deletes the values of chosen data elements in all organisation units and periods.'),
                            i18n.t('A superuser only.'),
                        ],
                        [
                            i18n.t('Experimental features'),
                            i18n.t('Turns on features that may change, such as scheduling and the decision support setup, for everyone on this DHIS2.'),
                            i18n.t('Users with the F_CHAP_MODELING_APP authority.'),
                        ],
                    ]}
                />
                <Callout kind="warning">
                    <P>
                        {i18n.t('Data pruning cannot be undone. Check the data elements twice, and rerun the analytics tables afterwards so dashboards show the change.')}
                    </P>
                </Callout>
                <P>
                    {rich(
                        i18n.t('Changing the default metrics or the default baseline changes how every benchmark is ranked and compared. Read <metrics>Metrics</metrics> and <baselines>Baseline models</baselines> first.'),
                        {
                            metrics: children => <ArticleLink to="metrics">{children}</ArticleLink>,
                            baselines: children => <ArticleLink to="baseline-models">{children}</ArticleLink>,
                        },
                    )}
                </P>
            </>
        ),
    },
    'chap-connection/in-the-app': {
        title: () => i18n.t('chap-core settings in the Modeling App'),
        framed: true,
        Body: () => (
            <InTheApp>
                <P>
                    {rich(
                        i18n.t('Open <general>Settings</general> at the bottom of the menu. General holds Route settings and Chap settings. The other pages are <defaults>Modeling defaults</defaults>, <pruning>Data Pruning</pruning> and <experimental>Experimental features</experimental>.'),
                        {
                            general: children => <AppLink to="/settings">{children}</AppLink>,
                            defaults: children => <AppLink to="/settings/modeling-defaults">{children}</AppLink>,
                            pruning: children => <AppLink to="/settings/data-pruning">{children}</AppLink>,
                            experimental: children => <AppLink to="/settings/experimental">{children}</AppLink>,
                        },
                    )}
                </P>
            </InTheApp>
        ),
    },
    'chap-connection/check': {
        title: () => i18n.t('Check your understanding of the route to chap-core'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('Saving the route fails with Route URL is not permitted. Who can fix it?')}
                options={[
                    {
                        label: i18n.t('You, by adding /** to the end of the URL'),
                        explanation: i18n.t('A missing wildcard gives another message, that the URL must end with a double wildcard. This one comes from DHIS2.'),
                    },
                    {
                        label: i18n.t('The DHIS2 server administrator, by allowing the URL in dhis.conf'),
                        correct: true,
                        explanation: i18n.t('DHIS2 only forwards to servers on its allowlist, route.remote_servers_allowed. Changing it needs a restart of DHIS2.'),
                    },
                    {
                        label: i18n.t('Whoever runs chap-core, by setting an API token'),
                        explanation: i18n.t('The token is checked by chap-core after DHIS2 has forwarded the request. Here DHIS2 refuses before that.'),
                    },
                ]}
            />
        ),
    },
    'chap-connection/key-points': {
        title: () => i18n.t('chap-core and the Modeling App in short'),
        framed: true,
        Body: () => (
            <KeyPoints
                items={[
                    i18n.t('chap-core stores the data and runs the models; the Modeling App reaches it through a DHIS2 route.'),
                    i18n.t('The route URL ends with /** and must be allowed in dhis.conf. Do not share the route with all users.'),
                    i18n.t('Newer features need a newer chap-core. A missing button can mean the server needs an update.'),
                    i18n.t('Settings apply to everyone. Agree on modeling defaults as a team.'),
                ]}
            />
        ),
    },
} satisfies Record<`chap-connection/${string}`, Explanation>;
