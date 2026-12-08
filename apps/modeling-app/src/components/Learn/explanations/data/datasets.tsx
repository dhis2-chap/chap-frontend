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
    P,
    SubSection,
    Table,
    Terms,
    rich,
} from '../../blocks';
import { HistoryCalculator } from '../../interactive/HistoryCalculator/HistoryCalculator';
import type { Definition, Explanation } from '../types';

export const definitions = {
    'dataset': {
        term: () => i18n.t('Dataset'),
        definition: () => i18n.t('DHIS2 data for chosen organisation units and periods, imported once into Chap and reused across evaluations.'),
        article: 'datasets',
    },
    'target-column': {
        term: () => i18n.t('Target column'),
        definition: () => i18n.t('The dataset column that models predict and are scored against, usually disease cases.'),
        article: 'datasets',
    },
    'masked-range': {
        term: () => i18n.t('Masked range'),
        definition: () => i18n.t('Periods whose disease cases are left empty in a dataset, so models do not learn from abnormal data.'),
        article: 'datasets',
    },
} satisfies Record<string, Definition>;

export const explanations = {
    'datasets/what-it-holds': {
        title: () => i18n.t('What a dataset holds'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('When you create a dataset, the Modeling App reads the data from DHIS2 and sends it to Chap Core. Later changes in DHIS2 do not change the dataset. That is the point. Two <evaluations>evaluations</evaluations> on the same dataset can be compared, because nothing moved underneath them.'),
                        { evaluations: children => <ArticleLink to="backtests">{children}</ArticleLink> },
                    )}
                </P>
                <Terms
                    items={[
                        {
                            term: i18n.t('Data columns'),
                            definition: i18n.t('Each column is one DHIS2 data element, indicator or program indicator, saved under a column name you choose.'),
                        },
                        {
                            term: i18n.t('Target column'),
                            definition: i18n.t('The column models predict and are scored against, usually disease cases (disease_cases).'),
                        },
                        {
                            term: i18n.t('Covariates'),
                            definition: rich(
                                i18n.t('The other columns, such as rainfall or temperature. See <covariates>Covariates</covariates>.'),
                                { covariates: children => <ArticleLink to="covariates">{children}</ArticleLink> },
                            ),
                        },
                        {
                            term: i18n.t('Period type and range'),
                            definition: i18n.t('Weekly or monthly, from a start period to an end period. The end period must be over, not the current one.'),
                        },
                        {
                            term: i18n.t('Organisation units'),
                            definition: i18n.t('The places, called locations in Chap. They must all be on the same level, such as all districts.'),
                        },
                    ]}
                />
            </>
        ),
    },
    'datasets/column-names': {
        title: () => i18n.t('Name columns so models find them'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('A model does not know which DHIS2 data item holds rainfall. It looks for a column with the exact name it expects, such as <b>rainfall</b> or <b>mean_temperature</b>. A column called Rainfall or rain_mm is invisible to it.'),
                    )}
                </P>
                <P>
                    {i18n.t('The form helps you. Names under Suggested are the standard names in Chap Core and the names your models read. Under each column name, a line such as "Read by 3 models" tells you how many models use it. A name no model reads gets a warning.')}
                </P>
                <Example>
                    <Table
                        head={[i18n.t('Column name'), i18n.t('DHIS2 data item'), i18n.t('Read by')]}
                        rows={[
                            ['disease_cases', i18n.t('Malaria confirmed cases'), i18n.t('All models (target)')],
                            ['rainfall', i18n.t('Total rainfall (mm)'), i18n.t('4 models')],
                            ['mean_temperature', i18n.t('Average air temperature'), i18n.t('3 models')],
                            ['Rainfall', i18n.t('Total rainfall (mm)'), i18n.t('No model')],
                        ]}
                    />
                    <P>{i18n.t('The last row holds the same data as the second, but no model reads it, because the name starts with a capital letter. Made-up example.')}</P>
                </Example>
                <P>
                    {rich(
                        i18n.t('<b>Model support</b> shows how many of your models can use the dataset as it stands. A model needs a column for every covariate it requires and must accept the period type. Under "Add columns to support more models" the form lists the columns that would let more models run.'),
                    )}
                </P>
            </>
        ),
    },
    'datasets/periods-and-locations': {
        title: () => i18n.t('Periods and locations of a dataset'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Choose weekly or monthly data. Some models accept only one of them. Model support lists those under Not supported, with the period type they need. Use the period type your decisions are made in, if the data is reported that way.')}
                </P>
                <P>
                    {i18n.t('All organisation units must be on the same level. Chap also needs the shape of each one, its boundary on a map. Chap leaves out locations that have no shape or are missing data, and tells you after the import with "Some locations were left out". Click View details to see which ones and why.')}
                </P>
            </>
        ),
    },
    'datasets/history': {
        title: () => i18n.t('How much history an evaluation needs'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('An evaluation runs a <backtest>backtest</backtest>. It picks several earlier dates, called splits, and at each one acts as if that date were today. It forecasts ahead from there and compares the forecast with what was reported. All those splits must fit in the dataset, with at least one period before the first split to train on.'),
                        { backtest: children => <ArticleLink to="backtests">{children}</ArticleLink> },
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('Three of the <params>backtest parameters</params> decide how much data that takes.'),
                        { params: children => <ArticleLink to="backtest-parameters">{children}</ArticleLink> },
                    )}
                </P>
                <Terms
                    items={[
                        {
                            term: i18n.t('Forecast periods'),
                            definition: i18n.t('How many periods ahead each split forecasts.'),
                        },
                        {
                            term: i18n.t('Number of splits'),
                            definition: i18n.t('How many earlier dates the backtest forecasts from.'),
                        },
                        {
                            term: i18n.t('Step between splits'),
                            definition: i18n.t('How many periods apart those dates are.'),
                        },
                    ]}
                />
                <Formula>
                    {i18n.t('Periods needed = Forecast periods + (Number of splits − 1) × Step between splits + 1')}
                </Formula>
                <Example>
                    <P>
                        {i18n.t('From Chap Core 2.4, the defaults for monthly data are 3 forecast periods, 7 splits and a step of 1. An evaluation then needs 3 + 6 × 1 + 1 = 10 months. The weekly defaults (12 forecast periods, 7 splits, a step of 4) need 12 + 6 × 4 + 1 = 37 weeks. Older Chap Core versions use 10 splits, so they need 13 months or 49 weeks.')}
                    </P>
                </Example>
                <Figure caption={i18n.t('Change the numbers and the length of the data. Each row is one split. By default the model is trained once, on the dark grey data before the first split. Later splits only read the newer data, in light grey, as input. Blue is the forecast that is scored.')}>
                    <HistoryCalculator />
                </Figure>
                <Callout kind="warning">
                    <P>
                        {i18n.t('The minimum only makes the splits fit. With exactly 10 months, the model is trained on a single month. Models that learn seasons need several of them, so import as many years as you have good data for. Also note where the scores come from. With the monthly defaults every scored forecast falls in the last 9 months, so part of the year is never tested.')}
                    </P>
                </Callout>
                <SubSection title={i18n.t('Where the app checks it')}>
                    <P>
                        {i18n.t('On New dataset, a range that is too short shows "Too short to evaluate". You can still create the dataset. On New evaluation, the app shows "Not enough history" and will not start the evaluation until the data is long enough or the backtest parameters are smaller.')}
                    </P>
                    <P>
                        {rich(
                            i18n.t('The defaults apply to everyone using this Chap server. They are set under <defaults>Settings, Modeling defaults</defaults>, separately for weekly and monthly data, so agree on changes with your team.'),
                            { defaults: children => <AppLink to="/settings/modeling-defaults">{children}</AppLink> },
                        )}
                    </P>
                </SubSection>
            </>
        ),
    },
    'datasets/masked-ranges': {
        title: () => i18n.t('Masked ranges'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Some periods do not show normal transmission, for example during an outbreak response or a gap in reporting. A masked range leaves the disease cases of those periods empty, so models do not learn from them. DHIS2 data is not changed.')}
                </P>
                <P>
                    {i18n.t('Masked ranges are only available when the target column is disease_cases. They need Chap Core 2.6 or newer, as does saving the target column with the dataset. On older versions you choose the target when you start each evaluation.')}
                </P>
            </>
        ),
    },
    'datasets/check-the-data': {
        title: () => i18n.t('Check the data'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Before you create a dataset, you can click Check data on New dataset. It fetches the data and shows Data completeness without saving anything.')}
                </P>
                <P>
                    {i18n.t('Open a dataset to review it. The top line gives the period range, the number of locations and the target. The Data completeness chart shows, period by period, the share of values that are present. Pick a period under Show values for period to see how many values are present, how many are zero and how many are missing.')}
                </P>
                <P>
                    {i18n.t('A zero is a reported zero. A missing value is no report at all. Many missing values, especially near the end, make forecasts and evaluation scores less trustworthy. Fix gaps in DHIS2 and import a new dataset, or mask a range you know is wrong.')}
                </P>
            </>
        ),
    },
    'datasets/in-the-app': {
        title: () => i18n.t('Datasets in the Modeling App'),
        framed: true,
        Body: () => (
            <InTheApp>
                <P>
                    {rich(
                        i18n.t('Datasets are listed on <datasets>Datasets</datasets>, with their period range, number of locations and covariates. Create one with <new>New dataset</new>. You choose a dataset first when you start an <evaluate>evaluation</evaluate>. Runs with the same dataset, target column and backtest parameters appear together on <benchmarks>Benchmarks</benchmarks>.'),
                        {
                            datasets: children => <AppLink to="/datasets">{children}</AppLink>,
                            new: children => <AppLink to="/datasets/new">{children}</AppLink>,
                            evaluate: children => <AppLink to="/evaluate/from-dataset">{children}</AppLink>,
                            benchmarks: children => <AppLink to="/evaluate/benchmarks">{children}</AppLink>,
                        },
                    )}
                </P>
            </InTheApp>
        ),
    },
    'datasets/check-history': {
        title: () => i18n.t('Check your understanding of how much history an evaluation needs'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('You have 9 months of monthly data and the default backtest parameters (3 forecast periods, 7 splits, a step of 1). What happens when you try to start an evaluation?')}
                options={[
                    {
                        label: i18n.t('Chap runs fewer splits so that they fit'),
                        explanation: i18n.t('Chap does not shrink the backtest on its own. The parameters you see are the ones used.'),
                    },
                    {
                        label: i18n.t('The app shows Not enough history and will not start it'),
                        correct: true,
                        explanation: i18n.t('These settings need 3 + 6 × 1 + 1 = 10 months. Import more months, or choose fewer splits or forecast periods.'),
                    },
                    {
                        label: i18n.t('It runs, and the scores are just a bit less reliable'),
                        explanation: i18n.t('The evaluation does not start. And even when the splits fit, a model with very little history to learn from gives scores that say little.'),
                    },
                ]}
            />
        ),
    },
    'datasets/check-column-names': {
        title: () => i18n.t('Check your understanding of dataset column names'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('You imported temperature under the column name "temperature". Model support says a model needs mean_temperature. What should you do?')}
                options={[
                    {
                        label: i18n.t('Nothing, the model will recognise the data'),
                        explanation: i18n.t('Models find data only by exact column name. They never see which DHIS2 data item is behind it.'),
                    },
                    {
                        label: i18n.t('Create the dataset again with the column named mean_temperature'),
                        correct: true,
                        explanation: i18n.t('The same DHIS2 data item under the name the model expects makes the dataset usable for that model.'),
                    },
                    {
                        label: i18n.t('Change the data element name in DHIS2'),
                        explanation: i18n.t('The DHIS2 name does not matter. Only the column name in the dataset does.'),
                    },
                ]}
            />
        ),
    },
    'datasets/key-points': {
        title: () => i18n.t('Datasets in short'),
        framed: true,
        Body: () => (
            <KeyPoints
                items={[
                    i18n.t('A dataset is DHIS2 data imported once, so models are compared on the same data.'),
                    i18n.t('Models find columns by exact name. Use the suggested names and watch Model support.'),
                    i18n.t('Import more history than the minimum. With the monthly defaults an evaluation needs 10 months, and the app warns with Too short to evaluate or Not enough history.'),
                    i18n.t('Check Data completeness before you trust the scores.'),
                ]}
            />
        ),
    },
} satisfies Record<`datasets/${string}`, Explanation>;
