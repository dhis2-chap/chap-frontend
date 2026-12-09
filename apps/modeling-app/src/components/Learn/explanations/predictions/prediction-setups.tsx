import i18n from '@dhis2/d2-i18n';
import {
    AppLink,
    ArticleLink,
    Callout,
    Check,
    Figure,
    InTheApp,
    KeyPoints,
    List,
    P,
    SubSection,
    Terms,
    rich,
} from '../../blocks';
import { TrainingWindow } from '../../interactive/TrainingWindow/TrainingWindow';
import type { Definition, Explanation } from '../types';

export const definitions = {
    'prediction-setup': {
        term: () => i18n.t('Prediction setup'),
        definition: () => i18n.t('A configured model saved from an evaluation with its locations, data sources and forecast periods, ready to make forecasts.'),
        article: 'prediction-setups',
    },
    'prediction-run': {
        term: () => i18n.t('Prediction run'),
        definition: () => i18n.t('One forecast from a prediction setup. It trains the configured model on the newest data and forecasts the periods after it.'),
        article: 'prediction-setups',
    },
    'last-training-period': {
        term: () => i18n.t('Last training period'),
        definition: () => i18n.t('The newest period a prediction run trains on. The forecast starts right after it.'),
        article: 'prediction-setups',
    },
} satisfies Record<string, Definition>;

export const explanations = {
    'prediction-setups/where-from': {
        title: () => i18n.t('Where a prediction setup comes from'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('Every setup is made from one finished <evaluation>evaluation</evaluation>. On the evaluation page, open <b>Quick actions</b> and choose <b>Create prediction setup</b>. An evaluation can have one setup. Once it has one, the button reads <b>Predict</b> and takes you to it.'),
                        { evaluation: children => <ArticleLink to="backtests">{children}</ArticleLink> },
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('The <guided>decision support setup</guided> ends with the same step, <b>Create prediction setup</b>, once you have chosen a configured model there. It is experimental.'),
                        { guided: children => <ArticleLink to="decision-support-setup">{children}</ArticleLink> },
                    )}
                </P>
                <Callout kind="warning">
                    <P>
                        {rich(
                            i18n.t('Make a setup only from a model that beat the <baselines>baseline models</baselines> in its evaluation. A model that does not beat simple rules adds work and risk without better forecasts.'),
                            { baselines: children => <ArticleLink to="baseline-models">{children}</ArticleLink> },
                        )}
                    </P>
                    <P>
                        {rich(
                            i18n.t('A setup made from an evaluation that used the Observed weather provider cannot run. That weather is not known yet when you predict, so Chap refuses every run. Evaluate again with another <provider>future-weather provider</provider> and make the setup from that evaluation.'),
                            { provider: children => <ArticleLink to="backtest-parameters" section="backtest-parameters/future-weather-provider">{children}</ArticleLink> },
                        )}
                    </P>
                </Callout>
            </>
        ),
    },
    'prediction-setups/what-it-keeps': {
        title: () => i18n.t('What a prediction setup keeps'),
        Body: () => (
            <>
                <P>
                    {i18n.t('A setup copies what the evaluation tested, so the forecasts you use come from the same recipe that was scored.')}
                </P>
                <Terms
                    items={[
                        {
                            term: i18n.t('Model'),
                            definition: i18n.t('The configured model of the evaluation, a modeling package with its covariates and settings chosen.'),
                        },
                        {
                            term: i18n.t('Organisation units and data sources'),
                            definition: i18n.t('The locations and the DHIS2 data that feed each variable, from the evaluation\'s dataset.'),
                        },
                        {
                            term: i18n.t('Period type and training start period'),
                            definition: i18n.t('Weekly or monthly, and the first period of the evaluation\'s dataset. Every run trains from that period.'),
                        },
                        {
                            term: i18n.t('Forecast periods and future weather'),
                            definition: i18n.t('How many periods to forecast and which future-weather provider to use, both from the evaluation\'s backtest parameters.'),
                        },
                        {
                            term: i18n.t('Signal policy'),
                            definition: i18n.t('Optional. Every run raises pending signals with this policy, for a person to review before release. Needs chap-core 2.5 or newer.'),
                        },
                        {
                            term: i18n.t('Default import mapping'),
                            definition: i18n.t('Optional. The DHIS2 data elements that the forecast is imported into by default.'),
                        },
                    ]}
                />
                <P>
                    {rich(
                        i18n.t('With <b>Edit setup</b> you can later change the name, the signal policy and the default import mapping. The model, locations, data sources and periods stay fixed. To change them, run a new evaluation and make a new setup from it.'),
                    )}
                </P>
            </>
        ),
    },
    'prediction-setups/running-a-prediction': {
        title: () => i18n.t('Running a prediction'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('Choose <b>Run prediction</b> on the setup and give the run a name under <b>Prediction run name</b>. Under <b>Training period</b>, the start is fixed to the setup\'s training start period. You pick the end, the last training period, which must be a period that is already over. Chap forecasts the periods right after it. For example, on 10 May with monthly data, pick April, and a setup with three forecast periods forecasts May, June and July.'),
                    )}
                </P>
                <P>
                    {i18n.t('For a forecast of the coming periods, pick the newest completed period. An earlier one leaves out the newest data and forecasts periods that are already over.')}
                </P>
                <Figure caption={i18n.t('Move the last training period. The months forecast are always the ones right after it. The months are made up.')}>
                    <TrainingWindow />
                </Figure>
                <P>
                    {i18n.t('The app then fetches the data for the training period from DHIS2 and sends it to Chap. Chap trains the configured model again on this data and forecasts the periods right after the last training period.')}
                </P>
                <SubSection title={i18n.t('Why the model is trained at every run')}>
                    <P>
                        {rich(
                            i18n.t('Each run trains the configured model from scratch on the newest data, so the <trained>trained model</trained> that makes the forecast has seen the latest reported cases and weather. The configuration stays the same, which is what the evaluation scored.'),
                            { trained: children => <ArticleLink to="models">{children}</ArticleLink> },
                        )}
                    </P>
                </SubSection>
                <SubSection title={i18n.t('What else a run does')}>
                    <List
                        items={[
                            rich(
                                i18n.t('It makes forecasts with the baseline models on the same data, so <monitoring>monitoring</monitoring> can compare the run with them later.'),
                                { monitoring: children => <ArticleLink to="monitoring">{children}</ArticleLink> },
                            ),
                            rich(
                                i18n.t('If the setup has a signal policy, it raises pending signals for <review>review</review>.'),
                                { review: children => <ArticleLink to="signal-review">{children}</ArticleLink> },
                            ),
                            i18n.t('It stores the reported cases it was given, so earlier runs can be scored against them.'),
                        ]}
                    />
                </SubSection>
                <Callout kind="warning">
                    <P>
                        {rich(
                            i18n.t('If DHIS2 is missing data the model needs, the run stops with <b>Prediction could not run</b>. Use <b>View rejected data</b> to see which variables and organisation units are missing. A model marked <models>Needs update</models> cannot run at all.'),
                            { models: children => <ArticleLink to="model-status-and-health">{children}</ArticleLink> },
                        )}
                    </P>
                </Callout>
            </>
        ),
    },
    'prediction-setups/dashboard': {
        title: () => i18n.t('The prediction setup dashboard'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Opening a setup shows a dashboard of widgets.')}
                </P>
                <Terms
                    items={[
                        {
                            term: i18n.t('Predictions'),
                            definition: i18n.t('Every run of the setup. Open a run to see its forecast, or import it into DHIS2.'),
                        },
                        {
                            term: i18n.t('Quick actions'),
                            definition: i18n.t('Run prediction, Go to last run and Edit setup.'),
                        },
                        {
                            term: i18n.t('Recent activity'),
                            definition: i18n.t('The jobs of this setup\'s prediction runs, as a chart or a table, with their status and logs. View all activity opens the full list.'),
                        },
                        {
                            term: i18n.t('Configuration'),
                            definition: i18n.t('The setup\'s settings, such as the model, the period type, the signal policy, the training start period and the organisation units.'),
                        },
                        {
                            term: i18n.t('Latest input data'),
                            definition: i18n.t('How complete the newest period of the latest run\'s data was, and how many locations had gaps. Check it before you trust a run.'),
                        },
                        {
                            term: i18n.t('Model performance monitoring'),
                            definition: rich(
                                i18n.t('How each run did against a baseline once the reported cases came in. Read <monitoring>Model performance monitoring</monitoring> to use it.'),
                                { monitoring: children => <ArticleLink to="monitoring">{children}</ArticleLink> },
                            ),
                        },
                    ]}
                />
                <SubSection title={i18n.t('Scheduling (experimental)')}>
                    <P>
                        {rich(
                            i18n.t('With the experimental <b>Scheduling</b> feature turned on in <settings>Settings</settings>, the dashboard also shows a <b>Scheduling</b> widget. There you can include the setup in scheduled prediction runs. These only happen if the external Chap scheduler is running, which your system administrator sets up.'),
                            { settings: children => <AppLink to="/settings/experimental">{children}</AppLink> },
                        )}
                    </P>
                </SubSection>
            </>
        ),
    },
    'prediction-setups/in-the-app': {
        title: () => i18n.t('Prediction setups in the Modeling App'),
        framed: true,
        Body: () => (
            <InTheApp>
                <P>
                    {rich(
                        i18n.t('All setups are listed under <predict>Predict</predict>, on the <b>Prediction setups</b> page. Open one to see its dashboard and run predictions.'),
                        { predict: children => <AppLink to="/predictions">{children}</AppLink> },
                    )}
                </P>
            </InTheApp>
        ),
    },
    'prediction-setups/check': {
        title: () => i18n.t('Check your understanding of prediction setups'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('Your setup should also cover two new districts. What do you do?')}
                options={[
                    {
                        label: i18n.t('Add them with Edit setup'),
                        explanation: i18n.t('Edit setup only changes the name, the signal policy and the default import mapping. Locations stay fixed.'),
                    },
                    {
                        label: i18n.t('Evaluate the model on a dataset with the new districts, then create a setup from that evaluation'),
                        correct: true,
                        explanation: i18n.t('A setup uses what its evaluation tested. New places need their own evidence that the model works there.'),
                    },
                    {
                        label: i18n.t('Nothing. The next run picks up the new districts from DHIS2'),
                        explanation: i18n.t('A setup keeps the organisation units of its evaluation. New districts in DHIS2 are not added to it.'),
                    },
                ]}
            />
        ),
    },
    'prediction-setups/key-points': {
        title: () => i18n.t('Prediction setups in short'),
        framed: true,
        Body: () => (
            <KeyPoints
                items={[
                    i18n.t('A setup is made from one evaluation and keeps its model, locations, data and forecast periods.'),
                    i18n.t('Only the name, signal policy, default import mapping and schedule can change later.'),
                    i18n.t('Every run trains the configured model again. Pick the newest completed period as the last training period.'),
                    i18n.t('Make setups only from models that beat the baselines.'),
                ]}
            />
        ),
    },
} satisfies Record<`prediction-setups/${string}`, Explanation>;
