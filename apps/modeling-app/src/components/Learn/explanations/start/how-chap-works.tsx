import type { ReactNode } from 'react';
import i18n from '@dhis2/d2-i18n';
import { FEATURE_MIN_VERSIONS } from '@/hooks/useIsFeatureAvailable';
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
    Terms,
    rich,
} from '../../blocks';
import { ChapFlow, type ChapFlowStep } from '../../interactive/ChapFlow/ChapFlow';
import type { LearnArticleId } from '../../types';
import type { Definition, Explanation } from '../types';

export const definitions = {
    'chap': {
        term: () => i18n.t('Chap'),
        definition: () => i18n.t('A platform that forecasts disease cases from DHIS2 data, made up of Chap Core, the Modeling App and the models.'),
        article: 'how-chap-works',
    },
    'modeling-app': {
        term: () => i18n.t('Modeling App'),
        definition: () => i18n.t('The DHIS2 app where you choose data, evaluate models, run predictions and review signals.'),
        article: 'how-chap-works',
    },
} satisfies Record<string, Definition>;

/** The text of a step in the diagram, followed by a link to the article that explains it. */
const StepBody = ({ text, to, linkText }: { text: string; to: LearnArticleId; linkText: string }) => (
    <>
        <p>{text}</p>
        <p>
            <ArticleLink to={to}>{linkText}</ArticleLink>
        </p>
    </>
);

const getSteps = (): ChapFlowStep[] => {
    const data = i18n.t('Data');
    const choose = i18n.t('Choose a model');
    const predict = i18n.t('Predict');
    const act = i18n.t('Act');
    const check = i18n.t('Keep checking');
    const step = (id: string, phase: string, title: string, place: string, body: ReactNode): ChapFlowStep => ({ id, phase, title, place, body });
    return [
        step('dhis2', data, i18n.t('DHIS2 data'), i18n.t('DHIS2, outside the Modeling App'), (
            <StepBody
                text={i18n.t('Chap starts from what is already in DHIS2. The reported cases of a disease, by organisation unit and period, and covariates such as rainfall or temperature when your DHIS2 has them.')}
                to="covariates"
                linkText={i18n.t('Read about covariates')}
            />
        )),
        step('dataset', data, i18n.t('Dataset'), i18n.t('Datasets, in the menu'), (
            <StepBody
                text={i18n.t('A dataset is a copy of that data, saved in Chap Core. It fixes the locations, the periods, what to predict and the covariates. Every evaluation runs on a dataset, so models are compared on exactly the same numbers.')}
                to="datasets"
                linkText={i18n.t('Read about datasets')}
            />
        )),
        step('evaluate', choose, i18n.t('Evaluate with backtests'), i18n.t('Evaluate, in the menu'), (
            <StepBody
                text={i18n.t('A backtest goes back in the data, pretends it is an earlier date, forecasts ahead and compares the forecast with what was reported. Chap also runs simple baseline models on the same data, so you can see whether a model adds anything.')}
                to="backtests"
                linkText={i18n.t('Read about backtests')}
            />
        )),
        step('choose', choose, i18n.t('Choose a configured model'), i18n.t('Benchmarks and Compare, under Evaluate'), (
            <StepBody
                text={i18n.t('Compare the scores of models evaluated on the same dataset and backtest parameters. Choose one that beats the baselines and is good enough for the decision it supports.')}
                to="comparing-models"
                linkText={i18n.t('Read about comparing models')}
            />
        )),
        step('setup', predict, i18n.t('Prediction setup'), i18n.t('Create prediction setup, on a finished evaluation'), (
            <StepBody
                text={i18n.t('A prediction setup keeps the configured model you chose, and optionally a signal policy and the DHIS2 data elements to import into. All prediction setups are listed under Predict in the menu.')}
                to="prediction-setups"
                linkText={i18n.t('Read about prediction setups')}
            />
        )),
        step('run', predict, i18n.t('Prediction runs'), i18n.t('Run prediction, on a prediction setup'), (
            <StepBody
                text={i18n.t('Each run takes the newest data, trains the configured model on it again and forecasts the coming periods. The forecast is a range of possible values, shown as a median line and bands.')}
                to="forecasts-and-bands"
                linkText={i18n.t('Read about forecasts and bands')}
            />
        )),
        step('signals', act, i18n.t('Signals'), i18n.t('Signal policies, in the menu'), (
            <StepBody
                text={i18n.t('When the prediction setup has a signal policy, every run raises pending signals where the forecast is high enough to act on. The policy says what high enough means. Needs Chap Core {{version}} or newer.', { version: FEATURE_MIN_VERSIONS.predictionAlerts })}
                to="signal-policies"
                linkText={i18n.t('Read about signal policies')}
            />
        )),
        step('review', act, i18n.t('Human review'), i18n.t('Review signals, on a prediction run'), (
            <StepBody
                text={i18n.t('A person approves or declines each signal before it goes out, with the forecast behind it in view. A model never sends a signal on its own.')}
                to="signal-review"
                linkText={i18n.t('Read about reviewing signals')}
            />
        )),
        step('import', act, i18n.t('Import into DHIS2'), i18n.t('Import prediction, on a prediction run'), (
            <StepBody
                text={i18n.t('The forecast is imported into five DHIS2 data elements, the median and the edges of the bands, and optionally an outbreak indicator. From there it shows in dashboards like any other data.')}
                to="importing-predictions"
                linkText={i18n.t('Read about importing predictions')}
            />
        )),
        step('monitor', check, i18n.t('Monitoring'), i18n.t('Model performance monitoring, on a prediction setup'), (
            <StepBody
                text={i18n.t('Once the real numbers are reported, Chap scores each prediction run against the baseline. An evaluation only describes the past; monitoring tells you whether the model still works. Needs Chap Core {{version}} or newer.', { version: FEATURE_MIN_VERSIONS.predictionMonitoring })}
                to="monitoring"
                linkText={i18n.t('Read about monitoring')}
            />
        )),
    ];
};

export const explanations = {
    'how-chap-works/data-to-action': {
        title: () => i18n.t('From data to action'),
        Body: () => (
            <>
                <P>
                    {i18n.t('The path has ten steps in five parts. First you prepare the data. Then you find out which model forecasts it well. Only then do you predict, act on the forecasts and keep checking the model.')}
                </P>
                <Figure caption={i18n.t('Choose a step to see what happens there and where to find it in the app. The arrow keys move between steps.')}>
                    <ChapFlow steps={getSteps()} label={i18n.t('The steps from DHIS2 data to action')} />
                </Figure>
            </>
        ),
    },
    'how-chap-works/kinds-of-model': {
        title: () => i18n.t('Three kinds of model'),
        Body: () => (
            <>
                <P>
                    {i18n.t('The word "model" means three different things in Chap. Knowing which one a screen talks about saves a lot of confusion.')}
                </P>
                <Terms
                    items={[
                        {
                            term: i18n.t('Modeling package'),
                            definition: i18n.t('The code of a model, with choices still open. It cannot forecast yet. Some screens still call it a model template.'),
                        },
                        {
                            term: i18n.t('Configured model'),
                            definition: i18n.t('A modeling package with its covariates and settings chosen. This is what you evaluate, and what a score belongs to.'),
                        },
                        {
                            term: i18n.t('Trained model'),
                            definition: i18n.t('A configured model that has learned from data. It is what makes a forecast.'),
                        },
                    ]}
                />
                <P>
                    {rich(
                        i18n.t('Chap trains the configured model again at every prediction run, on the newest data. The configured model stays the same; the trained model is new each time. Read more in <models>Models</models>.'),
                        { models: children => <ArticleLink to="models">{children}</ArticleLink> },
                    )}
                </P>
            </>
        ),
    },
    'how-chap-works/evaluate-first': {
        title: () => i18n.t('Why evaluate before you predict'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('Any model produces a forecast. Only an evaluation tells you whether the forecast is any good. A score means little alone, so Chap scores simple <baselines>baseline models</baselines> on the same data, such as repeating the last reported number or the usual number for that time of year.'),
                        { baselines: children => <ArticleLink to="baseline-models">{children}</ArticleLink> },
                    )}
                </P>
                <List
                    items={[
                        i18n.t('A model that does not beat the baselines should not go into a prediction setup.'),
                        i18n.t('Good enough depends on the decision and the place. Missing an outbreak costs more in some places than a false signal does.'),
                        i18n.t('Forecasts are ranges, not single numbers. An evaluation also checks whether the bands are honest about how unsure the model is.'),
                    ]}
                />
                <Callout kind="warning">
                    <P>
                        {i18n.t('The app does not stop you from creating a prediction setup from a model that lost to the baselines. That check is yours to make. Open the evaluation results and compare with the baseline first.')}
                    </P>
                </Callout>
            </>
        ),
    },
    'how-chap-works/two-ways': {
        title: () => i18n.t('Two ways through the app'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Each step from data to action has its own page in the menu, so you can do them in any order and come back to them later. This suits people who already know the steps.')}
                </P>
                <P>
                    {rich(
                        i18n.t('The <setup>decision support setup</setup> walks you through the first steps, from DHIS2 data to a prediction setup, in three screens, starting from the decision the forecasts should support. You run predictions and act on them from the prediction setup, as before. It is experimental, and everything it makes also shows in the menu.'),
                        { setup: children => <ArticleLink to="decision-support-setup">{children}</ArticleLink> },
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('Evaluations and predictions run in the background on the Chap server and can take a while. You follow them on the <jobs>Jobs</jobs> page.'),
                        { jobs: children => <ArticleLink to="jobs">{children}</ArticleLink> },
                    )}
                </P>
            </>
        ),
    },
    'how-chap-works/in-the-app': {
        title: () => i18n.t('The path from data to action in the Modeling App'),
        framed: true,
        Body: () => (
            <InTheApp>
                <P>
                    {rich(
                        i18n.t('The menu follows the path from data to action. <datasets>Datasets</datasets>, then <evaluate>Evaluate</evaluate> with Overview, Compare and Benchmarks, then <predict>Predict</predict> for prediction setups and <signals>Signal policies</signals>. <models>Models</models> lists the configured models, and <jobs>Jobs</jobs> shows what is running.'),
                        {
                            datasets: children => <AppLink to="/datasets">{children}</AppLink>,
                            evaluate: children => <AppLink to="/evaluate">{children}</AppLink>,
                            predict: children => <AppLink to="/predictions">{children}</AppLink>,
                            signals: children => <AppLink to="/signals">{children}</AppLink>,
                            models: children => <AppLink to="/models">{children}</AppLink>,
                            jobs: children => <AppLink to="/jobs">{children}</AppLink>,
                        },
                    )}
                </P>
            </InTheApp>
        ),
    },
    'how-chap-works/check': {
        title: () => i18n.t('Check your understanding of how Chap works'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('A model beat the baselines in its evaluation a year ago and has been predicting since. Where do you see whether it still works?')}
                options={[
                    {
                        label: i18n.t('In its evaluation'),
                        explanation: i18n.t('The evaluation describes the past data it was run on. It cannot tell you about the year since.'),
                    },
                    {
                        label: i18n.t('In the model performance monitoring of its prediction setup'),
                        correct: true,
                        explanation: i18n.t('Monitoring scores each prediction run against the baseline once the real numbers are reported.'),
                    },
                    {
                        label: i18n.t('In the signal review'),
                        explanation: i18n.t('The review is about whether each signal should go out. It does not score the model.'),
                    },
                ]}
            />
        ),
    },
    'how-chap-works/key-points': {
        title: () => i18n.t('How Chap works in short'),
        framed: true,
        Body: () => (
            <KeyPoints
                items={[
                    i18n.t('The path from data to action has five parts. Data, choose a model by evaluating it, predict, act on the signals and keep checking.'),
                    i18n.t('Evaluate models with backtests and compare them with the baselines before you predict.'),
                    i18n.t('A person reviews every signal before it goes out.'),
                    i18n.t('An evaluation describes the past. Monitoring checks the model while it is in use.'),
                ]}
            />
        ),
    },
} satisfies Record<`how-chap-works/${string}`, Explanation>;
