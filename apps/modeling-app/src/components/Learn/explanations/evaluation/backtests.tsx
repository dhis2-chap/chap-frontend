import i18n from '@dhis2/d2-i18n';
import {
    AppLink,
    ArticleLink,
    Callout,
    Check,
    Example,
    Figure,
    InTheApp,
    KeyPoints,
    P,
    SubSection,
    rich,
} from '../../blocks';
import { BacktestGrid } from '../../interactive/BacktestGrid/BacktestGrid';
import type { Definition, Explanation } from '../types';

export const definitions = {
    'backtest': {
        term: () => i18n.t('Backtest'),
        definition: () => i18n.t('A test of a model on past data. It forecasts periods hidden from the model and compares the forecast with what was reported. The app calls it an evaluation.'),
        article: 'backtests',
    },
    'split': {
        term: () => i18n.t('Split'),
        definition: () => i18n.t('One pretended now-point in a backtest. The model may use the data up to and including it, and forecasts the periods after it.'),
        article: 'backtests',
    },
    'hindcast': {
        term: () => i18n.t('Hindcast'),
        definition: () => i18n.t('A forecast of a past period, made with only the data from before it.'),
        article: 'backtests',
    },
    'rolling-origin-evaluation': {
        term: () => i18n.t('Rolling-origin evaluation'),
        definition: () => i18n.t('Repeating a backtest from several now-points, each a step later than the one before.'),
        article: 'backtests',
    },
} satisfies Record<string, Definition>;

export const explanations = {
    'backtests/earlier-date': {
        title: () => i18n.t('Pretend it is an earlier date'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('Pick a period in the past and call it <b>now</b>. The model may use all the data up to and including that period, cases and covariates. Everything after it is hidden. The model then forecasts the next few periods, and Chap compares that forecast with the cases that were reported for those periods.'),
                    )}
                </P>
                <P>
                    {i18n.t('Such a test is called a split, because it splits the data into what the model may learn from and what it is tested on. The app names a split by its split period, the first period it forecasts, which is the period right after the now-point.')}
                </P>
                <Example>
                    <P>
                        {i18n.t('Say your data runs to December. With a now-point at the end of June, the model reads every month up to June and forecasts July, August and September. Chap already knows what was reported in those months, so it can tell how close the forecast came.')}
                    </P>
                    <P>
                        {i18n.t('In the app, this split shows as split period July.')}
                    </P>
                </Example>
                <P>
                    {rich(
                        i18n.t('Many models also need weather for the months they forecast. When you forecast for real, nobody knows next month\'s rainfall yet, so the backtest does not hand the model the weather that was observed. A <provider>future-weather provider</provider> estimates it from the data up to the now-point instead. The one exception is the Observed weather provider, which you have to choose on purpose.'),
                        { provider: children => <ArticleLink to="backtest-parameters">{children}</ArticleLink> },
                    )}
                </P>
            </>
        ),
    },
    'backtests/many-splits': {
        title: () => i18n.t('Many now-points, not one'),
        Body: () => (
            <>
                <P>
                    {i18n.t('One now-point tests the model on one stretch of time, which may have been unusually easy or hard. So Chap repeats the test from several now-points and scores all the forecasts together.')}
                </P>
                <P>
                    {i18n.t('Chap places the splits at the end of your data. The last split forecasts up to the last period in the dataset, and each earlier now-point lies a fixed number of periods further back, the step between splits. Each split may read everything up to and including its now-point, so the history the model sees grows from one split to the next.')}
                </P>
                <Figure caption={i18n.t('Chap\'s defaults for monthly data, laid over 30 made-up months. Each row is a split. The model reads the blue months, forecasts the yellow ones, and never sees the white ones in that row.')}>
                    <BacktestGrid />
                </Figure>
                <SubSection title={i18n.t('Trained once, unless you ask for more')}>
                    <P>
                        {rich(
                            i18n.t('By default the model is trained once, on the data up to the first now-point. At the later splits the same trained model forecasts again, given the newer months as history. You can ask for more training runs, spread evenly over the splits. The <parameters>backtest parameters</parameters> article shows how.'),
                            { parameters: children => <ArticleLink to="backtest-parameters">{children}</ArticleLink> },
                        )}
                    </P>
                </SubSection>
            </>
        ),
    },
    'backtests/data-isolation': {
        title: () => i18n.t('The model never sees the answers'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('A backtest is only fair if the model has <b>never seen</b> the periods it is scored on. Chap keeps them apart. The forecast periods of a split always come after the periods the model learns from, and their cases are never given to the model. When Chap <tuning>tunes a configuration</tuning>, it scores the candidates on the training periods only.'),
                        { tuning: children => <ArticleLink to="configurations-and-tuning">{children}</ArticleLink> },
                    )}
                </P>
                <Callout kind="warning" title={i18n.t('Why not hide random months?')}>
                    <P>
                        {rich(
                            i18n.t('Many machine learning examples test on randomly chosen rows. For forecasting that gives a score that is too good. If March is hidden but February and April are used for training, the model has already seen the months around March, outbreak included. A forecast only ever looks forward, so the test has to as well. Read more in <leakage>overfitting and data leakage</leakage>.'),
                            { leakage: children => <ArticleLink to="overfitting-and-data-leakage">{children}</ArticleLink> },
                        )}
                    </P>
                </Callout>
            </>
        ),
    },
    'backtests/what-it-tells': {
        title: () => i18n.t('What a backtest can tell you'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('A backtest describes the past. It tells you how a model would have done on the years in your data. It cannot promise the same next year, when reporting, population or weather may change. That is why a prediction setup keeps <monitoring>checking the model</monitoring> once it is in use.'),
                        { monitoring: children => <ArticleLink to="monitoring">{children}</ArticleLink> },
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('A score from a backtest also means little on its own. Read it next to the <baselines>baseline models</baselines> on the same splits, and only compare models that were evaluated with the same data and the same backtest parameters. See <comparing>comparing models</comparing>.'),
                        {
                            baselines: children => <ArticleLink to="baseline-models">{children}</ArticleLink>,
                            comparing: children => <ArticleLink to="comparing-models">{children}</ArticleLink>,
                        },
                    )}
                </P>
            </>
        ),
    },
    'backtests/in-the-app': {
        title: () => i18n.t('Backtests in the Modeling App'),
        framed: true,
        Body: () => (
            <InTheApp>
                <P>
                    {rich(
                        i18n.t('In the Modeling App a backtest is called an evaluation. Evaluate, then Overview, lists them on the <evaluations>Evaluations</evaluations> page. <new>New evaluation</new> runs a backtest of the models you choose on a dataset.'),
                        {
                            evaluations: children => <AppLink to="/evaluate">{children}</AppLink>,
                            new: children => <AppLink to="/evaluate/from-dataset">{children}</AppLink>,
                        },
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('Open an evaluation to see its forecasts next to what was reported, under <b>Evaluation result</b>. In <b>Evaluation plots</b>, "Select split period" shows the forecasts from one now-point, and "Select forecast horizon" only the forecasts made a given number of periods ahead. <reading>Reading evaluation results</reading> explains the plots.'),
                        { reading: children => <ArticleLink to="reading-evaluation-results">{children}</ArticleLink> },
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('The <benchmarks>Benchmarks</benchmarks> page groups the evaluations that share a dataset, target column and backtest parameters, so their scores can be compared. Chap runs the baseline models on each benchmark by itself. Benchmarks need Chap Core 2.4 or newer, and the automatic baseline runs Chap Core 2.5 or newer.'),
                        { benchmarks: children => <AppLink to="/evaluate/benchmarks">{children}</AppLink> },
                    )}
                </P>
            </InTheApp>
        ),
    },
    'backtests/check': {
        title: () => i18n.t('Check your understanding of backtests'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('A backtest split has its now-point at the end of June and forecasts three months. What may the model use?')}
                options={[
                    {
                        label: i18n.t('All the data up to and including June'),
                        correct: true,
                        explanation: i18n.t('Everything up to the now-point is history the model may learn from. July to September stay hidden until the forecast is scored.'),
                    },
                    {
                        label: i18n.t('Everything in the dataset except the cases of July to September'),
                        explanation: i18n.t('The observed weather of those months is hidden too, unless the evaluation uses the Observed weather provider. The model gets estimated weather instead, as it would in real use.'),
                    },
                    {
                        label: i18n.t('Only the cases of June'),
                        explanation: i18n.t('The model may use the whole history before the now-point, not just the last month.'),
                    },
                ]}
            />
        ),
    },
    'backtests/key-points': {
        title: () => i18n.t('Backtests in short'),
        framed: true,
        Body: () => (
            <KeyPoints
                items={[
                    i18n.t('A backtest forecasts past periods from a pretended now-point and compares with what was reported.'),
                    i18n.t('Chap repeats this from several now-points at the end of the data, so one lucky stretch counts for less.'),
                    i18n.t('The model never sees the periods it is scored on, and the test always looks forward in time.'),
                    i18n.t('A backtest describes the past. Compare it with the baselines, and keep checking the model once it is in use.'),
                ]}
            />
        ),
    },
} satisfies Record<`backtests/${string}`, Explanation>;
