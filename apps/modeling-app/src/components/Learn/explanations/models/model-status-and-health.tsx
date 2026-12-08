import i18n from '@dhis2/d2-i18n';
import {
    AppLink,
    ArticleLink,
    Callout,
    Check,
    InTheApp,
    KeyPoints,
    P,
    Table,
    Terms,
    rich,
} from '../../blocks';
import type { Definition, Explanation } from '../types';

export const definitions = {
    'maturity-status': {
        term: () => i18n.t('Maturity status'),
        definition: () => i18n.t('How ready a modeling package\'s authors say it is, from Experimental to Production, or Deprecated.'),
        article: 'model-status-and-health',
    },
    'archived-model': {
        term: () => i18n.t('Archived model'),
        definition: () => i18n.t('A configured model hidden from the pickers. Its evaluations stay, but it cannot run new evaluations or predictions.'),
        article: 'model-status-and-health',
    },
} satisfies Record<string, Definition>;

export const explanations = {
    'model-status-and-health/maturity-status': {
        title: () => i18n.t('Maturity status'),
        Body: () => (
            <>
                <P>
                    {i18n.t('The authors of a modeling package rate how ready it is. You see the status when you select models, where you can also filter by "Status", and under "View info" on the Models page. A package whose authors gave no rating shows as Experimental.')}
                </P>
                <Terms
                    items={[
                        { term: i18n.t('Production'), definition: i18n.t('Approved for general use.') },
                        { term: i18n.t('Testing'), definition: i18n.t('Prepared for more extensive testing; not yet approved for production.') },
                        { term: i18n.t('Limited'), definition: i18n.t('Tested on a small dataset. Requires manual tuning and close monitoring.') },
                        { term: i18n.t('Experimental'), definition: i18n.t('An early prototype with no formal validation - only for initial experimentation.') },
                        { term: i18n.t('Deprecated'), definition: i18n.t('This model is not intended for use or has been deprecated.') },
                    ]}
                />
                <Callout kind="warning">
                    <P>
                        {rich(
                            i18n.t('The status is the authors\' own view, not a result on your data. A Production model can still do worse than a simple rule in your districts. Only an evaluation on your data, compared with the <baselines>baseline models</baselines>, tells you that.'),
                            { baselines: children => <ArticleLink to="baseline-models">{children}</ArticleLink> },
                        )}
                    </P>
                </Callout>
            </>
        ),
    },
    'model-status-and-health/version': {
        title: () => i18n.t('Version and commit'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Every modeling package has a "Version", and the model details also show the "Commit", the exact code it runs. An evaluation stores the version it ran with, so its scores belong to that version.')}
                </P>
                <P>
                    {i18n.t('If the configured model now runs another version than the evaluation did, the evaluation details show "Model updated". You can still read the results, but they describe the version that ran. Evaluate again before you rely on them for the current one.')}
                </P>
            </>
        ),
    },
    'model-status-and-health/needs-update': {
        title: () => i18n.t('When a model needs an update'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Some packages run as a model service next to Chap Core. Chap checks that the service still runs the code its version was registered with. If the code changed without a new version number, the model gets a red "Needs update" badge, and its details say "This model can\'t run right now".')}
                </P>
                <P>
                    {i18n.t('Chap will not run such a model, because its results would be stored under a version whose code is different. You cannot select it for an evaluation or a prediction. Choose another model, or ask your Chap administrator to redeploy that version or release the change as a new version.')}
                </P>
                <P>
                    {i18n.t('A model without the badge is either healthy or is not a model service. There is no badge for healthy models.')}
                </P>
            </>
        ),
    },
    'model-status-and-health/archived': {
        title: () => i18n.t('Archived models'),
        Body: () => (
            <>
                <P>
                    {i18n.t('"Archive" on the Models page hides a configured model from the pickers. As the app puts it, you will still be able to view evaluations for this model, but you will not be able to create new evaluations or predictions. That includes prediction setups that use it, so check those first.')}
                </P>
                <P>
                    {i18n.t('Archived models come back into view with "Include archived" on the Models page and "Include archived models" on a benchmark.')}
                </P>
            </>
        ),
    },
    'model-status-and-health/what-to-do': {
        title: () => i18n.t('What to do about a model\'s status'),
        Body: () => (
            <Table
                head={[i18n.t('You see'), i18n.t('What it means'), i18n.t('What to do')]}
                rows={[
                    [i18n.t('Experimental or Limited'), i18n.t('Little validation by its authors'), i18n.t('Evaluate it on your data before relying on it')],
                    [i18n.t('Deprecated'), i18n.t('Not meant for use any more'), i18n.t('Choose another model')],
                    [i18n.t('Model updated'), i18n.t('The results are from another version'), i18n.t('Evaluate the current version')],
                    [i18n.t('Needs update'), i18n.t('The service runs other code than its version'), i18n.t('Choose another model, or ask your administrator')],
                    [i18n.t('Archived'), i18n.t('Hidden, cannot run'), i18n.t('Read old results only')],
                ]}
            />
        ),
    },
    'model-status-and-health/in-the-app': {
        title: () => i18n.t('Model status and health in the Modeling App'),
        framed: true,
        Body: () => (
            <InTheApp>
                <P>
                    {rich(
                        i18n.t('The <models>Models</models> page shows "Needs update" and "Archived" for each configured model. "View info" shows the status, version and commit. The model picker on the <evaluate>New evaluation</evaluate> page shows the status, version, commit and any "Needs update" badge.'),
                        {
                            models: children => <AppLink to="/models">{children}</AppLink>,
                            evaluate: children => <AppLink to="/evaluate/from-dataset">{children}</AppLink>,
                        },
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('"Model updated" appears at the top of an evaluation\'s details, opened from <evaluations>Evaluations</evaluations>.'),
                        { evaluations: children => <AppLink to="/evaluate">{children}</AppLink> },
                    )}
                </P>
            </InTheApp>
        ),
    },
    'model-status-and-health/check': {
        title: () => i18n.t('Check your understanding of model status and health'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('A model shows a red "Needs update" badge. What does it mean?')}
                options={[
                    {
                        label: i18n.t('A newer version of the model is available'),
                        explanation: i18n.t('It means the code behind the current version changed without a new version number. A newer version does not cause this badge.'),
                    },
                    {
                        label: i18n.t('Its service runs other code than its version was registered with, so Chap will not run it'),
                        correct: true,
                        explanation: i18n.t('Choose another model, or ask the Chap administrator to redeploy that version or release the change as a new version.'),
                    },
                    {
                        label: i18n.t('Its authors have marked it as Deprecated'),
                        explanation: i18n.t('Deprecated is a maturity status set by the authors. It does not stop the model from running.'),
                    },
                ]}
            />
        ),
    },
    'model-status-and-health/key-points': {
        title: () => i18n.t('Model status and health in short'),
        framed: true,
        Body: () => (
            <KeyPoints
                items={[
                    i18n.t('The maturity status is the authors\' rating, not a result on your data.'),
                    i18n.t('Scores belong to one version. "Model updated" means evaluate again.'),
                    i18n.t('"Needs update" means Chap will not run the model until it is redeployed or released as a new version.'),
                    i18n.t('Archived models keep their evaluations but cannot run evaluations or predictions.'),
                ]}
            />
        ),
    },
} satisfies Record<`model-status-and-health/${string}`, Explanation>;
