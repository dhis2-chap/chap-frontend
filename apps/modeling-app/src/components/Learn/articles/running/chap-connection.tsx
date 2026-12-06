import i18n from '@dhis2/d2-i18n';
import { useChapStatus, useRoute } from '@dhis2-chap/ui';
import chapConfig from '@/chap.json';
import { FEATURE_MIN_VERSIONS } from '@/hooks/useIsFeatureAvailable';
import {
    AppLink,
    ArticleLink,
    Callout,
    Check,
    Figure,
    InTheApp,
    KeyPoints,
    Lead,
    List,
    P,
    Section,
    SubSection,
    Table,
    rich,
} from '../../blocks';
import { ChapVersionFeatures, type ChapVersionFeature } from '../../interactive/ChapVersionFeatures/ChapVersionFeatures';
import type { LearnArticle } from '../../types';

/** The features of the app that need a newer Chap Core than the oldest one it works with. Versions come from the feature gates of the app. */
const getVersionedFeatures = (): ChapVersionFeature[] => [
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
                ? i18n.t('Your Chap Core version, {{version}}, is chosen. Choose another to see what it adds.', { version: currentVersion })
                : i18n.t('Choose a Chap Core version to see which of these features it has. Chap settings under Settings, General shows your version.')}
        >
            <ChapVersionFeatures
                features={getVersionedFeatures()}
                oldestSupported={chapConfig.minChapVersion}
                currentVersion={currentVersion}
            />
        </Figure>
    );
};

const Content = () => (
    <>
        <Lead>
            {i18n.t('The Modeling App is what you see in DHIS2. Chap Core is the server behind it that stores the data and runs the models. They talk through a DHIS2 route, which an administrator sets up once.')}
        </Lead>

        <Callout kind="note">
            <P>
                {i18n.t('Most of this page is for the administrator who sets up the connection. If the app says Could not connect to Chap, go to When the app cannot connect, below, and send what you find to your administrator.')}
            </P>
        </Callout>

        <Section title={i18n.t('What Chap Core does')}>
            <P>
                {i18n.t('Chap Core runs on a server of its own, outside DHIS2. It keeps the datasets, evaluations, prediction setups and predictions in its database. It runs the models as jobs, scores the evaluations and raises the signals. The Modeling App asks it for all of this and shows the results.')}
            </P>
            <P>
                {rich(
                    i18n.t('Models run on the Chap server, so a slow evaluation is not a problem with your computer. See <jobs>Jobs</jobs>.'),
                    { jobs: children => <ArticleLink to="jobs">{children}</ArticleLink> },
                )}
            </P>
        </Section>

        <Section title={i18n.t('When the app cannot connect')}>
            <P>
                {i18n.t('If the app shows Could not connect to Chap, a route exists but Chap Core did not answer through it. Check these in order. With no route at all, the app opens Get started instead.')}
            </P>
            <List
                ordered
                items={[
                    i18n.t('Is the Chap Core URL right, and does it end with /**?'),
                    i18n.t('Is the Chap server running? Ask whoever runs it.'),
                    i18n.t('Does the server need an API token, and was it accepted?'),
                ]}
            />
        </Section>

        <Section title={i18n.t('The route to the Chap server')}>
            <P>
                {i18n.t('A DHIS2 route forwards requests from an app to another server, so the browser never talks to Chap Core directly. The Modeling App uses the route with the code chap. When you add it from the app, it is named Chap Modeling App and only users with the F_CHAP_MODELING_APP authority can use it.')}
            </P>
            <P>
                {i18n.t('To add or edit the route you need the authority to manage routes in DHIS2. Without it, the page says you do not have permission to add or modify routes.')}
            </P>
            <SubSection title={i18n.t('The URL')}>
                <P>
                    {rich(
                        i18n.t('Enter the address of Chap Core in <b>Chap Core URL</b>, ending with a double wildcard, /**, for example {{url}}. The wildcard lets the route forward every path under that address.', {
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
                    {i18n.t('Chap API token (optional) is for a Chap server that requires a token. Enter the token configured on the server, or leave it blank if it needs none. New tokens are stored encrypted in DHIS2 on versions that support it.')}
                </P>
                <P>
                    {i18n.t('Under Chap settings, Authentication shows whether the server accepted the token. If the server does not report token protection, the page asks you to keep it on a private network or behind a firewall.')}
                </P>
            </SubSection>
            <Callout kind="warning" title={i18n.t('Public access')}>
                <P>
                    {i18n.t('If the route is shared with all users, the page warns that anyone can use it, which can expose sensitive data. Open Sharing on the route and remove access for All users.')}
                </P>
            </Callout>
        </Section>

        <Section title={i18n.t('Versions')}>
            <P>
                {i18n.t('This Modeling App works with Chap Core {{version}} or newer. With an older Chap Core, the working pages show Incompatible versions at the top. The app also needs DHIS2 2.40 or newer, and warns that 2.40 is no longer supported.', {
                    version: chapConfig.minChapVersion,
                })}
            </P>
            <P>
                {i18n.t('Newer parts of the app need a newer Chap Core. On an older one they are hidden or turned off, so a missing page or button can mean the server needs an update.')}
            </P>
            <VersionFeatures />
            <SubSection title={i18n.t('Update notices')}>
                <P>
                    {i18n.t('When a newer Modeling App or Chap Core is released, Update available shows at the bottom of the menu and Settings, General says which version is out. Superusers get a link to update. Everyone else is asked to tell an administrator.')}
                </P>
            </SubSection>
        </Section>

        <Section title={i18n.t('The settings pages')}>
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
                        i18n.t('Anyone who can use the Modeling App. Agree on changes as a team.'),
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
        </Section>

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
                    label: i18n.t('Whoever runs Chap Core, by setting an API token'),
                    explanation: i18n.t('The token is checked by Chap Core after DHIS2 has forwarded the request. Here DHIS2 refuses before that.'),
                },
            ]}
        />

        <KeyPoints
            items={[
                i18n.t('Chap Core stores the data and runs the models; the Modeling App reaches it through a DHIS2 route.'),
                i18n.t('The route URL ends with /** and must be allowed in dhis.conf. Do not share the route with all users.'),
                i18n.t('Newer features need a newer Chap Core. A missing button can mean the server needs an update.'),
                i18n.t('Settings apply to everyone. Agree on modeling defaults as a team.'),
            ]}
        />
    </>
);

export const article: LearnArticle = {
    id: 'chap-connection',
    topic: 'running',
    order: 2,
    title: () => i18n.t('Chap Core and the Modeling App'),
    summary: () => i18n.t('How the Modeling App reaches Chap Core through a DHIS2 route, which features need which Chap Core version, and who changes the settings.'),
    keywords: () => [
        i18n.t('route'),
        i18n.t('settings'),
        i18n.t('server'),
        i18n.t('API token'),
        i18n.t('timeout'),
        i18n.t('version'),
        i18n.t('update'),
        i18n.t('could not connect'),
        i18n.t('modeling defaults'),
        i18n.t('experimental features'),
    ],
    terms: [
        {
            term: () => i18n.t('Chap Core'),
            definition: () => i18n.t('The server behind the Modeling App. It stores the data, runs the models and scores the evaluations.'),
        },
        {
            term: () => i18n.t('Route'),
            definition: () => i18n.t('A DHIS2 setting that forwards requests from an app to another server, here from the Modeling App to Chap Core.'),
        },
    ],
    related: ['jobs', 'how-chap-works', 'decision-support-setup'],
    Content,
};
