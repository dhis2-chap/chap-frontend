import i18n from '@dhis2/d2-i18n';
import {
    AppLink,
    ArticleLink,
    Callout,
    Check,
    Example,
    Formula,
    InTheApp,
    KeyPoints,
    List,
    P,
    SubSection,
    Table,
    rich,
} from '../../blocks';
import type { Definition, Explanation } from '../types';

export const definitions = {
    'benchmark': {
        term: () => i18n.t('Benchmark'),
        definition: () => i18n.t('The models run on one dataset, target column and backtest parameters, grouped on the Benchmarks page. Their scores can be compared.'),
        article: 'comparing-models',
    },
    'relative-improvement': {
        term: () => i18n.t('Relative improvement'),
        definition: () => i18n.t('How much better a score is than the baseline\'s, as a share. +20% means 20% better, −20% means 20% worse.'),
        article: 'comparing-models',
    },
} satisfies Record<string, Definition>;

export const explanations = {
    'comparing-models/like-with-like': {
        title: () => i18n.t('Compare like with like'),
        Body: () => (
            <>
                <P>
                    {i18n.t('A score depends on the data as much as on the model. A calm year, other places or a shorter forecast can give any model a better score. Two scores can only be compared when the models were evaluated on the same dataset, the same target column and the same backtest parameters.')}
                </P>
                <P>
                    {rich(
                        i18n.t('Models run on the same dataset, target column and backtest parameters are grouped in one <b>benchmark</b> on the <benchmarks>Benchmarks</benchmarks> page, whatever you name the runs. Benchmarks need Chap Core 2.4 or newer.'),
                        { benchmarks: children => <AppLink to="/evaluate/benchmarks">{children}</AppLink> },
                    )}
                </P>
                <P>
                    {i18n.t('The same dataset means the same saved dataset in Chap. Importing the same data again creates a new dataset, and its evaluations land in a new benchmark. Every backtest parameter must match too, including the future-weather provider and the number of training runs.')}
                </P>
                <Callout kind="warning">
                    <P>
                        {i18n.t('Do not compare scores from different benchmarks. A model scored 3 months ahead will usually look better than one scored 6 months ahead, even if it is the worse model. Run both models in the same benchmark instead.')}
                    </P>
                </Callout>
            </>
        ),
    },
    'comparing-models/benchmark-table': {
        title: () => i18n.t('Reading the benchmark table'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Open a benchmark to see one row per model run and one column per metric. Each score is aggregated across all splits and organisation units. The best score in each column is highlighted, including ties.')}
                </P>
                <P>
                    {rich(
                        i18n.t('Best only means best among these runs, not a good score. If every model is poor, one of them is still highlighted. That is why the table can compare each run with a <baseline>baseline model</baseline>.'),
                        { baseline: children => <ArticleLink to="baseline-models">{children}</ArticleLink> },
                    )}
                </P>

                <SubSection title={i18n.t('Compare with baseline')}>
                    <P>
                        {rich(
                            i18n.t('Chap Core runs its simple baseline models on every benchmark by itself. Tick Compare with baseline and choose the one to compare with. It starts at the Default baseline model from the modeling defaults, see <baselines>Baseline models</baselines>.'),
                            { baselines: children => <ArticleLink to="baseline-models" section="baseline-models/how-chap-runs-them">{children}</ArticleLink> },
                        )}
                    </P>
                    <P>
                        {i18n.t('The table then shows how each run did compared with the baseline. Positive means better than the baseline, negative means worse. For error scores such as CRPS, MAE and RMSE this is the relative improvement.')}
                    </P>
                    <Formula>
                        {i18n.t('Relative improvement = 1 − model score ÷ baseline score')}
                    </Formula>
                    <Example>
                        <P>
                            {i18n.t('The baseline has an MAE of 30 cases and your model 24. The relative improvement is 1 − 24 ÷ 30 = 0.2, shown as +20%, so your model\'s misses were 20% smaller. An MAE of 36 would give −20%, 20% worse.')}
                        </P>
                    </Example>
                    <P>
                        {rich(
                            i18n.t('Coverage is compared in another way, because it has a target. Coverage 10-90 should be 0.8, meaning 8 in 10 reported values inside the 80% band, and anything from 0.8 up counts as on target. The table shows how much closer to 0.8 the model got than the baseline. Made-up example. The baseline is at 0.70, 0.10 short of the target, and the model at 0.78, 0.02 short, so the model is 0.08 closer and the table shows +0.08. Two models at 0.85 and 0.95 are both on target and count as equal. See <coverage>Coverage</coverage>.'),
                            { coverage: children => <ArticleLink to="coverage">{children}</ArticleLink> },
                        )}
                    </P>
                </SubSection>

                <SubSection title={i18n.t('What the difference means')}>
                    <Table
                        head={[i18n.t('Compared with the baseline'), i18n.t('What it means')]}
                        rows={[
                            [i18n.t('Worse or the same'), i18n.t('Not worth its extra data and effort. It should not go into a prediction setup.')],
                            [i18n.t('A little better'), i18n.t('May have been luck. Check the run-to-run variation, the plots and the selection bias.')],
                            [i18n.t('Clearly better'), i18n.t('Worth a closer look. Whether it is good enough depends on the decision and the place.')],
                        ]}
                    />
                </SubSection>
            </>
        ),
    },
    'comparing-models/luck-between-runs': {
        title: () => i18n.t('Luck between runs'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Some models draw random numbers when they train or forecast, so the same model can score a little differently each time. If you add a model that has already run in the benchmark with the same version, the app warns you. Running it again adds another row, so you can see how much the scores vary between runs.')}
                </P>
                <P>
                    {rich(
                        i18n.t('If two models are closer than one model\'s own spread between runs, you cannot tell them apart. The more models you try, the more the best one owes to luck. <bias>Selection bias</bias> explains how much.'),
                        { bias: children => <ArticleLink to="selection-bias">{children}</ArticleLink> },
                    )}
                </P>
            </>
        ),
    },
    'comparing-models/metrics-first': {
        title: () => i18n.t('Choose your metrics first'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('The default metrics are the columns shown first on benchmarks and evaluations, in the order listed. The first one is the metric the decision support setup sorts by and the selection bias summary uses. They are set under Metrics in <defaults>Modeling defaults</defaults> and apply to everyone using the Chap server. Unless changed, the first is CRPS (log1p), CRPS on a scale that keeps large districts from drowning out small ones. Show all metrics shows the rest, and <metrics>Metrics</metrics> explains them.'),
                        {
                            defaults: children => <AppLink to="/settings/modeling-defaults">{children}</AppLink>,
                            metrics: children => <ArticleLink to="metrics">{children}</ArticleLink>,
                        },
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('Decide which metric matters before you look at the results. <crps>CRPS</crps> is a good main metric because it scores the whole forecast, the median and the band. Switching to the metric where your favourite model wins is a way to fool yourself.'),
                        { crps: children => <ArticleLink to="crps">{children}</ArticleLink> },
                    )}
                </P>
            </>
        ),
    },
    'comparing-models/scores-and-plots': {
        title: () => i18n.t('Scores to compare, plots to understand'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('Scores tell you which model did better overall. Plots tell you why, and where. Before you trust a winner, look at its forecasts in the places and seasons you care about, as described in <reading>Reading evaluation results</reading>.'),
                        { reading: children => <ArticleLink to="reading-evaluation-results">{children}</ArticleLink> },
                    )}
                </P>
                <P>
                    {i18n.t('The Compare evaluations page shows the forecasts of two evaluations next to each other, location by location, one split period at a time. Choose a base evaluation and one to compare with. Compatible evaluations have overlapping organisation units and split periods. The baseline models of the base evaluation\'s benchmark are listed too, marked as baseline.')}
                </P>
                <Callout>
                    <P>
                        {i18n.t('Compatible is looser than the same benchmark. Two compatible evaluations can still differ in their data, places and backtest parameters. Use the page to look at forecasts, and the benchmark table to compare scores.')}
                    </P>
                </Callout>
            </>
        ),
    },
    'comparing-models/no-model-beats-baseline': {
        title: () => i18n.t('When no model beats the baseline'),
        Body: () => (
            <>
                <P>
                    {i18n.t('It happens, and it is a useful result. It tells you that, with this data, a simple rule does as well as the models you tried. Do not put such a model into a prediction setup. Instead, try these.')}
                </P>
                <List
                    items={[
                        rich(
                            i18n.t('Check the data for gaps, reporting changes or outbreak responses. See <datasets>Datasets</datasets>.'),
                            { datasets: children => <ArticleLink to="datasets">{children}</ArticleLink> },
                        ),
                        rich(
                            i18n.t('Try other <covariates>covariates</covariates>, modeling packages or <configs>configurations</configs>, in the same benchmark.'),
                            {
                                covariates: children => <ArticleLink to="covariates">{children}</ArticleLink>,
                                configs: children => <ArticleLink to="configurations-and-tuning">{children}</ArticleLink>,
                            },
                        ),
                        i18n.t('Ask whether the decision could use a shorter forecast. If so, evaluate in a new benchmark, with its own baselines.'),
                    ]}
                />
            </>
        ),
    },
    'comparing-models/in-the-app': {
        title: () => i18n.t('Comparing models in the Modeling App'),
        framed: true,
        Body: () => (
            <InTheApp>
                <P>
                    {rich(
                        i18n.t('Compare scores on the <benchmarks>Benchmarks</benchmarks> page. Open a benchmark and use Add models to run more models on the same data and backtest parameters. Compare forecasts on the <compare>Compare evaluations</compare> page, or use Compare with... in the Quick actions of an evaluation. The default metrics and the default baseline model are in <defaults>Modeling defaults</defaults>.'),
                        {
                            benchmarks: children => <AppLink to="/evaluate/benchmarks">{children}</AppLink>,
                            compare: children => <AppLink to="/evaluate/compare">{children}</AppLink>,
                            defaults: children => <AppLink to="/settings/modeling-defaults">{children}</AppLink>,
                        },
                    )}
                </P>
            </InTheApp>
        ),
    },
    'comparing-models/check-baseline': {
        title: () => i18n.t('Check your understanding of comparing with the baseline'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('In a benchmark, model A has the highlighted best CRPS. With Compare with baseline ticked, its CRPS shows −5%. What do you do?')}
                options={[
                    {
                        label: i18n.t('Use model A, it is the best in the benchmark'),
                        explanation: i18n.t('Best among these runs is not good. −5% means its forecasts were 5% worse than the simple baseline.'),
                    },
                    {
                        label: i18n.t('Do not use model A for predictions, the baseline did better'),
                        correct: true,
                        explanation: i18n.t('A model that does not beat the baseline is not worth its extra data and effort. Look for the reason, or try other models.'),
                    },
                    {
                        label: i18n.t('Choose another metric where model A beats the baseline'),
                        explanation: i18n.t('Picking the metric after seeing the results fools you. Decide which metric matters before you look.'),
                    },
                ]}
            />
        ),
    },
    'comparing-models/check-benchmarks': {
        title: () => i18n.t('Check your understanding of comparing scores across benchmarks'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('Model X has an MAE of 12 in one benchmark, forecasting 3 months ahead. Model Y has an MAE of 18 in another benchmark, forecasting 6 months ahead. Which model is better?')}
                options={[
                    {
                        label: i18n.t('Model X, its MAE is lower'),
                        explanation: i18n.t('The scores were made on different backtests. Forecasting 3 months ahead is easier, so any model would score better there.'),
                    },
                    {
                        label: i18n.t('You cannot tell. Run both in the same benchmark'),
                        correct: true,
                        explanation: i18n.t('Only models evaluated on the same data, target and backtest parameters can be compared.'),
                    },
                    {
                        label: i18n.t('Model Y, because 6 months ahead is harder'),
                        explanation: i18n.t('Harder, yes, but that does not make Y better. You do not know how X would do 6 months ahead.'),
                    },
                ]}
            />
        ),
    },
    'comparing-models/key-points': {
        title: () => i18n.t('Comparing models in short'),
        framed: true,
        Body: () => (
            <KeyPoints
                items={[
                    i18n.t('Compare scores only within one benchmark, the same data, target and backtest parameters.'),
                    i18n.t('Best in the table is not good. Compare with the baseline, and leave out models that do not beat it.'),
                    i18n.t('Small differences can be luck. Look at run-to-run variation and selection bias.'),
                    i18n.t('Choose the metric first, then use plots to see why a model wins.'),
                ]}
            />
        ),
    },
} satisfies Record<`comparing-models/${string}`, Explanation>;
