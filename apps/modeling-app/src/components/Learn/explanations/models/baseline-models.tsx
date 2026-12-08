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
    Terms,
    rich,
} from '../../blocks';
import { BaselineExplorer } from '../../interactive/BaselineExplorer/BaselineExplorer';
import type { Definition, Explanation } from '../types';

export const definitions = {
    'baseline-model': {
        term: () => i18n.t('Baseline model'),
        definition: () => i18n.t('A simple rule that forecasts from past cases alone, with no covariates and no configuration. Other models should beat it.'),
        article: 'baseline-models',
    },
    'comparison-model': {
        term: () => i18n.t('Comparison model'),
        definition: () => i18n.t('Any model you measure yours against. A baseline is the simplest kind.'),
        article: 'baseline-models',
    },
} satisfies Record<string, Definition>;

export const explanations = {
    'baseline-models/why': {
        title: () => i18n.t('Why every score needs a baseline'),
        Body: () => (
            <P>
                {rich(
                    i18n.t('"Off by 40 cases on average" means little alone. It can be very good for a large district and poor for a small one. If a rule a person could follow with pen and paper does as well, the model is not worth its extra data and effort. A model that does not beat the baselines should not go into a prediction setup. Read <mae>MAE</mae>, <crps>CRPS</crps> and the other metrics next to the baseline on the same benchmark.'),
                    {
                        mae: children => <ArticleLink to="mae">{children}</ArticleLink>,
                        crps: children => <ArticleLink to="crps">{children}</ArticleLink>,
                    },
                )}
            </P>
        ),
    },
    'baseline-models/what-makes-a-baseline': {
        title: () => i18n.t('What makes a baseline'),
        Body: () => (
            <P>
                {i18n.t('A baseline uses only the past values of what is being forecast. It has no covariates and nothing to configure. It still gives a band, not just one number, so it is scored with the same metrics as any other model.')}
            </P>
        ),
    },
    'baseline-models/the-four-baselines': {
        title: () => i18n.t('The four baselines in Chap'),
        Body: () => (
            <>
                <Terms
                    items={[
                        {
                            term: i18n.t('Seasonal shift persistence'),
                            definition: i18n.t('Takes the last reported value and moves it the way cases usually moved at this time of year in the training data. The default baseline.'),
                        },
                        {
                            term: i18n.t('Persistence'),
                            definition: i18n.t('Repeats the last reported value. The band shows how much cases usually changed over that many periods in the training data.'),
                        },
                        {
                            term: i18n.t('Seasonal median'),
                            definition: i18n.t('For each month or week of the year, uses the values of that same month or week in the training data. The middle line is their median.'),
                        },
                        {
                            term: i18n.t('Global median'),
                            definition: i18n.t('The middle of all past values of the place. A flat line that ignores the season.'),
                        },
                    ]}
                />
                <Example>
                    <P>
                        {i18n.t('Made-up numbers. March had 100 cases. In earlier years, cases grew from March to June to about 1.5 times as many. So Seasonal shift persistence forecasts about 150 for June. Persistence forecasts 100. Seasonal median forecasts the middle of earlier Junes, whatever March was.')}
                    </P>
                </Example>
                <P>
                    {i18n.t('Each baseline forecasts a place from that place\'s own past values, and borrows from other places only where data is missing.')}
                </P>
                <Figure
                    caption={rich(
                        i18n.t('Made-up data. At the start, during an outbreak, Seasonal shift persistence follows the rise and Seasonal median misses by much more. Move to the end of December, year 4. December was twice as high as usual, so Seasonal shift persistence scales it up too far, while Seasonal median does well. The numbers are each baseline\'s <mae>MAE</mae> over the next six months. No baseline wins every time.'),
                        { mae: children => <ArticleLink to="mae">{children}</ArticleLink> },
                    )}
                >
                    <BaselineExplorer />
                </Figure>
                <Callout>
                    <P>
                        {i18n.t('The figure shows one place with monthly data and leaves out details, such as what Chap does when a month has no data. The rules are the same as in Chap Core.')}
                    </P>
                </Callout>
            </>
        ),
    },
    'baseline-models/how-chap-runs-them': {
        title: () => i18n.t('How Chap runs the baselines'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('You do not have to ask for the baselines. When you run an evaluation, Chap also runs every baseline on the same dataset and <params>backtest parameters</params>.'),
                        { params: children => <ArticleLink to="backtest-parameters">{children}</ArticleLink> },
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('They run once for each <benchmark>benchmark</benchmark>, and every model evaluated there is compared with the same baseline results.'),
                        { benchmark: children => <ArticleLink to="comparing-models">{children}</ArticleLink> },
                    )}
                </P>
                <P>
                    {i18n.t('A baseline shows as Pending until it has run, and as Failed if the run went wrong. It shows as Not applicable if it cannot handle the data, for example when a place has no case numbers at all, not even zeros.')}
                </P>
                <P>
                    {rich(
                        i18n.t('At every prediction run, Chap also stores the baselines\' forecasts from the same data, so <monitoring>monitoring</monitoring> can compare the prediction with them once cases are reported.'),
                        { monitoring: children => <ArticleLink to="monitoring">{children}</ArticleLink> },
                    )}
                </P>
                <P>
                    {i18n.t('The automatic baseline runs in evaluations need Chap Core 2.5 or newer. The baseline forecasts stored at prediction runs need Chap Core 2.6 or newer, and Seasonal shift persistence is there from Chap Core 2.7.')}
                </P>
                <SubSection title={i18n.t('The default baseline')}>
                    <P>
                        {i18n.t('In Settings, under Modeling defaults, "Default baseline model" sets which baseline model runs are compared against first. Unless someone changes it, it is Seasonal shift persistence. You can pick another one in each comparison.')}
                    </P>
                </SubSection>
                <SubSection title={i18n.t('Comparison models')}>
                    <P>
                        {rich(
                            i18n.t('A comparison model is any model you measure yours against. It can be as advanced as yours. Besides the baselines, some modeling packages are marked as comparison models, and Chap offers their newest result on a benchmark as a reference too. <comparing>Comparing models</comparing> explains how to read the comparison.'),
                            { comparing: children => <ArticleLink to="comparing-models">{children}</ArticleLink> },
                        )}
                    </P>
                </SubSection>
                <Callout kind="warning">
                    <P>
                        {i18n.t('Choose the reference before you look at the scores. Switching to whichever baseline makes your model look best is picking the best of many comparisons, and the lead it shows is partly luck.')}
                    </P>
                </Callout>
            </>
        ),
    },
    'baseline-models/in-the-app': {
        title: () => i18n.t('Baseline models in the Modeling App'),
        framed: true,
        Body: () => (
            <InTheApp>
                <P>
                    {rich(
                        i18n.t('On a benchmark under <benchmarks>Benchmarks</benchmarks>, tick "Compare with baseline" to see each score as better or worse than the chosen reference. Evaluation details have a "Compare with" choice, and outbreak metrics have "Compare with baseline model". A prediction setup\'s "Model performance monitoring" has "Compare with baseline" too.'),
                        { benchmarks: children => <AppLink to="/evaluate/benchmarks">{children}</AppLink> },
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('The default is set in <defaults>Modeling defaults</defaults>.'),
                        { defaults: children => <AppLink to="/settings/modeling-defaults">{children}</AppLink> },
                    )}
                </P>
            </InTheApp>
        ),
    },
    'baseline-models/check': {
        title: () => i18n.t('Check your understanding of baseline models'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('On one benchmark your model has a CRPS of 0.45 and Seasonal shift persistence has 0.44. Lower is better. What do you do?')}
                options={[
                    {
                        label: i18n.t('Use the model. A CRPS of 0.45 is good.'),
                        explanation: i18n.t('A score is only good or bad next to a reference. Here a simple rule does a little better.'),
                    },
                    {
                        label: i18n.t('Do not put it into a prediction setup. It does not beat a simple rule.'),
                        correct: true,
                        explanation: i18n.t('A model that does not beat the baselines is not worth its extra data and effort.'),
                    },
                    {
                        label: i18n.t('Compare it with Global median instead, which it beats'),
                        explanation: i18n.t('Choosing the reference after seeing the scores makes the model look better than it is.'),
                    },
                ]}
            />
        ),
    },
    'baseline-models/key-points': {
        title: () => i18n.t('Baseline models in short'),
        framed: true,
        Body: () => (
            <KeyPoints
                items={[
                    i18n.t('A baseline is a simple rule using only past cases, with no covariates and nothing to configure.'),
                    i18n.t('Chap runs the baselines in every evaluation, without being asked (Chap Core 2.5 or newer).'),
                    i18n.t('A model that does not beat the baselines should not go into a prediction setup.'),
                    i18n.t('Choose the reference before you look at the scores.'),
                ]}
            />
        ),
    },
} satisfies Record<`baseline-models/${string}`, Explanation>;
