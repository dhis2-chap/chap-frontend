import i18n from '@dhis2/d2-i18n';
import {
    AppLink,
    ArticleLink,
    Callout,
    Choice,
    Code,
    P,
    Steps,
    Table,
    Term,
    rich,
} from '../../blocks';
import type { Definition, Explanation } from '../types';

/*
 * Checked against chap-core origin/master: chap_core/assessment/metrics, backtest_plots and thresholds, the Makefile
 * (lint, check, test, regen-plot-help, docker-up) and docs/contributor/creating_custom_*.md and vocabulary.md.
 * Where the docs and the code differ, this follows the code: descriptions are marked with N_ for translation, a plot
 * needs `make regen-plot-help`, and threshold params models live in params.py.
 */

const METRIC_FILE = `from chap_core.assessment.metrics import metric
from chap_core.assessment.metrics.base import (
    AggregationOp,
    DeterministicMetric,
    MetricSpec,
    OptimizationDirection,
)
from chap_core.i18n import N_


@metric()
class MyAbsoluteErrorMetric(DeterministicMetric):
    """Absolute difference between the median forecast and the reported value."""

    spec = MetricSpec(
        metric_id="my_absolute_error",
        metric_name="My Absolute Error",
        aggregation_op=AggregationOp.MEAN,
        description=N_("Average absolute difference between the forecast and the reported cases"),
        optimization_direction=OptimizationDirection.MINIMIZE,
        proper_scoring_rule=True,
        comparison_op="skill_ratio",
    )

    def compute_point_metric(self, forecast: float, observed: float) -> float:
        return abs(forecast - observed)`;

const METRIC_DISCOVER = `def _discover_metrics():
    """Import all metric modules to trigger registration."""
    # Import each module to trigger @metric() decorators
    from chap_core.assessment.metrics import (
        above_truth,
        crps,
        crps_norm,
        mae,
        mape,
        my_absolute_error,
        org_unit_ranking,
        percentile_coverage,
        rmse,
        winkler_score,
    )`;

const PLOT_FILE = `import altair as alt
import pandas as pd

from chap_core.assessment.backtest_plots import BacktestPlotBase, ChartType, backtest_plot
from chap_core.i18n import N_


@backtest_plot(
    plot_id="error_by_location",
    name=N_("Error by Location"),
    description=N_("Mean absolute error of the median forecast for each location."),
)
class ErrorByLocationPlot(BacktestPlotBase):
    def plot(
        self,
        observations: pd.DataFrame,
        forecasts: pd.DataFrame,
        historical_observations: pd.DataFrame | None = None,
    ) -> ChartType:
        keys = ["location", "time_period", "horizon_distance"]
        median = forecasts.groupby(keys)["forecast"].median().reset_index()
        merged = median.merge(observations, on=["location", "time_period"])
        merged["error"] = (merged["forecast"] - merged["disease_cases"]).abs()
        by_location = merged.groupby("location")["error"].mean().reset_index()
        chart: ChartType = alt.Chart(by_location).mark_bar().encode(x="location:N", y="error:Q")
        return chart`;

const PLOT_DISCOVER = `def _discover_plots():
    from chap_core.assessment.backtest_plots import (
        error_by_location_plot,
        evaluation_plot,
        horizon_location_grid,
        predicted_vs_actual_linear_plot,
        predicted_vs_actual_plot,
        sample_bias_plot,
    )`;

const THRESHOLD_PARAMS = `class SeasonalMaxParams(ThresholdParamsBase):
    """Parameters for the seasonal maximum strategy."""

    type: Literal["seasonal_max"]
    share: float = Field(1.0, gt=0, description="Share of the highest historical same-season value.")

    @property
    def lines(self) -> list[float]:
        return [self.share]


ThresholdParams = Annotated[
    SeasonalParams | PercentileParams | SeasonalMaxParams,
    Field(discriminator="type"),
]`;

const THRESHOLD_FILE = `import pandas as pd

from chap_core.assessment.thresholds import threshold
from chap_core.assessment.thresholds.base import ThresholdStrategyBase, align_seasonal_to_periods
from chap_core.assessment.thresholds.params import SeasonalMaxParams
from chap_core.time_period.vectorized import season_column


@threshold(
    "seasonal_max",
    "Seasonal maximum",
    SeasonalMaxParams,
    "Outbreak threshold as a share of the highest same-month (or same-week) value in the history.",
)
class SeasonalMaxStrategy(ThresholdStrategyBase[SeasonalMaxParams]):
    def compute(
        self,
        historical_observations: pd.DataFrame,
        period_ids: list[str],
        params: SeasonalMaxParams,
    ) -> pd.DataFrame:
        df = historical_observations.copy()
        season, buckets = season_column(df["time_period"])
        df[season] = buckets
        highest = df.groupby(["location", season])["disease_cases"].max().reset_index()
        highest["line"] = 0
        highest["threshold"] = highest["disease_cases"] * params.share
        return align_seasonal_to_periods(highest[["location", season, "line", "threshold"]], period_ids)`;

const THRESHOLD_DISCOVER = `def _discover_strategies():
    from chap_core.assessment.thresholds import (
        percentile,
        seasonal,
        seasonal_max,
    )`;

const CHECKS = `make lint
make test
make check`;

const path = (text: string) => <code>{text}</code>;

const checkStep = () => ({
    title: i18n.t('Test and check'),
    body: (
        <>
            <P>
                {rich(i18n.t('Run the checks from the chap-core folder. <code>make lint</code> fixes the code style, runs the type checks and updates the translation source. <code>make test</code> runs the tests. <code>make check</code> runs the style, type and translation checks a pull request must pass, without changing files.'))}
            </P>
            <Code>{CHECKS}</Code>
        </>
    ),
});

const seeItStep = () => ({
    title: i18n.t('See it in the Modeling App'),
    body: (
        <P>
            {rich(
                i18n.t('Start chap-core from your copy with <code>make docker-up</code>. It builds your changes and serves chap-core at localhost port 8000. A Modeling App <connection>connected to it</connection> shows the change. Then open a pull request on chap-core.'),
                { connection: children => <ArticleLink to="chap-connection">{children}</ArticleLink> },
            )}
        </P>
    ),
});

export const definitions = {} satisfies Record<string, Definition>;

export const explanations = {
    'extend-chap-core/what-you-can-add': {
        title: () => i18n.t('What you can add to chap-core'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Metrics, evaluation plots and threshold strategies are plug-ins in chap-core. Each is a small Python class that registers itself. You do not need to change the endpoints or the database.')}
                </P>
                <Table
                    head={[i18n.t('What'), i18n.t('In plain words'), i18n.t('What the Modeling App does with it')]}
                    rows={[
                        [
                            rich(i18n.t('<b>Metric</b>')),
                            i18n.t('One number for how good the forecasts of an evaluation are, such as MAE or CRPS.'),
                            i18n.t('Shows it under Evaluation metrics, in the benchmark table and in Modeling defaults, with no change to the app.'),
                        ],
                        [
                            rich(i18n.t('<b>Evaluation plot</b> (backtest plot in the code)')),
                            i18n.t('A chart of the forecasts of one evaluation against the reported data, such as the error for each location.'),
                            i18n.t('Lists it under Evaluation plots on the evaluation page, with no change to the app.'),
                        ],
                        [
                            rich(i18n.t('<b>Threshold strategy</b>')),
                            i18n.t('A way to compute threshold lines from past cases, such as the seasonal mean plus two standard deviations.'),
                            i18n.t('chap-core lists it, but the app offers only the strategies it has a form for. A new strategy also needs a change in the Modeling App.'),
                        ],
                        [
                            rich(i18n.t('<b>Metric plot</b>')),
                            i18n.t('A chart of one metric across locations, periods or periods ahead.'),
                            i18n.t('Nothing. Metric plots are only available from the chap-core API.'),
                        ],
                    ]}
                />
                <P>
                    {rich(
                        i18n.t('A new metric goes at the end of the metric order and is not a default metric. In <defaults>Modeling defaults</defaults> it is under Available metrics. On an evaluation it shows only after Show all metrics, until someone makes it a default.'),
                        { defaults: children => <AppLink to="/settings/modeling-defaults">{children}</AppLink> },
                    )}
                </P>
                <P>
                    {i18n.t('chap-core computes the scores when an evaluation runs and stores them. Evaluations that ran before the metric was added have no score for it. An evaluation plot is drawn when it is opened, so it works for older evaluations too.')}
                </P>
                <P>
                    {rich(
                        i18n.t('The info icon next to a metric shows the description from chap-core and whether lower or higher is better. It opens a Learn article only for metrics the Modeling App knows, such as <crps>CRPS</crps>.'),
                        { crps: children => <ArticleLink to="crps">{children}</ArticleLink> },
                    )}
                </P>
            </>
        ),
    },
    'extend-chap-core/steps': {
        title: () => i18n.t('Add one, step by step'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Get a copy of chap-core and install its development tools with uv, a tool for Python programs. On Windows, run these in WSL2, a Linux environment that is part of Windows. The tests should pass before you change anything.')}
                </P>
                <Code>{'git clone https://github.com/dhis2-chap/chap-core.git\ncd chap-core\nuv sync --dev\nsource .venv/bin/activate\npytest'}</Code>
                <P>
                    {rich(i18n.t('All paths below are inside it, under <code>chap_core</code>.'))}
                </P>
                <Choice
                    label={i18n.t('You are adding')}
                    group="extension"
                    options={[
                        {
                            id: 'metric',
                            label: i18n.t('A metric'),
                            body: (
                                <Steps
                                    steps={[
                                        {
                                            title: i18n.t('Write the metric'),
                                            body: (
                                                <>
                                                    <P>
                                                        {rich(i18n.t('Add a file in <code>chap_core/assessment/metrics</code>. A metric that compares one value per forecast with the reported value extends <code>DeterministicMetric</code>, which gets the median of the samples. A metric that needs all the samples extends <code>ProbabilisticMetric</code> and writes <code>compute_sample_metric(samples, observed)</code> instead.'))}
                                                    </P>
                                                    <Code file="chap_core/assessment/metrics/my_absolute_error.py">{METRIC_FILE}</Code>
                                                    <P>
                                                        {rich(i18n.t('chap-core scores one forecast at a time, for one location, one period and one distance ahead. <code>aggregation_op</code> combines those scores into one number. <code>MEAN</code> takes the average, and <code>ROOT_MEAN_SQUARE</code> makes big misses count extra, as RMSE does.'))}
                                                    </P>
                                                </>
                                            ),
                                        },
                                        {
                                            title: i18n.t('Set the fields users see'),
                                            body: (
                                                <>
                                                    <P>{i18n.t('These fields of MetricSpec change what the Modeling App shows.')}</P>
                                                    <Table
                                                        head={[i18n.t('Field'), i18n.t('What it changes')]}
                                                        rows={[
                                                            [path('metric_name'), i18n.t('The name in tables and lists.')],
                                                            [
                                                                path('description'),
                                                                rich(i18n.t('The text of the info icon. Mark it with <code>N_()</code> so it gets translated. Without it the icon says "No description provided".')),
                                                            ],
                                                            [
                                                                path('optimization_direction'),
                                                                rich(i18n.t('<code>MINIMIZE</code> shows "Lower is better", <code>MAXIMIZE</code> shows "Higher is better". Leave it out when neither is better.')),
                                                            ],
                                                            [
                                                                path('target, target_behavior'),
                                                                rich(i18n.t('For a metric where neither direction is better. <code>CLOSEST</code> means closer to the target is better, such as Ratio Above Truth at 0.5. <code>AT_LEAST</code> means higher is better up to the target, such as coverage.')),
                                                            ],
                                                            [
                                                                path('proper_scoring_rule'),
                                                                rich(i18n.t('True only when the best score comes from an honest forecast. Only such a metric, with a direction, can be the metric that <tuning>tuning</tuning> optimizes.'), {
                                                                    tuning: children => <ArticleLink to="configurations-and-tuning" section="configurations-and-tuning/tuning">{children}</ArticleLink>,
                                                                }),
                                                            ],
                                                            [
                                                                path('comparison_op'),
                                                                rich(i18n.t('How the number next to each score compares the model with a baseline model. <code>skill_ratio</code> gives a percentage better or worse. <code>difference</code> gives the difference in the metric\'s own units. <code>target_distance</code> gives how much closer to the target the model is. Positive always means better.')),
                                                            ],
                                                            [path('unit'), i18n.t('A suffix after the score, such as %.')],
                                                        ]}
                                                    />
                                                </>
                                            ),
                                        },
                                        {
                                            title: i18n.t('Register it'),
                                            body: (
                                                <>
                                                    <P>
                                                        {rich(i18n.t('Import the new file in <code>_discover_metrics()</code>, so chap-core finds the metric when it starts.'))}
                                                    </P>
                                                    <Code file="chap_core/assessment/metrics/__init__.py">{METRIC_DISCOVER}</Code>
                                                    <P>
                                                        {rich(i18n.t('Add a test next to the others in <code>tests/evaluation/test_metrics.py</code>.'))}
                                                    </P>
                                                </>
                                            ),
                                        },
                                        checkStep(),
                                        seeItStep(),
                                        {
                                            title: i18n.t('Explain it in Learn (optional)'),
                                            body: (
                                                <P>
                                                    {rich(i18n.t('To make the info icon open an article, write the article in the Modeling App under <code>components/Learn</code>, as for the other metrics. Give its definition the article\'s id, and add a case for the metric id to <code>getMetricArticleId</code> in <code>registry.ts</code>.'))}
                                                </P>
                                            ),
                                        },
                                    ]}
                                />
                            ),
                        },
                        {
                            id: 'evaluation-plot',
                            label: i18n.t('An evaluation plot'),
                            body: (
                                <Steps
                                    steps={[
                                        {
                                            title: i18n.t('Write the plot'),
                                            body: (
                                                <>
                                                    <P>
                                                        {rich(i18n.t('Add a file in <code>chap_core/assessment/backtest_plots</code>. The plot gets the reported data and the forecasts as tables, and returns an Altair chart. To also get the reported data from before the first forecast, add <code>needs_historical=True</code> to the decorator.'))}
                                                    </P>
                                                    <Code file="chap_core/assessment/backtest_plots/error_by_location_plot.py">{PLOT_FILE}</Code>
                                                    <P>
                                                        {rich(i18n.t('The Modeling App shows <code>name</code> in its list of plots. Mark the name and the description with <code>N_()</code> so they get translated.'))}
                                                    </P>
                                                </>
                                            ),
                                        },
                                        {
                                            title: i18n.t('Register it'),
                                            body: (
                                                <>
                                                    <P>
                                                        {rich(i18n.t('Import the new file in <code>_discover_plots()</code>, so chap-core finds the plot when it starts.'))}
                                                    </P>
                                                    <Code file="chap_core/assessment/backtest_plots/__init__.py">{PLOT_DISCOVER}</Code>
                                                    <P>
                                                        {rich(i18n.t('Then update the list of plot ids the command line offers. A test fails if you forget.'))}
                                                    </P>
                                                    <Code>{'make regen-plot-help'}</Code>
                                                    <P>
                                                        {rich(i18n.t('Add a test in <code>tests/evaluation/test_backtest_plot.py</code>.'))}
                                                    </P>
                                                </>
                                            ),
                                        },
                                        checkStep(),
                                        seeItStep(),
                                    ]}
                                />
                            ),
                        },
                        {
                            id: 'threshold-strategy',
                            label: i18n.t('A threshold strategy'),
                            body: (
                                <Steps
                                    steps={[
                                        {
                                            title: i18n.t('Describe its parameters'),
                                            body: (
                                                <>
                                                    <P>
                                                        {rich(i18n.t('Add a parameters model next to the others, and add it to the <code>ThresholdParams</code> union. The <code>type</code> field picks the strategy in a request. Give it no default value, or generated clients cannot tell the strategies apart. <code>lines</code> lists one value per threshold line.'))}
                                                    </P>
                                                    <Code file="chap_core/assessment/thresholds/params.py">{THRESHOLD_PARAMS}</Code>
                                                </>
                                            ),
                                        },
                                        {
                                            title: i18n.t('Write the strategy'),
                                            body: (
                                                <>
                                                    <P>
                                                        {rich(i18n.t('Add a file in <code>chap_core/assessment/thresholds</code>. The strategy gets the past cases as a table and returns one threshold for each period, location and line. The id in the decorator must match the <code>type</code> of the parameters.'))}
                                                    </P>
                                                    <Code file="chap_core/assessment/thresholds/seasonal_max.py">{THRESHOLD_FILE}</Code>
                                                </>
                                            ),
                                        },
                                        {
                                            title: i18n.t('Register it'),
                                            body: (
                                                <>
                                                    <P>
                                                        {rich(i18n.t('Import the new file in <code>_discover_strategies()</code>, so chap-core finds the strategy when it starts.'))}
                                                    </P>
                                                    <Code file="chap_core/assessment/thresholds/__init__.py">{THRESHOLD_DISCOVER}</Code>
                                                    <P>
                                                        {rich(i18n.t('A test fails if a strategy is registered but missing from the <code>ThresholdParams</code> union.'))}
                                                    </P>
                                                </>
                                            ),
                                        },
                                        checkStep(),
                                        {
                                            title: i18n.t('Offer it in the Modeling App'),
                                            body: (
                                                <>
                                                    <P>
                                                        {rich(i18n.t('The Modeling App hides strategies it has no form for. Regenerate the API client in <code>packages/ui</code> from your chap-core. Then add the strategy to <code>utils/thresholdStrategyParams.ts</code>, with its type, its checks and its default parameters. Add its fields to the forms that let users pick a strategy.'))}
                                                    </P>
                                                    <P>
                                                        {rich(
                                                            i18n.t('Describe it under <strategies>Threshold strategies</strategies> in Learn too.'),
                                                            { strategies: children => <ArticleLink to="thresholds" section="thresholds/strategies">{children}</ArticleLink> },
                                                        )}
                                                    </P>
                                                </>
                                            ),
                                        },
                                        seeItStep(),
                                    ]}
                                />
                            ),
                        },
                    ]}
                />
            </>
        ),
    },
    'extend-chap-core/where-things-are': {
        title: () => i18n.t('Where things are in the chap-core code'),
        Body: () => (
            <>
                <Table
                    head={[i18n.t('Part'), i18n.t('Where')]}
                    rows={[
                        [i18n.t('The endpoints the Modeling App calls'), path('chap_core/rest_api/v1/routers')],
                        [i18n.t('Background jobs, such as running an evaluation or a prediction'), path('chap_core/rest_api/db_worker_functions.py')],
                        [i18n.t('Splitting the data into training and forecast periods'), path('chap_core/assessment/dataset_splitting.py')],
                        [i18n.t('Metrics'), path('chap_core/assessment/metrics')],
                        [i18n.t('Evaluation plots'), path('chap_core/assessment/backtest_plots')],
                        [i18n.t('Threshold strategies'), path('chap_core/assessment/thresholds')],
                        [i18n.t('Built-in models, such as the baseline models'), path('chap_core/models/builtin')],
                        [i18n.t('Runners, which run a model\'s commands with Docker, conda, renv or uv'), path('chap_core/runners')],
                    ]}
                />
                <P>
                    {i18n.t('Some names in the code are older than the words the Modeling App and Learn use. Use the words in text for people, and the code name only when you mean the code.')}
                </P>
                <Table
                    head={[i18n.t('In the code'), i18n.t('In the Modeling App and Learn')]}
                    rows={[
                        [
                            path('ModelTemplate'),
                            rich(i18n.t('<term>Modeling package</term>. Some screens still say model template.'), {
                                term: children => <Term id="modeling-package">{children}</Term>,
                            }),
                        ],
                        [
                            path('ConfiguredModel'),
                            rich(i18n.t('<term>Configured model</term>'), {
                                term: children => <Term id="configured-model">{children}</Term>,
                            }),
                        ],
                        [
                            path('Backtest, Evaluation'),
                            rich(i18n.t('Evaluation. A <term>backtest</term> is how Chap evaluates a model. The code uses both names for the same result.'), {
                                term: children => <Term id="backtest">{children}</Term>,
                            }),
                        ],
                        [
                            path('BacktestSpecification'),
                            rich(i18n.t('<term>Benchmark</term>, one dataset, target column and set of backtest parameters'), {
                                term: children => <Term id="benchmark">{children}</Term>,
                            }),
                        ],
                        [
                            path('split_periods'),
                            rich(i18n.t('The first period each <term>split</term> forecasts'), {
                                term: children => <Term id="split">{children}</Term>,
                            }),
                        ],
                    ]}
                />
                <Callout>
                    <P>
                        {rich(i18n.t('Outbreak metrics, such as sensitivity, are a separate list in <code>chap_core/assessment/outbreak_metrics</code>. They score forecasts against a signal policy, which the code calls an alert policy.'))}
                    </P>
                </Callout>
            </>
        ),
    },
} satisfies Record<`extend-chap-core/${string}`, Explanation>;
