import i18n from '@dhis2/d2-i18n';
import {
    AppLink,
    ArticleLink,
    Callout,
    Check,
    Example,
    Figure,
    Formula,
    InTheApp,
    KeyPoints,
    Lead,
    P,
    Section,
    SubSection,
    Table,
    Terms,
    rich,
} from '../../blocks';
import { BacktestGrid } from '../../interactive/BacktestGrid/BacktestGrid';
import { CHAP_CORE_BACKTEST_DEFAULTS } from '../../interactive/HistoryCalculator/historyTimeline';
import type { LearnArticle } from '../../types';

const { WEEK, MONTH } = CHAP_CORE_BACKTEST_DEFAULTS;

const Content = () => (
    <>
        <Lead>
            {rich(
                i18n.t('Backtest parameters decide how a <backtest>backtest</backtest> is run. How far ahead each split forecasts, how many splits there are and how far apart, how often the model is trained, and where the weather for the forecast periods comes from.'),
                { backtest: children => <ArticleLink to="backtests">{children}</ArticleLink> },
            )}
        </Lead>

        <Section title={i18n.t('The parameters')}>
            <Terms
                items={[
                    {
                        term: i18n.t('Forecast periods'),
                        definition: i18n.t('How many periods ahead each split forecasts. Choose as far ahead as your decision needs. Forecasting three months ahead is a different and usually harder task than one month ahead.'),
                    },
                    {
                        term: i18n.t('Number of splits'),
                        definition: i18n.t('How many now-points the backtest forecasts from. More splits give more forecasts to score, so one lucky stretch counts for less. They also take longer to run and need more history.'),
                    },
                    {
                        term: i18n.t('Step between splits'),
                        definition: i18n.t('How many periods lie between two now-points. With a step of 1 every period is a now-point, and when more than one period is forecast the forecasts overlap. With a step as long as the forecast periods, they follow each other without overlap.'),
                    },
                    {
                        term: i18n.t('Number of training runs'),
                        definition: i18n.t('How many times the model is trained during the backtest. With 1 it is trained once, before the first split. More runs train it again at evenly spaced splits, on all the data up to that now-point. It cannot be more than the number of splits.'),
                    },
                    {
                        term: i18n.t('Future-weather provider'),
                        definition: i18n.t('Where the weather for the forecast periods comes from. See below.'),
                    },
                ]}
            />
            <Figure caption={i18n.t('Move the sliders. With a step shorter than the forecast periods, the same month is forecast in several rows. Add splits or lengthen the step, and 30 months soon stop being enough.')}>
                <BacktestGrid controls />
            </Figure>
            <P>
                {i18n.t('More training runs bring the backtest closer to real use, where Chap trains the configured model again at every prediction run. Each run takes time, so a backtest with many training runs takes longer.')}
            </P>
        </Section>

        <Section title={i18n.t('Future-weather provider')}>
            <P>
                {i18n.t('A model that uses rainfall or temperature needs them for the periods it forecasts. When you forecast for real, that weather has not happened yet. The provider decides what the model gets instead. Chap Core currently offers four.')}
            </P>
            <Table
                head={[i18n.t('Provider'), i18n.t('What the model gets')]}
                rows={[
                    [
                        i18n.t('Seasonal climatology'),
                        i18n.t('The usual weather for that month or week of the year in each organisation unit, learned from the data before the now-point. This is the default.'),
                    ],
                    [
                        i18n.t('Damped persistence'),
                        i18n.t('The usual weather, plus how far the latest period was from usual. That difference fades the further ahead the forecast goes.'),
                    ],
                    [
                        i18n.t('MSTL + ARIMA'),
                        i18n.t('A statistical forecast of the weather that carries the seasonal pattern and the recent trend forward. It needs more than two full years of history.'),
                    ],
                    [
                        i18n.t('Observed weather'),
                        i18n.t('The weather that was really observed in the forecast periods. It looks ahead.'),
                    ],
                ]}
            />
            <Callout kind="warning">
                <P>
                    {rich(
                        i18n.t('<b>Observed weather</b> gives the model information it could never have when forecasting for real, so its scores look better than the model can do in use. This is a form of <leakage>data leakage</leakage>. At most it shows how much a model would gain from perfect weather forecasts. A prediction setup uses the provider its evaluation was run with, and Chap Core will not make predictions with Observed weather.'),
                        { leakage: children => <ArticleLink to="overfitting-and-data-leakage">{children}</ArticleLink> },
                    )}
                </P>
            </Callout>
        </Section>

        <Section title={i18n.t('Defaults')}>
            <P>
                {i18n.t('Chap Core has separate defaults for weekly and monthly data. These are the defaults it ships with. An administrator can change them for everyone on the server.')}
            </P>
            <Table
                head={[i18n.t('Parameter'), i18n.t('Weekly data'), i18n.t('Monthly data')]}
                rows={[
                    [i18n.t('Forecast periods'), String(WEEK.nPeriods), String(MONTH.nPeriods)],
                    [i18n.t('Number of splits'), String(WEEK.nSplits), String(MONTH.nSplits)],
                    [i18n.t('Step between splits'), String(WEEK.stride), String(MONTH.stride)],
                    [i18n.t('Number of training runs'), '1', '1'],
                    [i18n.t('Future-weather provider'), i18n.t('Seasonal climatology'), i18n.t('Seasonal climatology')],
                ]}
            />
        </Section>

        <Section title={i18n.t('How much history you need')}>
            <P>
                {i18n.t('The forecasts of all splits together cover the last periods of your data. The first now-point needs at least one period to train on, because the model\'s training data runs up to and including it.')}
            </P>
            <Formula>
                {i18n.t('Periods needed = forecast periods + (number of splits − 1) × step between splits + 1')}
            </Formula>
            <Example>
                <P>
                    {i18n.t('With the monthly defaults that is 3 + 6 × 1 + 1 = 10 months. With the weekly defaults it is 12 + 6 × 4 + 1 = 37 weeks.')}
                </P>
            </Example>
            <P>
                {rich(
                    i18n.t('That is the least the app accepts, not what a model needs to learn well. Most models need several years, so they can see the seasons repeat. A baseline model that finds too little history is marked as not applicable. See <datasets>datasets</datasets>.'),
                    { datasets: children => <ArticleLink to="datasets">{children}</ArticleLink> },
                )}
            </P>
            <Callout kind="warning" title={i18n.t('The defaults test less than a year')}>
                <P>
                    {i18n.t('With the defaults every scored forecast lies in the last 9 months (monthly data) or 36 weeks (weekly data). That is less than a year, so part of the season is never tested. If your decision is about the peak season, add splits so they cover it, for example 12 or more for monthly data, and check that the dataset is still long enough.')}
                </P>
            </Callout>
        </Section>

        <Section title={i18n.t('Splits for a selection bias estimate')}>
            <P>
                {rich(
                    i18n.t('When several models are compared, Chap can estimate how much of the best model\'s lead may be luck. This <selection>selection bias</selection> estimate needs many splits, far more than the defaults, and more when each split forecasts more periods. The form warns you when there are too few. It needs Chap Core 2.9 or newer.'),
                    { selection: children => <ArticleLink to="selection-bias">{children}</ArticleLink> },
                )}
            </P>
        </Section>

        <Section title={i18n.t('Compare only under the same parameters')}>
            <P>
                {rich(
                    i18n.t('The parameters change the test, and with it every score. Shorter forecasts, or splits that fall in an easy year, give any model a better score. So only compare models that were evaluated on the same dataset with the same backtest parameters. That is exactly what a benchmark groups together. See <comparing>comparing models</comparing>.'),
                    { comparing: children => <ArticleLink to="comparing-models">{children}</ArticleLink> },
                )}
            </P>
            <SubSection title={i18n.t('Choose before you look')}>
                <P>
                    {i18n.t('Decide the parameters from the decision you need to support, before you see any results. Trying parameters until your favourite model wins tells you about the parameters, not the model.')}
                </P>
            </SubSection>
        </Section>

        <InTheApp>
            <P>
                {rich(
                    i18n.t('The parameters are under <b>Backtest parameters</b> in <new>New evaluation</new> and <benchmark>New benchmark</benchmark>. The form fills in the defaults for the dataset\'s period type, warns with "Not enough history" when the dataset is too short, and, with Chap Core 2.9 or newer, warns when there are too few splits for a selection bias estimate.'),
                    {
                        new: children => <AppLink to="/evaluate/from-dataset">{children}</AppLink>,
                        benchmark: children => <AppLink to="/evaluate/benchmarks/new">{children}</AppLink>,
                    },
                )}
            </P>
            <P>
                {rich(
                    i18n.t('Change the defaults for everyone under Settings, <defaults>Modeling defaults</defaults>, in "Weekly backtest defaults" and "Monthly backtest defaults". The <benchmarks>Benchmarks</benchmarks> page shows the parameters of each benchmark.'),
                    {
                        defaults: children => <AppLink to="/settings/modeling-defaults">{children}</AppLink>,
                        benchmarks: children => <AppLink to="/evaluate/benchmarks">{children}</AppLink>,
                    },
                )}
            </P>
            <P>
                {i18n.t('Backtest parameters need Chap Core 2.4 or newer, and the stored modeling defaults Chap Core 2.6 or newer. Older versions use their own defaults.')}
            </P>
        </InTheApp>

        <Check
            question={i18n.t('Model A was evaluated with 3 forecast periods and has a CRPS of 40. Model B was evaluated on the same data with 1 forecast period and has a CRPS of 30. What can you say?')}
            options={[
                {
                    label: i18n.t('Model B is the better model'),
                    explanation: i18n.t('Forecasting one period ahead is usually easier, so B had an easier test. The scores cannot be compared.'),
                },
                {
                    label: i18n.t('Nothing yet. Evaluate both with the same backtest parameters.'),
                    correct: true,
                    explanation: i18n.t('Scores are only comparable under the same dataset and backtest parameters, as in one benchmark.'),
                },
                {
                    label: i18n.t('Model A is better, because it forecasts further ahead'),
                    explanation: i18n.t('Forecasting further ahead is more useful, but it does not make the score better. The two numbers answer different questions.'),
                },
            ]}
        />

        <Check
            question={i18n.t('An evaluation that used the Observed weather provider has the best scores of all. What should you do with it?')}
            options={[
                {
                    label: i18n.t('Make a prediction setup from it'),
                    explanation: i18n.t('Chap Core will not make predictions with Observed weather, because the weather of future periods is not known yet.'),
                },
                {
                    label: i18n.t('Evaluate the model again with a provider that forecasts the weather, and compare that'),
                    correct: true,
                    explanation: i18n.t('Only a provider that forecasts the weather shows how the model will do in use. The gap between the two tells you how much the model leans on the weather being known.'),
                },
                {
                    label: i18n.t('Trust its ranking in the benchmark, since every model there used the same provider'),
                    explanation: i18n.t('They all had the observed weather, so the ranking shows which model makes best use of perfect weather. That is not how the models will do in use.'),
                },
            ]}
        />

        <KeyPoints
            items={[
                i18n.t('Forecast periods follow the decision. Splits and step decide how much of the past is tested.'),
                i18n.t('Periods needed = forecast periods + (splits − 1) × step + 1, and models need far more to learn well.'),
                i18n.t('Observed weather looks ahead. Use a provider that forecasts the weather for anything you will act on.'),
                i18n.t('Only compare scores made with the same dataset and the same backtest parameters.'),
            ]}
        />
    </>
);

export const article: LearnArticle = {
    id: 'backtest-parameters',
    topic: 'evaluation',
    order: 2,
    title: () => i18n.t('Backtest parameters'),
    summary: () => i18n.t('Forecast periods, splits, step, training runs and the future-weather provider. What each one changes, the defaults and the history they need.'),
    keywords: () => [
        i18n.t('forecast periods'),
        i18n.t('number of splits'),
        i18n.t('step between splits'),
        i18n.t('stride'),
        i18n.t('number of training runs'),
        i18n.t('retrain'),
        i18n.t('future-weather provider'),
        i18n.t('seasonal climatology'),
        i18n.t('observed weather'),
        i18n.t('modeling defaults'),
        i18n.t('not enough history'),
        i18n.t('horizon'),
    ],
    terms: [
        {
            term: () => i18n.t('Forecast periods'),
            definition: () => i18n.t('How many periods ahead each split of a backtest forecasts.'),
        },
        {
            term: () => i18n.t('Step between splits'),
            definition: () => i18n.t('How many periods lie between two now-points of a backtest.'),
        },
        {
            term: () => i18n.t('Future-weather provider'),
            definition: () => i18n.t('Where a backtest or prediction gets the weather for the periods it forecasts, such as Seasonal climatology.'),
        },
    ],
    related: ['backtests', 'comparing-models', 'selection-bias', 'overfitting-and-data-leakage'],
    Content,
};
