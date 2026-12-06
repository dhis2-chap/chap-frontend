import i18n from '@dhis2/d2-i18n';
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
    rich,
} from '../../blocks';
import { ModelStages } from '../../interactive/ModelStages/ModelStages';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('A model in Chap goes through four stages, from code to forecast. Knowing which stage you are looking at tells you what a score belongs to and what you can still change.')}
        </Lead>

        <Section title={i18n.t('From code to forecast')}>
            <List
                ordered
                items={[
                    rich(i18n.t('<b>Modeling package.</b> The code of a model, with its choices still open. Model developers write it. The screens call it a model template.')),
                    rich(i18n.t('<b>Configured model.</b> A modeling package with every choice made, such as its covariates and user options. This is what you evaluate and put into a prediction setup.')),
                    rich(i18n.t('<b>Trained model.</b> A configured model after it has learned from past data. This is what makes the forecast.')),
                    rich(i18n.t('<b>Forecast.</b> Many possible values for each coming period and place, shown as a median line and bands.')),
                ]}
            />
            <Figure caption={i18n.t('Choose a stage to see what is fixed and what is still open. The modeling package is made up.')}>
                <ModelStages />
            </Figure>
        </Section>

        <Section title={i18n.t('Modeling package')}>
            <P>
                {i18n.t('A modeling package holds the method, the covariates it needs and the user options it lets you set. Some packages also let you add covariates of your own. You see packages as "Model template" on the New model page, and as "Modeling packages" when you start a new evaluation.')}
            </P>
            <P>
                {rich(
                    i18n.t('Every package has a version, and an evaluation records the version it ran. The baseline models are built into Chap Core. Other packages run outside it, for example as a model service. See <status>model status and health</status> for what the version and the warnings around it mean.'),
                    { status: children => <ArticleLink to="model-status-and-health">{children}</ArticleLink> },
                )}
            </P>
        </Section>

        <Section title={i18n.t('Configured model')}>
            <P>
                {rich(
                    i18n.t('A configured model fixes every choice. Many packages come with a default configuration, often just the package\'s own default values. You can add others with a configuration name, other user options and, where the package allows it, additional covariates. <tuning>Configurations and tuning</tuning> explains how.'),
                    { tuning: children => <ArticleLink to="configurations-and-tuning">{children}</ArticleLink> },
                )}
            </P>
            <P>
                {i18n.t('Each row on the Models page is a configured model. Two configurations of the same package are two different models, and each needs its own evaluation.')}
            </P>
        </Section>

        <Section title={i18n.t('Trained model')}>
            <P>
                {i18n.t('Training is when a configured model learns from data, for example how cases in your districts follow rainfall and the season. Chap trains the configured model again at every prediction run, on the newest data. You never pick a trained model, and the app does not list them.')}
            </P>
            <P>
                {rich(
                    i18n.t('In a <backtest>backtest</backtest>, Chap pretends it is an earlier moment and trains the model only on data from before then. The backtest parameter "Number of training runs" says how often. With 1, the default, it trains once before the first split and forecasts every split with that trained model. More runs retrain it on newer data, spread across the splits.'),
                    { backtest: children => <ArticleLink to="backtests">{children}</ArticleLink> },
                )}
            </P>
            <Callout>
                <P>
                    {i18n.t('Some stages can be hidden. A baseline model has nothing to configure. Automatic tuning picks a configuration for you. And Chap always does the training, so you rarely see that step at all.')}
                </P>
            </Callout>
        </Section>

        <Section title={i18n.t('Forecast')}>
            <P>
                {rich(
                    i18n.t('The trained model gives many possible values for each period and place, not one number. The plot shows the median forecast as the middle line, a darker 50% band and a lighter 80% band. <bands>Forecasts and bands</bands> explains how to read them.'),
                    { bands: children => <ArticleLink to="forecasts-and-bands">{children}</ArticleLink> },
                )}
            </P>
            <Callout kind="warning">
                <P>
                    {i18n.t('A score belongs to one configured model, evaluated on one dataset with one set of backtest parameters. It does not carry over to another configuration of the same package, to another version, or to another place.')}
                </P>
            </Callout>
        </Section>

        <InTheApp>
            <P>
                {rich(
                    i18n.t('The <models>Models</models> page lists configured models. "View info" shows the configuration name, the model template it comes from, its version and its user options. <new>New model</new> makes a new configured model from a model template.'),
                    {
                        models: children => <AppLink to="/models">{children}</AppLink>,
                        new: children => <AppLink to="/models/new">{children}</AppLink>,
                    },
                )}
            </P>
            <P>
                {rich(
                    i18n.t('When you start a <evaluate>new evaluation</evaluate>, you choose modeling packages and then a configuration for each. A <predictions>prediction setup</predictions> uses one configured model, trained again at each run.'),
                    {
                        evaluate: children => <AppLink to="/evaluate/from-dataset">{children}</AppLink>,
                        predictions: children => <AppLink to="/predictions">{children}</AppLink>,
                    },
                )}
            </P>
        </InTheApp>

        <Check
            question={i18n.t('Which of these does Chap make again at every prediction run?')}
            options={[
                {
                    label: i18n.t('The modeling package'),
                    explanation: i18n.t('The package is the code. Model developers write it, and it only changes with a new version.'),
                },
                {
                    label: i18n.t('The configured model'),
                    explanation: i18n.t('The configuration stays the same. That is why an evaluation of that configured model, on the same kind of data, tells you about the prediction setup.'),
                },
                {
                    label: i18n.t('The trained model'),
                    correct: true,
                    explanation: i18n.t('Chap trains the configured model on the newest data at each run, so the forecast uses everything reported so far.'),
                },
                {
                    label: i18n.t('Nothing, the model is trained once when you create the setup'),
                    explanation: i18n.t('Chap trains again at every prediction run. Only the configuration is kept.'),
                },
            ]}
        />

        <KeyPoints
            items={[
                i18n.t('Modeling package, configured model, trained model, forecast. Each stage fixes more.'),
                i18n.t('You evaluate and use configured models. A score belongs to one of them.'),
                i18n.t('Chap trains the configured model again at every prediction run.'),
                i18n.t('A forecast is many possible values, shown as a median line and bands.'),
            ]}
        />
    </>
);

export const article: LearnArticle = {
    id: 'models',
    topic: 'models',
    order: 1,
    title: () => i18n.t('Models'),
    summary: () => i18n.t('How a modeling package becomes a configured model, a trained model and then a forecast.'),
    keywords: () => [
        i18n.t('model template'),
        i18n.t('modeling package'),
        i18n.t('configured model'),
        i18n.t('trained model'),
        i18n.t('training'),
    ],
    terms: [
        {
            term: () => i18n.t('Modeling package'),
            definition: () => i18n.t('The code of a model with its choices still open. The screens call it a model template.'),
        },
        {
            term: () => i18n.t('Configured model'),
            definition: () => i18n.t('A modeling package with its covariates and user options chosen. Scores belong to a configured model.'),
        },
        {
            term: () => i18n.t('Trained model'),
            definition: () => i18n.t('A configured model after it has learned from data. It makes the forecast, and Chap makes it again at every prediction run.'),
        },
    ],
    related: ['configurations-and-tuning', 'how-chap-works', 'backtests', 'forecasts-and-bands'],
    Content,
};
