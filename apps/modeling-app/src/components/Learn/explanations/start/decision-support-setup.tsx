import i18n from '@dhis2/d2-i18n';
import { FEATURE_MIN_VERSIONS } from '@/hooks/useIsFeatureAvailable';
import {
    AppLink,
    ArticleLink,
    Callout,
    Check,
    Figure,
    Flow,
    type FlowStep,
    InTheApp,
    KeyPoints,
    List,
    P,
    SubSection,
    rich,
} from '../../blocks';
import type { Definition, Explanation } from '../types';

export const definitions = {
    'decision-support-setup': {
        term: () => i18n.t('Decision support setup'),
        definition: () => i18n.t('The decision to support, its data and the backtest parameters its models are evaluated with. An experimental guided path in the Modeling App.'),
        article: 'decision-support-setup',
    },
} satisfies Record<string, Definition>;

const getSteps = (): FlowStep[] => {
    const setup = i18n.t('Decision support setup');
    const after = i18n.t('After the setup');
    return [
        {
            id: 'data',
            phase: setup,
            title: i18n.t('Decision and data'),
            place: i18n.t('The Decision and data step, starting with What should the predictions help decide?'),
            body: (
                <>
                    <p>{i18n.t('Name the decision the forecasts should support, for example alert signals for suspected malaria. Then choose what to predict, the locations, the periods and the covariates, and import the data from DHIS2.')}</p>
                    <p><ArticleLink to="datasets">{i18n.t('Read about datasets')}</ArticleLink></p>
                </>
            ),
        },
        {
            id: 'evaluate',
            phase: setup,
            title: i18n.t('Evaluate'),
            place: i18n.t('The Evaluate step, under Backtest parameters and Choose modeling packages to evaluate'),
            body: (
                <>
                    <p>{i18n.t('Choose how far ahead to predict and the other backtest parameters. Pick the modeling packages to test. Chap evaluates simple baseline models as well, and the results come together in the evaluation table.')}</p>
                    <p><ArticleLink to="backtest-parameters">{i18n.t('Read about backtest parameters')}</ArticleLink></p>
                </>
            ),
        },
        {
            id: 'model',
            phase: setup,
            title: i18n.t('Create prediction setup'),
            place: i18n.t('The Create prediction setup step, under Choose the configured model to use'),
            body: (
                <>
                    <p>{i18n.t('Choose one of the evaluated configured models and look at its checks. Add a signal policy and the DHIS2 data elements if you want them now, give the setup a name, and create it.')}</p>
                    <p><ArticleLink to="comparing-models">{i18n.t('Read about comparing models')}</ArticleLink></p>
                </>
            ),
        },
        {
            id: 'prediction-setup',
            phase: after,
            title: i18n.t('Prediction setup'),
            place: i18n.t('Predict in the menu, or Open the prediction setup at the end of the last step'),
            isResult: true,
            body: (
                <>
                    <p>{i18n.t('Nothing runs until you start a prediction. From the prediction setup you run predictions, review their signals and import them into DHIS2.')}</p>
                    <p><ArticleLink to="prediction-setups">{i18n.t('Read about prediction setups')}</ArticleLink></p>
                </>
            ),
        },
    ];
};

export const explanations = {
    'decision-support-setup/what-it-is': {
        title: () => i18n.t('What a setup is'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('A setup is <b>a decision, the data for it and the backtest parameters</b>. The decision is what the forecasts should help you do, for example when to send extra malaria tests to each district. The backtest parameters are the rules for testing models on past data, such as how far ahead to forecast. Every model in a setup is tested on the same data with the same rules, so their scores can be compared fairly.'),
                    )}
                </P>
                <P>
                    {i18n.t('Starting from the decision matters. How far ahead to forecast, which places to include and how good a model must be all depend on what the forecasts will be used for.')}
                </P>
                <P>
                    {rich(
                        i18n.t('A setup is not saved as a separate record. It is made of a dataset and its evaluations, which anyone with access can open, so anyone can pick it up where someone else left off. The decision you name becomes the name of its dataset, which is listed on <datasets>Datasets</datasets>. Its evaluations show as one benchmark on the <benchmarks>Benchmarks</benchmarks> page.'),
                        {
                            datasets: children => <AppLink to="/datasets">{children}</AppLink>,
                            benchmarks: children => <AppLink to="/evaluate/benchmarks">{children}</AppLink>,
                        },
                    )}
                </P>
            </>
        ),
    },
    'decision-support-setup/turning-on': {
        title: () => i18n.t('Turning on the decision support setup'),
        Body: () => (
            <>
                <List
                    ordered
                    items={[
                        rich(
                            i18n.t('Open <settings>Settings</settings>, then Experimental features.'),
                            { settings: children => <AppLink to="/settings/experimental">{children}</AppLink> },
                        ),
                        i18n.t('Turn on Enable experimental features, then Decision support setup.'),
                        i18n.t('Decision support setup (experimental) now shows in the menu.'),
                    ]}
                />
                <P>
                    {i18n.t('Changing these settings needs the F_CHAP_MODELING_APP authority, and they apply to everyone using the app on this DHIS2. The setup is built on benchmarks, so the menu item only shows with chap-core {{version}} or newer.', { version: FEATURE_MIN_VERSIONS.benchmarks })}
                </P>
            </>
        ),
    },
    'decision-support-setup/steps': {
        title: () => i18n.t('The three steps of a decision support setup'),
        Body: () => (
            <>
                <Figure caption={i18n.t('Choose a step to see what you do there. The last box, marked with an arrow, is what the three steps make.')}>
                    <Flow steps={getSteps()} label={i18n.t('The steps of a decision support setup')} />
                </Figure>
                <P>
                    {i18n.t('The list of setups shows a tag for where each one is waiting. Not evaluated, Evaluating, Ready for a prediction setup, or Has a prediction setup.')}
                </P>
                <P>
                    {rich(
                        i18n.t('Evaluations can take a while. You can leave the page; the results will be there when you come back. The <jobs>Jobs</jobs> page shows the progress.'),
                        { jobs: children => <AppLink to="/jobs">{children}</AppLink> },
                    )}
                </P>
            </>
        ),
    },
    'decision-support-setup/good-enough': {
        title: () => i18n.t('Is the model good enough?'),
        Body: () => (
            <>
                <P>
                    {i18n.t('When you choose a configured model in the last step of a decision support setup, the setup shows a few checks next to it.')}
                </P>
                <List
                    items={[
                        rich(
                            i18n.t('<b>Does it beat a simple baseline?</b> The model\'s score compared with the default baseline model, on the metric the models are ranked by. Until the baselines have run, it says Not compared yet.'),
                        ),
                        rich(
                            i18n.t('<b>What it predicted, and what happened.</b> The forecasts of the backtest for one location, with the 80% band and the reported numbers, so you can see where it went wrong.'),
                        ),
                    ]}
                />
                <P>
                    {rich(
                        i18n.t('The checks inform; they do not stop you. They describe the past, and the prediction setup keeps checking the model once it is in use, in <monitoring>monitoring</monitoring>. A model that does not beat the baselines should not go into a prediction setup.'),
                        { monitoring: children => <ArticleLink to="monitoring">{children}</ArticleLink> },
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('With chap-core {{version}} or newer, the evaluation table also estimates how much of the best model\'s lead may be luck. See <bias>Selection bias</bias>.', { version: FEATURE_MIN_VERSIONS.selectionBias }),
                        { bias: children => <ArticleLink to="selection-bias">{children}</ArticleLink> },
                    )}
                </P>
            </>
        ),
    },
    'decision-support-setup/other-parameters': {
        title: () => i18n.t('Other backtest parameters'),
        Body: () => (
            <>
                <P>
                    {i18n.t('The backtest parameters are saved with the first evaluation of a setup, and then stay the same for every model in it. That is what keeps the results comparable.')}
                </P>
                <SubSection title={i18n.t('Copy the setup')}>
                    <P>
                        {i18n.t('To try other parameters, for example two months ahead in place of three, choose Copy setup with other backtest parameters on the Evaluate step. The button shows once the setup has its first evaluation. The copy keeps the decision and the data, and gets results of its own.')}
                    </P>
                    <P>
                        {i18n.t('If the same data already has a setup with those parameters, the app tells you, so you can add models to that one in place of making a twin.')}
                    </P>
                </SubSection>
                <Callout kind="warning">
                    <P>
                        {rich(
                            i18n.t('Do not copy setups until your favourite model comes out on top. Trying many variants and keeping the best one makes it look better than it is. Choose the parameters from the decision, then let the results speak. See <bias>Selection bias</bias>.'),
                            { bias: children => <ArticleLink to="selection-bias">{children}</ArticleLink> },
                        )}
                    </P>
                </Callout>
                <P>
                    {i18n.t('A setup whose weather provider reads the observed future weather cannot make predictions, because that weather is not known yet when you predict. Copy it with a weather provider that forecasts.')}
                </P>
            </>
        ),
    },
    'decision-support-setup/in-the-app': {
        title: () => i18n.t('The decision support setup in the Modeling App'),
        framed: true,
        Body: () => (
            <InTheApp>
                <P>
                    {rich(
                        i18n.t('Once turned on, open <guided>Decision support setup (experimental)</guided> in the menu. An evaluation that is not yet in a prediction setup also has Continue in decision support setup under Quick actions, unless you opened it from a setup. Everything the setup makes is also in the menu, under <datasets>Datasets</datasets>, <benchmarks>Benchmarks</benchmarks> and <predict>Predict</predict>.'),
                        {
                            guided: children => <AppLink to="/guided">{children}</AppLink>,
                            datasets: children => <AppLink to="/datasets">{children}</AppLink>,
                            benchmarks: children => <AppLink to="/evaluate/benchmarks">{children}</AppLink>,
                            predict: children => <AppLink to="/predictions">{children}</AppLink>,
                        },
                    )}
                </P>
            </InTheApp>
        ),
    },
    'decision-support-setup/check': {
        title: () => i18n.t('Check your understanding of the decision support setup'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('You evaluated four models with three forecast periods. Now you want to see how they do two periods ahead. What do you do?')}
                options={[
                    {
                        label: i18n.t('Change the forecast periods in the same setup and evaluate again'),
                        explanation: i18n.t('A setup keeps its backtest parameters, so its results stay comparable. They cannot be changed once the first evaluation is saved.'),
                    },
                    {
                        label: i18n.t('Copy the setup with other backtest parameters'),
                        correct: true,
                        explanation: i18n.t('The copy keeps the decision and the data, and gets its own results for the new parameters.'),
                    },
                    {
                        label: i18n.t('Start a new setup and import the data again'),
                        explanation: i18n.t('A new import can bring back different numbers if the DHIS2 data has changed since, so the results would no longer compare like with like. A copy reuses exactly the same data.'),
                    },
                ]}
            />
        ),
    },
    'decision-support-setup/key-points': {
        title: () => i18n.t('The decision support setup in short'),
        framed: true,
        Body: () => (
            <KeyPoints
                items={[
                    i18n.t('A setup is a decision, its data and the backtest parameters, in three steps to a prediction setup.'),
                    i18n.t('Every model in a setup is evaluated the same way, next to simple baselines.'),
                    i18n.t('Copy the setup to try other backtest parameters, but choose them from the decision, not from the results.'),
                    i18n.t('The decision support setup is experimental. Turn it on under Settings, Experimental features.'),
                ]}
            />
        ),
    },
} satisfies Record<`decision-support-setup/${string}`, Explanation>;
