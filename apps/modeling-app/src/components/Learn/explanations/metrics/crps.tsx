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
    Table,
    Terms,
    rich,
} from '../../blocks';
import { MetricPlayground } from '../../interactive/MetricPlayground/MetricPlayground';
import type { Definition, Explanation } from '../types';

export const definitions = {
    'crps': {
        term: () => i18n.t('CRPS (continuous ranked probability score)'),
        definition: () => i18n.t('A score of the whole probabilistic forecast against what was reported. Lower is better.'),
        article: 'crps',
    },
    'proper-scoring-rule': {
        term: () => i18n.t('Proper scoring rule'),
        definition: () => i18n.t('A score that a model gets best by giving its honest forecast, so it cannot be gamed by making bands narrower or wider.'),
        article: 'crps',
    },
} satisfies Record<string, Definition>;

export const explanations = {
    'crps/two-things': {
        title: () => i18n.t('A forecast says two things, and CRPS scores both'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('A Chap forecast says what the model expects, and how sure it is. <mae>MAE</mae> uses only the first, the median. CRPS uses all the possible values the model gave, so it also rewards a model for being honest about how unsure it is.'),
                        { mae: children => <ArticleLink to="mae">{children}</ArticleLink> },
                    )}
                </P>
                <Table
                    head={[i18n.t('Forecast'), i18n.t('CRPS')]}
                    rows={[
                        [i18n.t('Close and sharp. The median is near the reported value and the band is narrow.'), i18n.t('Low, the best')],
                        [i18n.t('Close but vague. Near the reported value, but the band is wide.'), i18n.t('Medium')],
                        [i18n.t('Far off and sure. A narrow band in the wrong place.'), i18n.t('High, the worst')],
                    ]}
                />
                <Figure caption={i18n.t('Move the reported value and change the width of the forecast. Near the median a narrow forecast wins. Far from it a wider one does. Slide the width to zero and CRPS is the same as the miss of the median.')}>
                    <MetricPlayground metric="crps" defaultObserved={150} defaultSpread={0.2} />
                </Figure>
            </>
        ),
    },
    'crps/calculation': {
        title: () => i18n.t('How CRPS is calculated'),
        Body: () => (
            <>
                <P>
                    {i18n.t('You do not need the formula to use CRPS, but it helps to know what goes in. For one period and one organisation unit, Chap takes all the values the forecast gave.')}
                </P>
                <Formula>
                    {i18n.t('CRPS = average distance from each forecast value to the reported value − half the average distance between the forecast values')}
                </Formula>
                <P>
                    {i18n.t('The first part punishes a forecast for being far from what happened. On its own it would always favour a forecast of one single value. The second part gives back credit for spread, so a forecast is not punished for being honestly unsure. What is left is lowest when the forecast puts its values close to what happened and does not spread them more than needed.')}
                </P>
                <Example>
                    <P>
                        {i18n.t('A forecast of one single value, 120, when 160 was reported. There is no spread, so CRPS = 40 cases, exactly the miss of the median. For a forecast without a band, CRPS and MAE are the same.')}
                    </P>
                </Example>
                <P>
                    {i18n.t('Chap does this for every organisation unit, split and period ahead in the evaluation, then takes the average.')}
                </P>
            </>
        ),
    },
    'crps/versions': {
        title: () => i18n.t('Three versions of CRPS in Chap'),
        Body: () => (
            <>
                <Terms
                    items={[
                        {
                            term: i18n.t('CRPS (log1p)'),
                            definition: i18n.t('CRPS on log(1 + cases). Small and large districts count about the same, and the score has no unit. This is the first of the default metrics.'),
                        },
                        {
                            term: i18n.t('CRPS'),
                            definition: i18n.t('CRPS in cases. It grows with the size of the place, like MAE.'),
                        },
                        {
                            term: i18n.t('CRPS Normalized'),
                            definition: i18n.t('CRPS divided by the range of the reported values in the evaluation, the largest minus the smallest. On the same data it ranks models in the same order as CRPS.'),
                        },
                    ]}
                />
                <P>
                    {rich(
                        i18n.t('Read more about the log scale in <metrics>Metrics</metrics>.'),
                        { metrics: children => <ArticleLink to="metrics">{children}</ArticleLink> },
                    )}
                </P>
                <Callout kind="warning">
                    <P>
                        {i18n.t('CRPS is not a percentage, and CRPS (log1p) is not in cases. A CRPS (log1p) of 0.3 means nothing alone. Compare it with the baseline model\'s score on the same evaluation.')}
                    </P>
                </Callout>
            </>
        ),
    },
    'crps/why-recommended': {
        title: () => i18n.t('Why we recommend CRPS for comparing models'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('CRPS is a <b>proper scoring rule</b>. A model gets its best score by giving its honest forecast. It cannot win by making the band narrower to look confident, or wider to always be right. <coverage>Coverage</coverage> does not have this property, which is why you should not pick a model by coverage.'),
                        { coverage: children => <ArticleLink to="coverage">{children}</ArticleLink> },
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('As with every metric, the number only means something next to a <baseline>baseline model</baseline>. "CRPS (log1p) 20% better than the baseline" is a useful sentence. "CRPS (log1p) 0.3" is not.'),
                        { baseline: children => <ArticleLink to="baseline-models">{children}</ArticleLink> },
                    )}
                </P>
            </>
        ),
    },
    'crps/in-the-app': {
        title: () => i18n.t('CRPS in the Modeling App'),
        framed: true,
        Body: () => (
            <InTheApp>
                <P>
                    {rich(
                        i18n.t('CRPS (log1p) is listed first in the <b>Evaluation metrics</b> card of an <evaluations>evaluation</evaluations> and in benchmark tables, unless the defaults were changed. CRPS and CRPS Normalized appear under <b>Show all metrics</b>. Lower is better.'),
                        { evaluations: children => <AppLink to="/evaluate">{children}</AppLink> },
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('Tick <b>Compare with baseline</b> in a benchmark on the <benchmarks>Benchmarks</benchmarks> page to see each score as an improvement over the baseline. +20% means 20% better than it, -20% means 20% worse.'),
                        { benchmarks: children => <AppLink to="/evaluate/benchmarks">{children}</AppLink> },
                    )}
                </P>
            </InTheApp>
        ),
    },
    'crps/check': {
        title: () => i18n.t('Check your understanding of CRPS'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('Two models have the same median in every period. Model A has a narrow band that often misses what was reported. Model B has a band that is honest about how unsure it is. What do MAE and CRPS say?')}
                options={[
                    {
                        label: i18n.t('They get the same MAE and the same CRPS'),
                        explanation: i18n.t('The MAE is the same, because MAE looks only at the median. CRPS looks at the whole forecast, so it can tell them apart.'),
                    },
                    {
                        label: i18n.t('The same MAE, and model B will likely get the lower CRPS'),
                        correct: true,
                        explanation: i18n.t('A narrow band in the wrong place is punished by CRPS. Model B is rewarded for being honest.'),
                    },
                    {
                        label: i18n.t('Model A gets the lower CRPS, because its band is narrower'),
                        explanation: i18n.t('A narrow band only helps when it is in the right place. When it misses, CRPS goes up.'),
                    },
                ]}
            />
        ),
    },
    'crps/key-points': {
        title: () => i18n.t('CRPS in short'),
        framed: true,
        Body: () => (
            <KeyPoints
                items={[
                    i18n.t('CRPS scores the whole forecast, the median and how sure the model was. Lower is better.'),
                    i18n.t('It rewards forecasts that are close and sharp, and punishes forecasts that are sure and wrong.'),
                    i18n.t('Tick Compare with baseline in a benchmark to read CRPS as a percentage better or worse than a baseline.'),
                    i18n.t('CRPS (log1p) has no unit. Compare it with a baseline on the same data.'),
                ]}
            />
        ),
    },
} satisfies Record<`crps/${string}`, Explanation>;
