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
    List,
    P,
    Table,
    Terms,
    rich,
} from '../../blocks';
import { BacktestGrid } from '../../interactive/BacktestGrid/BacktestGrid';
import { CHAP_CORE_BACKTEST_DEFAULTS } from '../../interactive/BacktestGrid/backtestLayout';
import { WeatherProviderDemo } from '../../interactive/WeatherProviderDemo/WeatherProviderDemo';
import { getMinimumSelectionBiasSplits } from '@/components/NewEvaluationForm/selectionBiasSplits';
import type { Definition, Explanation } from '../types';

const { WEEK, MONTH } = CHAP_CORE_BACKTEST_DEFAULTS;

export const definitions = {
    'forecast-periods': {
        term: () => i18n.t('Forecast periods'),
        definition: () => i18n.t('How many periods ahead each split of a backtest forecasts.'),
        article: 'backtest-parameters',
    },
    'step-between-splits': {
        term: () => i18n.t('Step between splits'),
        definition: () => i18n.t('How many periods lie between two now-points of a backtest.'),
        article: 'backtest-parameters',
    },
} satisfies Record<string, Definition>;

export const explanations = {
    'backtest-parameters/parameters': {
        title: () => i18n.t('The backtest parameters'),
        Body: () => (
            <>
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
                            definition: i18n.t('How many periods apart the now-points are. With monthly data and a step of 1, the now-points are one month apart, so with 3 forecast periods each month is forecast by up to 3 splits. With a step of 3, they are three months apart and the forecasts sit end to end.'),
                        },
                        {
                            term: i18n.t('Number of training runs'),
                            definition: i18n.t('How many times the model learns from the data during the backtest. With 1, it learns once, from the data up to and including the first now-point, and uses that for every split. With more, it learns again at some of the later now-points, spread evenly, from all the data up to there. It cannot be more than the number of splits.'),
                        },
                        {
                            term: i18n.t('Future-weather provider'),
                            definition: i18n.t('Where the weather for the forecast periods comes from.'),
                        },
                    ]}
                />
                <Figure caption={i18n.t('Move the sliders. With a step shorter than the forecast periods, the same month is forecast in several rows. Add splits or lengthen the step, and 30 months soon stop being enough.')}>
                    <BacktestGrid controls />
                </Figure>
                <P>
                    {i18n.t('More training runs bring the backtest closer to real use, where Chap trains the configured model again at every prediction run. Each run takes time, so a backtest with many training runs takes longer.')}
                </P>
            </>
        ),
    },
    'backtest-parameters/future-weather-provider': {
        title: () => i18n.t('Future-weather provider'),
        Body: () => (
            <>
                <P>
                    {i18n.t('A model that uses rainfall or temperature needs them for the periods it forecasts. When you forecast for real, that weather has not happened yet. The provider decides what the model gets instead. chap-core currently offers four.')}
                </P>
                <Table
                    head={[i18n.t('Provider'), i18n.t('What the model gets')]}
                    rows={[
                        [
                            i18n.t('Seasonal climatology'),
                            i18n.t('The usual weather for that month or week of the year in each organisation unit, learned from the data up to and including the now-point. This is the default.'),
                        ],
                        [
                            i18n.t('Damped persistence'),
                            i18n.t('The usual weather for that time of year, nudged by how unusual the latest period was. If last month was much wetter than usual, next month is forecast a bit wetter than usual, and later months closer to usual.'),
                        ],
                        [
                            i18n.t('MSTL + ARIMA'),
                            i18n.t('A statistical weather forecast, by a method called MSTL + ARIMA, that carries on the seasonal pattern and the recent trend. It needs more than two full years of history.'),
                        ],
                        [
                            i18n.t('Observed weather'),
                            i18n.t('The weather that was really observed in the forecast periods. It looks ahead.'),
                        ],
                    ]}
                />
                <Figure caption={i18n.t('Made-up rainfall. Switch the provider and see what the model is given for the three months after the now-point. Only Observed weather knows what really happened.')}>
                    <WeatherProviderDemo />
                </Figure>
                <Callout kind="warning">
                    <P>
                        {rich(
                            i18n.t('<b>Observed weather</b> gives the model information it could never have when forecasting for real, so its scores look better than the model can do in use. This is a form of <leakage>data leakage</leakage>. At most it shows how much a model would gain from perfect weather forecasts. A prediction setup uses the provider its evaluation was run with, and chap-core will not make predictions with Observed weather.'),
                            { leakage: children => <ArticleLink to="overfitting-and-data-leakage">{children}</ArticleLink> },
                        )}
                    </P>
                </Callout>
            </>
        ),
    },
    'backtest-parameters/defaults': {
        title: () => i18n.t('Default backtest parameters'),
        Body: () => (
            <>
                <P>
                    {i18n.t('chap-core has separate defaults for weekly and monthly data. These are the defaults it ships with. An administrator can change them for everyone on the server.')}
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
            </>
        ),
    },
    'backtest-parameters/history-needed': {
        title: () => i18n.t('How much history you need'),
        Body: () => (
            <>
                <P>
                    {i18n.t('The splits sit at the end of your data, and their forecasts cover its last periods. The model trains on the data up to and including the first now-point, so that part needs at least one period. That is the + 1 in the formula.')}
                </P>
                <Formula>
                    {i18n.t('Periods needed = forecast periods + (number of splits − 1) × step between splits + 1')}
                </Formula>
                <Example>
                    <P>
                        {i18n.t('An example with the defaults chap-core ships with. For monthly data (3 forecast periods, 7 splits, a step of 1) an evaluation needs 3 + 6 × 1 + 1 = 10 months. For weekly data (12 forecast periods, 7 splits, a step of 4) it needs 12 + 6 × 4 + 1 = 37 weeks. Your server may use other defaults. New evaluation shows the ones in use.')}
                    </P>
                </Example>
                <Figure caption={i18n.t('Change the numbers and the length of the data. Each row is one split. The legend shows what the model trains on, what it only reads, and the forecast that is scored.')}>
                    <BacktestGrid controls editableLength />
                </Figure>
                <P>
                    {i18n.t('That is the least the app accepts, not what a model needs to learn well. Most models need several years of data, so they can see the seasons repeat.')}
                </P>
                <Callout kind="warning" title={i18n.t('The defaults test less than a year')}>
                    <P>
                        {i18n.t('With the defaults every scored forecast lies in the last 9 months (monthly data) or 36 weeks (weekly data). That is less than a year, so part of the season is never tested. If your decision is about the peak season, add splits so they cover it, for example 12 or more for monthly data, and check that the dataset is still long enough.')}
                    </P>
                </Callout>
            </>
        ),
    },
    'backtest-parameters/what-chap-checks': {
        title: () => i18n.t('What Chap checks before a backtest runs'),
        Body: () => (
            <>
                <P>
                    {i18n.t('A backtest scores the last periods of the dataset. How many is forecast periods + (number of splits − 1) × step between splits. With the monthly defaults that is the last 9 months.')}
                </P>
                <List
                    items={[
                        rich(
                            i18n.t('A <masked>masked range</masked> may not fall in the scored periods. If it does, the evaluation fails. Use fewer forecast periods or splits, or a dataset whose masked range lies earlier.'),
                            { masked: children => <ArticleLink to="datasets" section="datasets/masked-ranges">{children}</ArticleLink> },
                        ),
                        i18n.t('An organisation unit with no reported values of the target, usually cases, in the periods before the scored ones is left out, because a model has nothing to learn from there. The results then show fewer organisation units than the dataset has. If every one is left out, the evaluation fails.'),
                    ]}
                />
            </>
        ),
    },
    'backtest-parameters/selection-bias-splits': {
        title: () => i18n.t('Splits for a selection bias estimate'),
        Body: () => (
            <P>
                {rich(
                    i18n.t('When several models are compared, Chap can estimate how much of the best model\'s lead may be luck. This <selection>selection bias</selection> estimate needs more splits the further ahead each split forecasts. With 1 forecast period {{oneSplits}} splits are enough. The monthly defaults forecast {{periods}} periods, which takes {{required}} splits, but they have only {{splits}}. The form warns you when there are too few. It needs chap-core 2.9 or newer.', {
                        oneSplits: getMinimumSelectionBiasSplits(1),
                        periods: MONTH.nPeriods,
                        required: getMinimumSelectionBiasSplits(MONTH.nPeriods),
                        splits: MONTH.nSplits,
                    }),
                    { selection: children => <ArticleLink to="selection-bias">{children}</ArticleLink> },
                )}
            </P>
        ),
    },
    'backtest-parameters/choose-before-you-look': {
        title: () => i18n.t('Choose backtest parameters before you look'),
        Body: () => (
            <P>
                {i18n.t('Decide the parameters from the decision you need to support, before you see any results. Trying parameters until your favourite model wins tells you about the parameters, not the model.')}
            </P>
        ),
    },
    'backtest-parameters/in-the-app': {
        title: () => i18n.t('Backtest parameters in the Modeling App'),
        framed: true,
        Body: () => (
            <InTheApp>
                <P>
                    {rich(
                        i18n.t('The parameters are under <b>Backtest parameters</b> in <new>New evaluation</new> and <benchmark>New benchmark</benchmark>. The form fills in the defaults for the dataset\'s period type, and warns with "Not enough history" when the dataset is too short.'),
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
                    {i18n.t('Backtest parameters need chap-core 2.4 or newer, and the stored modeling defaults chap-core 2.6 or newer. Older versions use their own defaults.')}
                </P>
            </InTheApp>
        ),
    },
    'backtest-parameters/check-comparable': {
        title: () => i18n.t('Check your understanding of comparing scores across backtest parameters'),
        framed: true,
        Body: () => (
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
        ),
    },
    'backtest-parameters/check-observed-weather': {
        title: () => i18n.t('Check your understanding of the Observed weather provider'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('An evaluation that used the Observed weather provider has the best scores of all. What should you do with it?')}
                options={[
                    {
                        label: i18n.t('Make a prediction setup from it'),
                        explanation: i18n.t('chap-core will not make predictions with Observed weather, because the weather of future periods is not known yet.'),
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
        ),
    },
    'backtest-parameters/key-points': {
        title: () => i18n.t('Backtest parameters in short'),
        framed: true,
        Body: () => (
            <KeyPoints
                items={[
                    i18n.t('Forecast periods follow the decision. Splits and step decide how much of the past is tested.'),
                    i18n.t('Periods needed = forecast periods + (splits − 1) × step + 1, and models need far more to learn well.'),
                    i18n.t('Observed weather looks ahead. Use a provider that forecasts the weather for anything you will act on.'),
                    i18n.t('Only compare scores made with the same dataset and the same backtest parameters.'),
                ]}
            />
        ),
    },
} satisfies Record<`backtest-parameters/${string}`, Explanation>;
