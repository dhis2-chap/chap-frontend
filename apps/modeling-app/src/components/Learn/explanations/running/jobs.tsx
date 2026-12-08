import i18n from '@dhis2/d2-i18n';
import { FEATURE_MIN_VERSIONS } from '@/hooks/useIsFeatureAvailable';
import {
    AppLink,
    ArticleLink,
    Callout,
    Check,
    Example,
    Figure,
    InTheApp,
    KeyPoints,
    List,
    P,
    SubSection,
    Terms,
    rich,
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
                        i18n.t('An evaluation is many forecasts, not one. For each model, Chap trains the model and then forecasts every split of the <backtest>backtest</backtest>. With the built-in defaults of Chap Core, seven splits and one training run, that is one training and seven forecasts per model.'),
                        { backtest: children => <ArticleLink to="backtest-parameters">{children}</ArticleLink> },
                    )}
                </P>
                <List
                    items={[
                        i18n.t('More splits mean more forecasts. More training runs mean the model is trained again part way through.'),
                        i18n.t('Many modeling packages run in a software environment of their own, such as a Docker container, which takes time to start.'),
                        i18n.t('All jobs share one queue on the Chap server. A job stays Pending until the jobs before it are done.'),
                        rich(
                            i18n.t('<tuning>Tuning a configuration</tuning> runs a whole backtest for each configuration it tries, so it trains and forecasts many times. It needs Chap Core {{version}} or newer.', {
                                version: FEATURE_MIN_VERSIONS.hyperparameterTuning,
                            }),
                            { tuning: children => <ArticleLink to="configurations-and-tuning">{children}</ArticleLink> },
                        ),
                    ]}
                />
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
                        explanation: i18n.t('All jobs share one queue on the Chap server. It starts when the jobs before it are done.'),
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
