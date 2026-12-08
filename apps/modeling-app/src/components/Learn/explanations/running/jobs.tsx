import i18n from '@dhis2/d2-i18n';
import { FEATURE_MIN_VERSIONS } from '@/hooks/useIsFeatureAvailable';
import {
    AppLink,
    ArticleLink,
    Callout,
    Check,
    Example,
    Figure,
    Flow,
    InTheApp,
    KeyPoints,
    List,
    P,
    SubSection,
    Terms,
    rich,
    type FlowStep,
} from '../../blocks';
import { JobStatusExplorer } from '../../interactive/JobStatusExplorer/JobStatusExplorer';
import type { Definition, Explanation } from '../types';

export const definitions = {
    job: {
        term: () => i18n.t('Job'),
        definition: () => i18n.t('A piece of work, such as an evaluation or a prediction run, that Chap Core does in the background.'),
        article: 'jobs',
    },
} satisfies Record<string, Definition>;

/** The path of an evaluation through the Modeling App and Chap Core, one step per place where it can stop. */
const getEvaluationSteps = (): FlowStep[] => [
    {
        id: 'dataset',
        title: i18n.t('Send the data'),
        place: i18n.t('Modeling App, New dataset'),
        body: (
            <>
                <P>
                    {i18n.t('The app reads the data from DHIS2 analytics and sends it to Chap Core, which saves it as a dataset in a Create dataset job. This happens once, before any evaluation on that dataset.')}
                </P>
                <P>
                    {rich(
                        i18n.t('If places or values are missing, look at the data in DHIS2 first. See <check>Check the data</check>.'),
                        { check: children => <ArticleLink to="datasets" section="datasets/check-the-data">{children}</ArticleLink> },
                    )}
                </P>
            </>
        ),
    },
    {
        id: 'request',
        title: i18n.t('Ask for the evaluation'),
        place: i18n.t('Modeling App, New evaluation'),
        body: (
            <>
                <P>
                    {i18n.t('The app asks Chap Core to evaluate the chosen configured models on the dataset. Chap Core records the benchmark and queues one job per model. It also queues the baseline models, if they have not run on that benchmark yet.')}
                </P>
                <P>
                    {rich(
                        i18n.t('The request goes through the DHIS2 route. If it fails with a permission error, the route token does not allow it. See <token>What the token allows</token>.'),
                        { token: children => <ArticleLink to="chap-connection" section="chap-connection/token-access">{children}</ArticleLink> },
                    )}
                </P>
            </>
        ),
    },
    {
        id: 'queue',
        title: i18n.t('Wait in the queue'),
        place: i18n.t('Chap Core'),
        body: (
            <>
                <P>
                    {i18n.t('Each job shows Pending until the worker has room to start it. The jobs of every user share one queue.')}
                </P>
                <P>
                    {rich(
                        i18n.t('If every job stays Pending, the worker may have stopped. See <time>Why evaluations take time</time>.'),
                        { time: children => <ArticleLink to="jobs" section="jobs/why-evaluations-take-time">{children}</ArticleLink> },
                    )}
                </P>
            </>
        ),
    },
    {
        id: 'run',
        title: i18n.t('Train and forecast'),
        place: i18n.t('Chap Core worker and the model'),
        body: (
            <>
                <P>
                    {rich(
                        i18n.t('The worker loads the dataset and the configured model. Most models run as a model service on the Chap server. The baseline models run inside Chap Core. The worker trains the model, once by default, and forecasts each split, with future weather from the <weather>future-weather provider</weather>.'),
                        { weather: children => <ArticleLink to="backtest-parameters" section="backtest-parameters/future-weather-provider">{children}</ArticleLink> },
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('If the model service has stopped, or the model stops with an error, the job fails. Read its logs first. See <fails>When a job fails</fails>.'),
                        { fails: children => <ArticleLink to="jobs" section="jobs/when-a-job-fails">{children}</ArticleLink> },
                    )}
                </P>
            </>
        ),
    },
    {
        id: 'store',
        title: i18n.t('Store and score'),
        place: i18n.t('Chap Core'),
        body: (
            <P>
                {i18n.t('Chap Core stores the forecasts and works out the metrics, by comparing each forecast with the reported values. The job then shows Success.')}
            </P>
        ),
    },
    {
        id: 'result',
        title: i18n.t('See the results'),
        place: i18n.t('Modeling App, Evaluate'),
        isResult: true,
        body: (
            <>
                <P>
                    {rich(
                        i18n.t('The app shows the results of each model as its job finishes. See <reading>Reading evaluation results</reading>.'),
                        { reading: children => <ArticleLink to="reading-evaluation-results">{children}</ArticleLink> },
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('A prediction run takes the same path, with one training and one forecast. Chap Core never writes to DHIS2. The Modeling App <import>imports the forecasts</import> into DHIS2 data elements when someone chooses to.'),
                        { import: children => <ArticleLink to="importing-predictions">{children}</ArticleLink> },
                    )}
                </P>
            </>
        ),
    },
];

export const explanations = {
    'jobs/what-a-job-is': {
        title: () => i18n.t('What a job is'),
        Body: () => (
            <>
                <P>
                    {i18n.t('When you start an evaluation, run a prediction or import a dataset, the Modeling App hands the work to Chap Core and gets a job back. The work happens on the Chap server, not in your browser, so you can close the page and come back later.')}
                </P>
                <Terms
                    items={[
                        {
                            term: i18n.t('Create evaluation'),
                            definition: i18n.t('A backtest of one configured model on a dataset. Evaluating four models starts four jobs.'),
                        },
                        {
                            term: i18n.t('Make prediction'),
                            definition: i18n.t('A prediction run of a prediction setup. It trains the configured model on the newest data and forecasts ahead.'),
                        },
                        {
                            term: i18n.t('Create dataset'),
                            definition: i18n.t('An import of data from DHIS2 into a dataset in Chap Core.'),
                        },
                    ]}
                />
                <P>
                    {rich(
                        i18n.t('You may also see jobs with a technical type name, such as run_baseline. Those are the <baselines>baseline models</baselines> that Chap evaluates by itself, next to the models you chose.'),
                        { baselines: children => <ArticleLink to="baseline-models">{children}</ArticleLink> },
                    )}
                </P>
            </>
        ),
    },
    'jobs/what-happens': {
        title: () => i18n.t('What happens when you start an evaluation'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Choose a step to see what happens there and what can go wrong.')}
                </P>
                <Flow label={i18n.t('The path of an evaluation, from DHIS2 data to results')} steps={getEvaluationSteps()} />
            </>
        ),
    },
    'jobs/statuses': {
        title: () => i18n.t('Job statuses and actions'),
        Body: () => (
            <>
                <Figure caption={i18n.t('Choose a job type and a status to see what the status means and which actions the menu of the job offers.')}>
                    <JobStatusExplorer
                        debugInfoVersions={{
                            failed: FEATURE_MIN_VERSIONS.jobDiagnostics,
                            completed: FEATURE_MIN_VERSIONS.completedJobDiagnostics,
                        }}
                    />
                </Figure>
                <P>
                    {i18n.t('The status filter on the Jobs page calls cancelled jobs Revoked. It is the same status.')}
                </P>
            </>
        ),
    },
    'jobs/why-evaluations-take-time': {
        title: () => i18n.t('Why evaluations take time'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('An evaluation is many forecasts, not one. For each model, Chap trains the model and then forecasts every split of the <backtest>backtest</backtest>.'),
                        { backtest: children => <ArticleLink to="backtest-parameters">{children}</ArticleLink> },
                    )}
                </P>
                <P>
                    {i18n.t('With the default backtest parameters, 7 splits and 1 training run, that is one training and seven forecasts per model. Your team can change the defaults under Modeling defaults.')}
                </P>
                <List
                    items={[
                        i18n.t('More splits mean more forecasts. More training runs mean the model is trained again part way through.'),
                        i18n.t('Many modeling packages run in a software environment of their own, such as a Docker container, which takes time to start.'),
                        i18n.t('All jobs share one queue on the Chap server. A job stays Pending until the server has room to start it, which can take a while when long evaluations are running.'),
                        rich(
                            i18n.t('<tuning>Tuning a configuration</tuning> runs a whole backtest for each configuration it tries, so it trains and forecasts many times. It needs Chap Core {{version}} or newer.', {
                                version: FEATURE_MIN_VERSIONS.hyperparameterTuning,
                            }),
                            { tuning: children => <ArticleLink to="configurations-and-tuning">{children}</ArticleLink> },
                        ),
                    ]}
                />
                <P>
                    {rich(
                        i18n.t('If every job stays Pending, the worker on the Chap server may have stopped. <fails>Whoever runs Chap Core can open /health/ready, which checks the database, the queue and the worker one by one.</fails>'),
                        { fails: children => <ArticleLink to="run-chap-core" section="run-chap-core/when-something-fails">{children}</ArticleLink> },
                    )}
                </P>
                <Example>
                    <P>
                        {rich(
                            i18n.t('With the defaults, evaluating three models takes three trainings and 21 forecasts. Set <retrain>Number of training runs</retrain> to 7 and each model is trained seven times, once for every split, so the same evaluation takes 21 trainings and much longer. The baseline models run as well, in jobs of their own.'),
                            { retrain: children => <ArticleLink to="backtest-parameters">{children}</ArticleLink> },
                        )}
                    </P>
                </Example>
            </>
        ),
    },
    'jobs/when-a-job-fails': {
        title: () => i18n.t('When a job fails'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Start with View Logs. The logs show what the model and Chap Core wrote while the job ran, and the last lines often say what went wrong.')}
                </P>
                <SubSection title={i18n.t('Getting help')}>
                    <P>
                        {i18n.t('If you need help from the people who run Chap, give them the job id (Copy Job ID) and, if they ask for it, the debug info. Download debug info saves one file with the error, the versions and the logs. It needs Chap Core {{failedVersion}} or newer for failed jobs, and {{completedVersion}} or newer for finished and cancelled ones. Report a bug in the menu gives you a template to copy and email to the Chap team.', {
                            failedVersion: FEATURE_MIN_VERSIONS.jobDiagnostics,
                            completedVersion: FEATURE_MIN_VERSIONS.completedJobDiagnostics,
                        })}
                    </P>
                </SubSection>
                <Callout kind="warning" title={i18n.t('Check files before you share them')}>
                    <P>
                        {i18n.t('Logs may contain data values, and the debug info includes the logs. Download request, offered for failed jobs, saves the request as it was sent to Chap Core, which can hold the data itself. Open the file and check it before you send it to anyone outside your organisation.')}
                    </P>
                </Callout>
            </>
        ),
    },
    'jobs/cancel-and-delete': {
        title: () => i18n.t('Cancel and delete jobs'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Cancel stops a pending or running job, for example one you started with the wrong dataset. It cannot be undone, and a cancelled job cannot be resumed.')}
                </P>
                <P>
                    {i18n.t('On the Jobs page, Delete removes a finished, failed or cancelled job from the list. A pending or running job must be cancelled first.')}
                </P>
            </>
        ),
    },
    'jobs/in-the-app': {
        title: () => i18n.t('Jobs in the Modeling App'),
        framed: true,
        Body: () => (
            <InTheApp>
                <P>
                    {rich(
                        i18n.t('<jobs>Jobs</jobs> in the menu opens Active jobs, with every job and its actions menu. After you start an evaluation from New evaluation, the app takes you there. Each prediction setup has an Activity page with the jobs of that setup.'),
                        { jobs: children => <AppLink to="/jobs">{children}</AppLink> },
                    )}
                </P>
            </InTheApp>
        ),
    },
    'jobs/check': {
        title: () => i18n.t('Check your understanding of jobs'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('Your evaluation job has been Pending for an hour, while other jobs are Running. What is most likely?')}
                options={[
                    {
                        label: i18n.t('The job has failed without saying so'),
                        explanation: i18n.t('A job that fails shows Failed. Pending means it has not started yet.'),
                    },
                    {
                        label: i18n.t('It waits in the queue behind the jobs that are running'),
                        correct: true,
                        explanation: i18n.t('All jobs share one queue on the Chap server. It starts when the server has room for it.'),
                    },
                    {
                        label: i18n.t('It waits for someone to approve it'),
                        explanation: i18n.t('Jobs need no approval. Approval is for signals, in the signal review.'),
                    },
                ]}
            />
        ),
    },
    'jobs/key-points': {
        title: () => i18n.t('Jobs in short'),
        framed: true,
        Body: () => (
            <KeyPoints
                items={[
                    i18n.t('Evaluations, predictions and dataset imports run as jobs on the Chap server. You can leave the page.'),
                    i18n.t('An evaluation trains and forecasts many times per model, so it can take a while.'),
                    i18n.t('When a job fails, read the logs first.'),
                    i18n.t('Logs and downloaded files may contain data values. Check them before sharing.'),
                ]}
            />
        ),
    },
} satisfies Record<`jobs/${string}`, Explanation>;
