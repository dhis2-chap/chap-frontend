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
import { EvaluationPatterns } from '../../interactive/EvaluationPatterns/EvaluationPatterns';
import type { Definition, Explanation } from '../types';

export const definitions = {
    'split-period': {
        term: () => i18n.t('Split period'),
        definition: () => i18n.t('The first period one backtest split forecasts. The split\'s now-point is the period just before it, so the model has seen nothing from the split period on.'),
        article: 'reading-evaluation-results',
    },
    'forecast-horizon': {
        term: () => i18n.t('Forecast horizon'),
        definition: () => i18n.t('How many periods ahead a forecast is. A forecast 1 period ahead is made one period before the period it forecasts.'),
        article: 'reading-evaluation-results',
    },
} satisfies Record<string, Definition>;

export const explanations = {
    'reading-evaluation-results/page-parts': {
        title: () => i18n.t('What is on the page'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('Open an evaluation from the list of evaluations to see its details. If you are new to backtests, read <backtests>Backtests</backtests> first. The page has these parts.'),
                        { backtests: children => <ArticleLink to="backtests">{children}</ArticleLink> },
                    )}
                </P>
                <Terms
                    items={[
                        {
                            term: i18n.t('Evaluation result'),
                            definition: i18n.t('The forecasts of one split, starting at its split period, drawn next to what was reported. Pick All locations or one organisation unit on the left, and move the Split period slider underneath to see the forecasts from another split.'),
                        },
                        {
                            term: i18n.t('Summary'),
                            definition: i18n.t('The name of the evaluation, the model and the version of its modeling package, the period type and training period, the locations, the target column and the backtest parameters.'),
                        },
                        {
                            term: i18n.t('Evaluation metrics'),
                            definition: rich(
                                i18n.t('One score per <metrics>metric</metrics>, aggregated across all evaluation splits and organisation units. Each score is shown next to a baseline model, the default baseline unless you choose another model under Compare with.'),
                                { metrics: children => <ArticleLink to="metrics">{children}</ArticleLink> },
                            ),
                        },
                        {
                            term: i18n.t('Evaluation plots'),
                            definition: i18n.t('More plots of the same forecasts, from chap-core.'),
                        },
                        {
                            term: i18n.t('Outbreak detection'),
                            definition: rich(
                                i18n.t('How well the signals of a signal policy would have matched observed outbreaks in the backtest. See <outbreak>Outbreak metrics</outbreak>. Needs chap-core 2.6 or newer.'),
                                { outbreak: children => <ArticleLink to="outbreak-metrics">{children}</ArticleLink> },
                            ),
                        },
                        {
                            term: i18n.t('Quick actions'),
                            definition: i18n.t('Create prediction setup (or Predict, once the evaluation has one), Compare with... and Create new based on... The last one asks which of the name, dataset and model to copy, then opens New evaluation with them filled in. The backtest parameters start from the defaults, so check them. With the decision support setup turned on, Continue in decision support setup takes the evaluation there.'),
                        },
                    ]}
                />
            </>
        ),
    },
    'reading-evaluation-results/result-plot': {
        title: () => i18n.t('Reading the evaluation result plot'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('The orange line, <b>Actual values</b>, is what was really reported. The blue line, <b>Median prediction</b>, is the middle of the forecast. The model made it from the data up to the period before the split period, without seeing the split period or anything after it.'),
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('The darker band, <b>50% prediction interval</b>, is where the model expected half of the reported values to land. The lighter band, <b>80% prediction interval</b>, should hold about 8 in 10. <bands>Forecasts and bands</bands> explains where the bands come from.'),
                        { bands: children => <ArticleLink to="forecasts-and-bands">{children}</ArticleLink> },
                    )}
                </P>

                <SubSection title={i18n.t('What good looks like')}>
                    <P>
                        {i18n.t('The median follows the shape of what was reported after the split, rising and falling with it. Most reported values sit inside the bands, but not all of them. If a band is honest, about 2 in 10 reported values land outside the 80% band, counted over many split periods and places. Some misses are expected.')}
                    </P>
                    <Figure caption={i18n.t('Made-up cases over 14 months. Each forecast was made one month ahead, from its own now-point, and the forecasts are strung together. Switch between the patterns and read the verdict under the plot. Each one is checked against the same reported cases.')}>
                        <EvaluationPatterns />
                    </Figure>
                    <P>
                        {i18n.t('In the app, the Evaluation result plot shows the forecast of one split period at a time, starting at the split period itself. To see a pattern like these over a whole season, move the Split period slider through the season. Or open Forecast Grid (Locations x Horizons) under Evaluation plots and choose the forecast horizon 1 period ahead, which strings forecasts together as above.')}
                    </P>
                </SubSection>

                <SubSection title={i18n.t('Warning signs')}>
                    <List
                        items={[
                            rich(i18n.t('<b>A step behind.</b> In one split period the forecast stays flat at the last value before the split, so it misses a rise that starts right after. Strung together over many splits, the median rises only after cases have risen. The model would warn you too late.')),
                            rich(i18n.t('<b>A band too wide to use.</b> Every value is inside, but the band spans from almost no cases to far more than ever happened. It is honest about being unsure and gives you nothing to plan with.')),
                            rich(
                                i18n.t('<b>A band too narrow.</b> Many reported values fall outside the band. The model is <coverage>overconfident</coverage>, so a forecast that looks certain is not.'),
                                { coverage: children => <ArticleLink to="coverage">{children}</ArticleLink> },
                            ),
                            rich(i18n.t('<b>A missed peak.</b> The model expects a usual season and stays low while cases climb. This is the moment a forecast matters most.')),
                        ]}
                    />
                    <Callout kind="warning">
                        <P>
                            {i18n.t('Close is not enough, and neither is a wide band. Read the line and the band together. Then look at several split periods and organisation units before you judge. One good-looking split can be luck, and one bad one can be a hard year.')}
                        </P>
                    </Callout>
                </SubSection>
            </>
        ),
    },
    'reading-evaluation-results/evaluation-plots': {
        title: () => i18n.t('The evaluation plots'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Choose a plot under Select visualization. Most plots can then be narrowed down with Select organisation unit, Select split period and Select forecast horizon. A forecast horizon of 1 period ahead means forecasts made one period before the period they forecast. Check the horizon you will use for decisions, since forecasts further ahead are often less accurate.')}
                </P>
                <P>
                    {i18n.t('The plots are defined system-wide in chap-core, so the list depends on your chap-core version. These are the built-in ones.')}
                </P>
                <Terms
                    items={[
                        {
                            term: i18n.t('Evaluation Plot'),
                            definition: i18n.t('What was reported and the forecasts over time, with the bands and earlier data for context.'),
                        },
                        {
                            term: i18n.t('Forecast Grid (Locations x Horizons)'),
                            definition: i18n.t('The forecasts and scores in a grid, one row per location and one column per forecast horizon. Each cell strings together the forecasts made that many periods ahead, from every split period.'),
                        },
                        {
                            term: i18n.t('Predicted vs Actual'),
                            definition: i18n.t('One dot per forecast, with the median forecast against what was reported. Dots on the dashed diagonal were exactly right. The plain version squeezes large numbers together, so small and large districts fit on one plot. The linear version shows the values as they are.'),
                        },
                        {
                            term: i18n.t('Sample Bias by Horizon, Sample Bias by Time Period'),
                            definition: rich(
                                i18n.t('The share of forecast values that were above what was reported. About half is unbiased, more means the model forecasts too high. See <bias>Sample bias</bias>.'),
                                { bias: children => <ArticleLink to="sample-bias">{children}</ArticleLink> },
                            ),
                        },
                    ]}
                />
            </>
        ),
    },
    'reading-evaluation-results/plots-to-scores': {
        title: () => i18n.t('From plots to scores'),
        Body: () => (
            <P>
                {rich(
                    i18n.t('Plots show why a model does well or badly, but they stop working when you have many places and splits. The Evaluation metrics widget sums everything up in numbers. A score means little alone, so read it next to a <baseline>baseline model</baseline>, and compare models as explained in <comparing>Comparing models</comparing>.'),
                    {
                        baseline: children => <ArticleLink to="baseline-models">{children}</ArticleLink>,
                        comparing: children => <ArticleLink to="comparing-models">{children}</ArticleLink>,
                    },
                )}
            </P>
        ),
    },
    'reading-evaluation-results/next-steps': {
        title: () => i18n.t('What to do after reading an evaluation'),
        Body: () => (
            <List
                items={[
                    rich(i18n.t('<b>It looks good and beats the baseline.</b> Choose Create prediction setup under Quick actions to use the model for predictions.')),
                    rich(i18n.t('<b>You are not sure.</b> Choose Compare with... to see its forecasts next to a baseline model or another evaluation, location by location.')),
                    rich(
                        i18n.t('<b>You see a warning sign.</b> Try another model on exactly the same test. Open the benchmark of this evaluation on the <benchmarks>Benchmarks</benchmarks> page and choose Add models. The new run gets the same dataset and backtest parameters, so its scores can be compared, as in <comparing>Comparing models</comparing>.'),
                        {
                            benchmarks: children => <AppLink to="/evaluate/benchmarks">{children}</AppLink>,
                            comparing: children => <ArticleLink to="comparing-models">{children}</ArticleLink>,
                        },
                    ),
                ]}
            />
        ),
    },
    'reading-evaluation-results/in-the-app': {
        title: () => i18n.t('Evaluation results in the Modeling App'),
        framed: true,
        Body: () => (
            <InTheApp>
                <P>
                    {rich(
                        i18n.t('Find an evaluation on the <evaluations>Evaluations</evaluations> page and choose View to open its details. From a benchmark on the <benchmarks>Benchmarks</benchmarks> page, View evaluation opens the same page.'),
                        {
                            evaluations: children => <AppLink to="/evaluate">{children}</AppLink>,
                            benchmarks: children => <AppLink to="/evaluate/benchmarks">{children}</AppLink>,
                        },
                    )}
                </P>
                <P>
                    {i18n.t('On the Evaluations page, Download in the actions menu of an evaluation saves its dataset or its metrics as a CSV file, for a spreadsheet or a report. The dataset file holds the data values, so check who may see it before you share it.')}
                </P>
            </InTheApp>
        ),
    },
    'reading-evaluation-results/check': {
        title: () => i18n.t('Check your understanding of evaluation results'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('Every reported value of an evaluation is inside the 80% band, but the band runs from 0 to 600 cases where about 100 were reported. What does that tell you?')}
                options={[
                    {
                        label: i18n.t('The model is well calibrated, because nothing falls outside'),
                        explanation: i18n.t('An honest 80% band misses about 2 in 10 values. One that catches everything is wider than it needs to be.'),
                    },
                    {
                        label: i18n.t('The band is too wide to act on, even though it catches everything'),
                        correct: true,
                        explanation: i18n.t('A very wide band is always right and never useful. You cannot plan a response on anything between 0 and 600 cases.'),
                    },
                    {
                        label: i18n.t('This is the best model, since no other can do better than all values inside'),
                        explanation: i18n.t('More values inside is not always better. Scores such as CRPS reward a band that is both honest and narrow.'),
                    },
                ]}
            />
        ),
    },
    'reading-evaluation-results/key-points': {
        title: () => i18n.t('Evaluation results in short'),
        framed: true,
        Body: () => (
            <KeyPoints
                items={[
                    i18n.t('Good means the median follows what was reported and, over many splits, about 8 in 10 values sit inside the 80% band.'),
                    i18n.t('Watch for a median a step behind, a band too wide or too narrow, and a missed peak.'),
                    i18n.t('Look at several split periods, places and horizons before you judge a model.'),
                    i18n.t('Use the scores to sum up, always next to a baseline model.'),
                ]}
            />
        ),
    },
} satisfies Record<`reading-evaluation-results/${string}`, Explanation>;
