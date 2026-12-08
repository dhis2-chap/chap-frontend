import i18n from '@dhis2/d2-i18n';
import {
    ArticleLink,
    ByLanguage,
    Callout,
    Code,
    List,
    P,
    Steps,
    Table,
    Terms,
    rich,
} from '../../blocks';
import { MLprojectBuilder } from '../../interactive/MLprojectBuilder/MLprojectBuilder';
import type { Definition, Explanation } from '../types';

export const definitions = {
    'mlproject-file': {
        term: () => i18n.t('MLproject file'),
        definition: () => i18n.t('A short file in a model\'s folder that tells Chap which commands train the model and make a forecast, and which covariates it needs.'),
        article: 'bring-your-model',
    },
} satisfies Record<string, Definition>;

const LIB_R = `prepare <- function(df) {
  # Chap's column names, mapped to the names the model code uses
  df$rain <- df$rainfall
  df$temp <- df$mean_temperature
  df
}`;

const TRAIN_R = `source("lib.R")
args <- commandArgs(trailingOnly = TRUE)
train_data <- args[1]
model_file <- args[2]

df <- prepare(read.csv(train_data))
df$disease_cases[is.na(df$disease_cases)] <- 0
fit <- glm(disease_cases ~ rain + temp, family = poisson, data = df)
saveRDS(fit, model_file)`;

const PREDICT_R = `source("lib.R")
args <- commandArgs(trailingOnly = TRUE)
model_file <- args[1]
historic_data <- args[2]
future_data <- args[3]
out_file <- args[4]

fit <- readRDS(model_file)
future <- prepare(read.csv(future_data))
out <- future[, c("time_period", "location")]
out$sample_0 <- predict(fit, newdata = future, type = "response")
write.csv(out, out_file, row.names = FALSE)`;

const TRAIN_PY = `import sys

import joblib
import pandas as pd
from sklearn.linear_model import LinearRegression

train_data, model_file = sys.argv[1], sys.argv[2]

df = pd.read_csv(train_data)
features = df[["rainfall", "mean_temperature"]].fillna(0)
target = df["disease_cases"].fillna(0)
model = LinearRegression().fit(features, target)
joblib.dump(model, model_file)`;

const PREDICT_PY = `import sys

import joblib
import pandas as pd

model_file, historic_data, future_data, out_file = sys.argv[1:5]

model = joblib.load(model_file)
future = pd.read_csv(future_data)
features = future[["rainfall", "mean_temperature"]].fillna(0)
out = future[["time_period", "location"]].copy()
out["sample_0"] = model.predict(features)
out.to_csv(out_file, index=False)`;

const RUN_SCRIPTS_PY = `mkdir -p output
python train.py input/trainData.csv output/model.bin
python predict.py output/model.bin input/trainData.csv input/futureClimateData.csv output/predictions.csv`;

const RUN_SCRIPTS = `mkdir -p output
Rscript train.R input/trainData.csv output/model.bin
Rscript predict.R output/model.bin input/trainData.csv input/futureClimateData.csv output/predictions.csv`;

// A made-up config file, as Chap passes it for {model_config}. Chap Core and chapkit nest the chosen values under
// user_option_values (chapkit ml/runner.py dump_config_yaml, format chap_core).
const MODEL_CONFIG = `user_option_values:
  n_lags: 3`;

// A made-up search space with the three kinds of range Chap Core accepts (chap_core/hpo/search_space.py).
const HPO_SEARCH_SPACE = `hpo_search_space:
  n_lags:
    type: int
    low: 1
    high: 6
  precision:
    type: float
    low: 0.001
    high: 1.0
    log: true
  context_length:
    values: [6, 12, 24]`;

const READ_CONFIG_R = `library(yaml)
args <- commandArgs(trailingOnly = TRUE)
config <- read_yaml(args[3])  # in predict.R, args[5]
n_lags <- config$user_option_values$n_lags
if (is.null(n_lags)) n_lags <- 3`;

const READ_CONFIG_PY = `import sys

import yaml

with open(sys.argv[3]) as f:  # in predict.py, sys.argv[5]
    config = yaml.safe_load(f) or {}
n_lags = (config.get("user_option_values") or {}).get("n_lags", 3)`;

const CHAP_EVAL = 'chap eval --model-name . --dataset-csv https://raw.githubusercontent.com/dhis2-chap/chap-core/master/example_data/laos_subset.csv --output-file eval.nc --plot --run-config.as-chapkit --run-config.ignore-environment';

export const explanations = {
    'bring-your-model/what-chap-needs': {
        title: () => i18n.t('What Chap needs from your model'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Chap never calls your model as a whole. It runs two commands, one after the other, and hands each of them file paths. Chap writes the files and runs the commands.')}
                </P>
                <Table
                    head={[i18n.t('Command'), i18n.t('Files Chap passes to it'), i18n.t('What it must write')]}
                    rows={[
                        [
                            'train',
                            rich(i18n.t('<code>train_data</code>, a CSV file with historic data, and <code>model</code>, a path where the script may save the fitted model.')),
                            i18n.t('Nothing is required. Most models fit here and save the fitted model.'),
                        ],
                        [
                            'predict',
                            rich(i18n.t('<code>model</code> from train, <code>historic_data</code>, <code>future_data</code> with the covariates for the periods to forecast, and <code>out_file</code>.')),
                            rich(i18n.t('A CSV file at <code>out_file</code> with a forecast for every row in the future data.')),
                        ],
                    ]}
                />
                <P>
                    {rich(i18n.t('<b>The data in</b> has one row per location and period, with the columns <code>time_period</code>, <code>location</code>, <code>disease_cases</code> and the covariates the model asks for, such as <code>rainfall</code>. Periods look like 2023-01 for monthly and 2023-W05 for weekly data. The future data has the same columns without <code>disease_cases</code>.'))}
                </P>
                <P>
                    {rich(i18n.t('<b>The forecast out</b> has <code>time_period</code>, <code>location</code> and <code>sample_0</code>, one row per row in the future data. A model that draws several samples adds <code>sample_1</code>, <code>sample_2</code> and so on, which Chap uses for the bands and the metrics.'))}
                </P>
                <List
                    items={[
                        rich(i18n.t('<b>One call covers all locations and all future periods.</b> Code written for one district or for next month only needs a loop or a multi-step forecast.')),
                        rich(i18n.t('<b>The horizon is whatever is in the future data.</b> Count the rows per location instead of hard-coding the number of periods ahead.')),
                        rich(i18n.t('<b>No data of your own.</b> The scripts cannot download data or read files from your computer. A lookup table the model needs goes in the model\'s folder.')),
                        rich(i18n.t('<b>Cases can be missing</b> in some rows of the historic data. Decide what the model does with them.')),
                        rich(i18n.t('<b>Training is repeated.</b> A backtest runs train and predict many times, so train must run without manual steps and in reasonable time.')),
                        rich(i18n.t('<b>Nothing else is read.</b> Plots, printouts and reports are ignored. Only the forecast file counts.')),
                    ]}
                />
                <Callout>
                    <P>
                        {i18n.t('For many R models, such as INLA models, fitting and forecasting are one step. Then the train script can do nothing at all, and the predict script, which gets the historic data too, does all the work. The model is then fitted at every predict call, which is usually fine.')}
                    </P>
                </Callout>
                <P>
                    {i18n.t('Strictly, Chap only needs the model to answer a small web API. The two scripts and an MLproject file are the easiest way there, because chapkit, which comes with Chap, reads them and provides the API for you.')}
                </P>
            </>
        ),
    },
    'bring-your-model/steps': {
        title: () => i18n.t('Make your model work with Chap, step by step'),
        Body: () => (
            <Steps
                steps={[
                    {
                        title: i18n.t('Install Chap on your machine'),
                        body: (
                            <>
                                <Callout>
                                    <P>
                                        {i18n.t('On Windows, Chap runs inside WSL2, a Linux environment that is part of Windows. Install WSL2, open its terminal and run every command in this guide there. Keep the model folder inside WSL2 too, not on the Windows drive, since that is much faster.')}
                                    </P>
                                </Callout>
                                <P>
                                    {rich(i18n.t('Chap is installed with uv, a tool for Python programs, even if your model is in R. Install uv, then Chap, and check that the <code>chap</code> command works. R models also need R.'))}
                                </P>
                                <Code>{'uv tool install chap-core --python 3.13\nchap --help'}</Code>
                                <ByLanguage
                                    r={(
                                        <P>
                                            {rich(i18n.t('Install R too, and check that <code>Rscript --version</code> works. The GitHub repository <code>chap-models/mlproject_template_r</code> holds the smallest R model that meets the requirements. Use it as a reference for what the finished files look like.'))}
                                        </P>
                                    )}
                                    python={(
                                        <P>
                                            {rich(i18n.t('Nothing more is needed, since uv can install Python for your model. The GitHub repository <code>chap-models/mlproject_template_python</code> holds the smallest Python model that meets the requirements. Use it as a reference for what the finished files look like.'))}
                                        </P>
                                    )}
                                />
                                <P>{i18n.t('You do not need Docker or a running Chap server to develop and evaluate a model.')}</P>
                            </>
                        ),
                    },
                    {
                        title: i18n.t('Split your code into a train and a predict script'),
                        body: (
                            <>
                                <P>{i18n.t('Find the line where fitting ends and forecasting starts.')}</P>
                                <List
                                    items={[
                                        i18n.t('Your code fits a model and then forecasts with it. Train fits and saves the model, and predict loads it and forecasts.'),
                                        i18n.t('Fitting and forecasting are one step. Train does nothing, and predict does all the work.'),
                                        i18n.t('You fit one model per location. Keep the loop, and save the models keyed by location.'),
                                        i18n.t('Your code is a notebook. Move the code cells into a plain script first, without the plots.'),
                                        i18n.t('Your code downloads and cleans data. Drop the download. Keep the cleaning the model depends on.'),
                                    ]}
                                />
                                <P>
                                    {rich(i18n.t('Put the data preparation both scripts need into one function in a shared file, such as <code>lib.R</code> or <code>lib.py</code>, so the two scripts cannot drift apart. Then replace hard-coded file paths with the paths the script gets, column names with Chap\'s, a fixed horizon with the rows in the future data, and plots with nothing.'))}
                                </P>
                                <ByLanguage
                                    r={(
                                        <>
                                            <P>{i18n.t('A Poisson regression from rainfall and temperature ends up as three files.')}</P>
                                            <Code file="lib.R">{LIB_R}</Code>
                                            <Code file="train.R">{TRAIN_R}</Code>
                                            <Code file="predict.R">{PREDICT_R}</Code>
                                        </>
                                    )}
                                    python={(
                                        <>
                                            <P>{i18n.t('A linear regression from rainfall and temperature, as in the Python template, ends up as two files.')}</P>
                                            <Code file="train.py">{TRAIN_PY}</Code>
                                            <Code file="predict.py">{PREDICT_PY}</Code>
                                        </>
                                    )}
                                />
                                <P>{i18n.t('This model does not use the historic data in predict, but it still receives it. A model with lagged cases reads it there to get the last observed values for each location.')}</P>
                            </>
                        ),
                    },
                    {
                        title: i18n.t('Run the scripts on example data'),
                        body: (
                            <>
                                <P>
                                    {rich(i18n.t('Copy the template\'s <code>input</code> folder, with <code>trainData.csv</code> and <code>futureClimateData.csv</code>, into your model\'s folder and run the scripts.'))}
                                </P>
                                <ByLanguage
                                    r={(
                                        <>
                                            <Code>{RUN_SCRIPTS}</Code>
                                            <P>
                                                {rich(i18n.t('If R says that a package is missing, install it with <code>install.packages</code> and run again.'))}
                                            </P>
                                        </>
                                    )}
                                    python={(
                                        <>
                                            <Code>{RUN_SCRIPTS_PY}</Code>
                                            <P>{i18n.t('Install the packages the model needs in a virtual environment, and keep it active for this step and the next.')}</P>
                                        </>
                                    )}
                                />
                            </>
                        ),
                    },
                    {
                        title: i18n.t('Check the forecast'),
                        body: (
                            <List
                                items={[
                                    rich(i18n.t('It has the columns <code>time_period</code>, <code>location</code> and <code>sample_0</code>, with no missing values in <code>sample_0</code>.')),
                                    i18n.t('It has exactly one row for every row in the future data, every location and every period.'),
                                    i18n.t('Delete a few periods from the end of the future data and predict again. The output shrinks with it, or the horizon is hard-coded somewhere.'),
                                    i18n.t('Blank out a few case values in the training data and run both scripts again. They still run.'),
                                    i18n.t('Run train twice in a row. It does not wait for input and needs nothing outside the folder.'),
                                ]}
                            />
                        ),
                    },
                    {
                        title: i18n.t('Write the MLproject file'),
                        body: (
                            <>
                                <P>
                                    {rich(i18n.t('Create a file named <code>MLproject</code>, without a file extension, in your model\'s folder.'))}
                                </P>
                                <P>{i18n.t('Fill in your model, and copy the file below.')}</P>
                                <MLprojectBuilder />
                                <List
                                    items={[
                                        rich(i18n.t('<code>name</code> is a short name for the model, without spaces.')),
                                        rich(i18n.t('<code>version</code> is the version Chap Core stores the model under. Raise it, for example to 1.1.0, every time you publish changed code. Chap Core refuses new code under a version it already has.')),
                                        rich(i18n.t('<code>required_covariates</code> lists the dataset columns the model reads besides period, location and cases. Chap checks that a dataset has them before it runs the model.')),
                                        rich(i18n.t('<code>command</code> is what Chap runs. Keep the placeholder names, since Chap fills them in, and put them in the order your scripts expect.')),
                                    ]}
                                />
                            </>
                        ),
                    },
                    {
                        title: i18n.t('Describe the model and its settings'),
                        body: (
                            <P>
                                {rich(
                                    i18n.t('The other lines of the MLproject file describe the model in the Modeling App, and can give users a setting to change. <describe>Describe your model and let users configure it</describe> explains each line, and how a script reads the chosen settings.'),
                                    { describe: children => <ArticleLink to="bring-your-model" section="bring-your-model/options-and-description">{children}</ArticleLink> },
                                )}
                            </P>
                        ),
                    },
                    {
                        title: i18n.t('Evaluate the model with Chap'),
                        body: (
                            <>
                                <P>{i18n.t('From your model\'s folder, run a backtest on example data from Laos.')}</P>
                                <Code>{CHAP_EVAL}</Code>
                                <P>
                                    {rich(i18n.t('<code>--run-config.as-chapkit</code> runs the model the way a Chap server will. <code>--run-config.ignore-environment</code> uses the R or Python packages you already have. <code>--plot</code> writes <code>eval.html</code>, the forecasts against the real case counts. Open it in a browser.'))}
                                </P>
                                <P>
                                    {i18n.t('chap eval forecasts 3 periods ahead from 7 splits, one period apart, whatever the period type. For weekly data the Modeling App uses 12 periods with 4 periods between splits, unless your team changed the defaults under Modeling defaults. To run the same backtest as the app on weekly data, add these options.')}
                                </P>
                                <Code>{'--backtest-params.n-periods 12 --backtest-params.stride 4'}</Code>
                                <P>
                                    {rich(i18n.t('Add <code>--strict</code> to stop before the run when the dataset does not meet the model\'s requirements. Without it, chap eval only warns.'))}
                                </P>
                            </>
                        ),
                    },
                    {
                        title: i18n.t('Record the model\'s packages'),
                        body: (
                            <>
                                <P>{i18n.t('To run anywhere else, the model has to say which packages it needs.')}</P>
                                <ByLanguage
                                    r={(
                                        <>
                                            <P>
                                                {rich(i18n.t('Record the packages with renv, and add <code>{{line}}</code> to the MLproject file.', { line: 'renv_env: renv.lock', interpolation: { escapeValue: false } }))}
                                            </P>
                                            <Code>{'Rscript -e "renv::init()"\nRscript -e "renv::snapshot()"'}</Code>
                                        </>
                                    )}
                                    python={(
                                        <>
                                            <P>
                                                {rich(i18n.t('List the packages in a <code>pyproject.toml</code> with uv, and add <code>{{line}}</code> to the MLproject file.', { line: 'uv_env: pyproject.toml', interpolation: { escapeValue: false } }))}
                                            </P>
                                            <Code>{'uv init\nuv add pandas scikit-learn joblib'}</Code>
                                        </>
                                    )}
                                />
                                <P>
                                    {rich(
                                        i18n.t('Run the evaluation again without <code>--run-config.ignore-environment</code>. Chap now installs the packages itself. Next, <package>package and publish the model</package>.'),
                                        { package: children => <ArticleLink to="package-and-publish">{children}</ArticleLink> },
                                    )}
                                </P>
                            </>
                        ),
                    },
                ]}
            />
        ),
    },
    'bring-your-model/options-and-description': {
        title: () => i18n.t('Describe your model and let users configure it'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Besides the commands, the MLproject file says what the Modeling App shows about the model and which settings users can change. Chap Core reads all of it from the model when the model registers. Each line is optional.')}
                </P>
                <Terms
                    items={[
                        {
                            term: 'version',
                            definition: i18n.t('The version Chap Core stores the model under. "View info" on the Models page shows it. Raise it whenever you publish changed code.'),
                        },
                        {
                            term: 'meta_data',
                            definition: rich(i18n.t('What "View info" shows about the model. <code>display_name</code> is its name, <code>description</code> says in a sentence or two what it does, and <code>author</code>, <code>organization</code>, <code>contact_email</code> and <code>documentation_url</code> say who made it and where to read more. <code>author_note</code> shows as Author note, with the description used when it is left out, and <code>citation_info</code> shows as Citation.')),
                        },
                        {
                            term: 'author_assessed_status',
                            definition: rich(
                                i18n.t('Inside <code>meta_data</code>, your own rating of how ready the model is. gray, red, orange, yellow and green show in the app as Deprecated, Experimental, Limited, Testing and Production. <status>Maturity status</status> explains each one.'),
                                { status: children => <ArticleLink to="model-status-and-health" section="model-status-and-health/maturity-status">{children}</ArticleLink> },
                            ),
                        },
                        {
                            term: 'supported_period_type',
                            definition: i18n.t('month, week or any. "View info" shows it as the supported period.'),
                        },
                        {
                            term: 'allow_free_additional_continuous_covariates',
                            definition: i18n.t('true lets users add covariates of their own on New model, besides the required ones. The scripts then get extra columns whose names they cannot know in advance. "View info" shows it as Allow free additional.'),
                        },
                        {
                            term: 'requires_geo',
                            definition: rich(i18n.t('true says the model needs the boundary of each location. Add <code>{{placeholder}}</code> to the commands, and Chap passes the path of a GeoJSON file with the boundaries. "View info" shows it as Requires geo.', {
                                placeholder: '{polygons}',
                                interpolation: { escapeValue: false },
                            })),
                        },
                        {
                            term: 'max_prediction_periods',
                            definition: rich(i18n.t('How many periods ahead the model can forecast at most. <code>min_prediction_periods</code> is the least. "View info" shows both as prediction length. Older files write <code>max_prediction_length</code>, which still works.')),
                        },
                        {
                            term: 'user_options',
                            definition: i18n.t('The settings users can change, each with a type and a default. New model shows a field for each, and "View info" lists them.'),
                        },
                        {
                            term: 'hpo_search_space',
                            definition: i18n.t('The settings Chap may tune, each with the range to try. With it, "Tune automatically" on New evaluation works for the model.'),
                        },
                    ]}
                />
                <P>{i18n.t('Only options listed under hpo_search_space are tuned, and each range must fit the option\'s type.')}</P>
                <P>
                    {rich(i18n.t('A whole-number setting takes <code>low</code>, <code>high</code> and <code>type</code> int. A decimal one takes <code>type</code> float, and <code>log</code> true when the range spans several powers of ten. A setting with a few fixed choices lists them under <code>values</code>. Each name must also be under user_options.'))}
                </P>
                <Code file="MLproject">{HPO_SEARCH_SPACE}</Code>
                <P>
                    {rich(i18n.t('<b>Reading the settings.</b> Add <code>{{placeholder}}</code> to both commands, as the builder does when users can change a setting. Chap then passes the path of a small file. The chosen values are under user_option_values, as in this part of it.', {
                        placeholder: '{model_config}',
                        interpolation: { escapeValue: false },
                    }))}
                </P>
                <Code file="config.yml">{MODEL_CONFIG}</Code>
                <P>{i18n.t('In train the file is the third argument, in predict the fifth. Keep a default in the script for a setting the file leaves out.')}</P>
                <ByLanguage
                    r={(
                        <>
                            <Code>{READ_CONFIG_R}</Code>
                            <P>{i18n.t('Record the yaml package with the other packages.')}</P>
                        </>
                    )}
                    python={(
                        <>
                            <Code>{READ_CONFIG_PY}</Code>
                            <P>{i18n.t('Record the pyyaml package with the other packages.')}</P>
                        </>
                    )}
                />
            </>
        ),
    },
    'bring-your-model/troubleshooting': {
        title: () => i18n.t('If the evaluation fails'),
        Body: () => (
            <>
                <Terms
                    items={[
                        { term: i18n.t('A package is missing'), definition: i18n.t('Install it and run the evaluation again.') },
                        { term: i18n.t('A required covariate is missing'), definition: i18n.t('The dataset lacks a column the MLproject file lists. Use a dataset that has it, or remove it from the list if the model does not need it.') },
                        { term: i18n.t('docker_env is not supported as a chapkit service'), definition: rich(i18n.t('Remove the <code>docker_env</code>, <code>conda_env</code> or <code>python_env</code> line from the MLproject file, or keep <code>--run-config.ignore-environment</code>.')) },
                        { term: i18n.t('The forecast is rejected or has gaps'), definition: i18n.t('Go back to checking the forecast. Usually a location or period is missing from the output, or sample_0 has missing values.') },
                        { term: i18n.t('Something else'), definition: rich(i18n.t('Add <code>--run-config.debug</code> to see what your scripts print.')) },
                    ]}
                />
                <Callout>
                    <P>
                        {i18n.t('An AI coding agent can do much of this reshaping. Give it these requirements and the template for your language, then read what it changed and run the evaluation yourself. Agents tend to change the model silently when the code does not fit the two scripts.')}
                    </P>
                </Callout>
            </>
        ),
    },
} satisfies Record<`bring-your-model/${string}`, Explanation>;
