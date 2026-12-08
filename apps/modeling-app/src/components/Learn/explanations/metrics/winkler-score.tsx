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
    rich,
} from '../../blocks';
import { MetricPlayground } from '../../interactive/MetricPlayground/MetricPlayground';
import type { Definition, Explanation } from '../types';

export const definitions = {
    'winkler-score': {
        term: () => i18n.t('Winkler score'),
        definition: () => i18n.t('The width of a forecast band plus a penalty for how far outside it the reported value fell. Lower is better.'),
        article: 'winkler-score',
    },
} satisfies Record<string, Definition>;

export const explanations = {
    'winkler-score/how-it-works': {
        title: () => i18n.t('How the Winkler score works'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('Take one band of the forecast, for example the 50% band (see <bands>forecasts and bands</bands>). The score starts as the width of the band. If the reported value lands outside, Chap adds the distance to the nearest edge of the band, multiplied by a penalty factor.'),
                        { bands: children => <ArticleLink to="forecasts-and-bands">{children}</ArticleLink> },
                    )}
                </P>
                <Formula>
                    {i18n.t('Winkler = width of the band + penalty factor × distance outside the band')}
                </Formula>
                <Table
                    head={[i18n.t('Band'), i18n.t('Penalty factor')]}
                    rows={[
                        [i18n.t('The 50% band. Its edges are the 25th and the 75th of every 100 possible values, sorted from low to high.'), '4'],
                        [i18n.t('The 80% band. Its edges are the 10th and the 90th of every 100 possible values.'), '10'],
                    ]}
                />
                <Example>
                    <P>
                        {i18n.t('The 50% band goes from 100 to 145 cases, a width of 45. 160 was reported, which is 15 above the band. The score is 45 + 4 × 15 = 105. Had 130 been reported, inside the band, the score would be just 45.')}
                    </P>
                </Example>
                <Figure caption={i18n.t('Drag the reported value outside the 50% band (the darker one) and watch the penalty grow. Then make the forecast narrower or wider.')}>
                    <MetricPlayground metric="winkler" band="25_75" defaultObserved={180} defaultSpread={0.2} />
                </Figure>
            </>
        ),
    },
    'winkler-score/penalty-factors': {
        title: () => i18n.t('Why the Winkler penalty factors are 4 and 10'),
        Body: () => (
            <>
                <P>
                    {i18n.t('The penalty factor is 2 divided by the share of outcomes the band is meant to leave out. The 50% band should leave out half, so the factor is 2 ÷ 0.5 = 4. The 80% band should leave out a fifth, so the factor is 2 ÷ 0.2 = 10.')}
                </P>
                <P>
                    {i18n.t('These factors make the honest band the cheapest. A band narrower than the model\'s real uncertainty saves some width, but pays more in penalties. A band wider than needed avoids penalties, but pays more in width. So a model cannot win by making its bands look more or less sure than it really is.')}
                </P>
            </>
        ),
    },
    'winkler-score/balance': {
        title: () => i18n.t('The Winkler score is a balance, not a target'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('Unlike <coverage>coverage</coverage>, the Winkler score cannot be won with very wide bands, because the width itself costs. And unlike coverage, it notices how far outside the reported value fell, not only that it did.'),
                        { coverage: children => <ArticleLink to="coverage">{children}</ArticleLink> },
                    )}
                </P>
                <Figure caption={i18n.t('The same forecast checked against 20 made-up periods. Find the width with the lowest average Winkler score, and look at the coverage of the 50% band there.')}>
                    <MetricPlayground metric="winkler" view="periods" band="25_75" defaultSpread={0.1} />
                </Figure>
                <Callout kind="warning">
                    <P>
                        {rich(
                            i18n.t('The Winkler score looks at one band only. It does not check the median or the rest of the forecast. Read it next to <crps>CRPS</crps>, which scores the whole forecast, and against a <baseline>baseline model</baseline> on the same data.'),
                            {
                                crps: children => <ArticleLink to="crps">{children}</ArticleLink>,
                                baseline: children => <ArticleLink to="baseline-models">{children}</ArticleLink>,
                            },
                        )}
                    </P>
                </Callout>
            </>
        ),
    },
    'winkler-score/versions': {
        title: () => i18n.t('Four versions of the Winkler score in Chap'),
        Body: () => (
            <>
                <Table
                    head={[i18n.t('Metric'), i18n.t('Band'), i18n.t('Scale')]}
                    rows={[
                        [i18n.t('Winkler 25-75 (log1p)'), i18n.t('50%'), i18n.t('log(1 + cases), no unit')],
                        [i18n.t('Winkler 10-90 (log1p)'), i18n.t('80%'), i18n.t('log(1 + cases), no unit')],
                        [i18n.t('Winkler Score 25-75'), i18n.t('50%'), i18n.t('Cases')],
                        [i18n.t('Winkler Score 10-90'), i18n.t('80%'), i18n.t('Cases')],
                    ]}
                />
                <P>
                    {rich(
                        i18n.t('The log1p versions transform the forecast and the reported value to log(1 + cases) first, so small and large districts count about the same. The versions in cases grow with the size of the place. Read more about the log scale in <metrics>Metrics</metrics>.'),
                        { metrics: children => <ArticleLink to="metrics">{children}</ArticleLink> },
                    )}
                </P>
            </>
        ),
    },
    'winkler-score/in-the-app': {
        title: () => i18n.t('The Winkler score in the Modeling App'),
        framed: true,
        Body: () => (
            <InTheApp>
                <P>
                    {rich(
                        i18n.t('Winkler 25-75 (log1p) is the second of the default metrics in the <b>Evaluation metrics</b> widget of an <evaluations>evaluation</evaluations> and in benchmark tables, unless the defaults were changed. The other three appear under <b>Show all metrics</b>. Lower is better.'),
                        { evaluations: children => <AppLink to="/evaluate">{children}</AppLink> },
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('The number next to the score, such as +20% vs 0.52, says how much better or worse the model did than a baseline model. See <compare>the number next to each score</compare>. Benchmark tables on the <benchmarks>Benchmarks</benchmarks> page show it when you tick <b>Compare with baseline</b>.'),
                        {
                            compare: children => <ArticleLink to="metrics" section="metrics/compared-with-baseline">{children}</ArticleLink>,
                            benchmarks: children => <AppLink to="/evaluate/benchmarks">{children}</AppLink>,
                        },
                    )}
                </P>
            </InTheApp>
        ),
    },
    'winkler-score/check': {
        title: () => i18n.t('Check your understanding of the Winkler score'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('Model A has a narrow 50% band that often misses. Model B has a wide one that almost never misses. Which has the better Winkler 25-75?')}
                options={[
                    {
                        label: i18n.t('Always B, because it never misses'),
                        explanation: i18n.t('B pays its full width in every period. If A\'s misses are small, A can still score better.'),
                    },
                    {
                        label: i18n.t('Always A, because it is narrower'),
                        explanation: i18n.t('Each miss costs A four times the distance outside the band. Big misses make A worse.'),
                    },
                    {
                        label: i18n.t('It depends on how far outside A\'s misses land'),
                        correct: true,
                        explanation: i18n.t('The score weighs the width against the misses. That balance is the point of it.'),
                    },
                ]}
            />
        ),
    },
    'winkler-score/key-points': {
        title: () => i18n.t('The Winkler score in short'),
        framed: true,
        Body: () => (
            <KeyPoints
                items={[
                    i18n.t('Winkler = width of the band + a penalty for every reported value outside it. Lower is better.'),
                    i18n.t('Read the Winkler score next to coverage. If coverage is well below its target, the bands are too narrow, and the Winkler score shows what that costs.'),
                    i18n.t('It rewards bands that are narrow and still right, and cannot be won with very wide bands.'),
                    i18n.t('The log1p versions have no unit. Compare them with a baseline on the same data.'),
                ]}
            />
        ),
    },
} satisfies Record<`winkler-score/${string}`, Explanation>;
