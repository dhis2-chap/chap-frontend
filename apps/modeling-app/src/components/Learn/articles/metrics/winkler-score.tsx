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
    Lead,
    P,
    Section,
    Table,
    rich,
} from '../../blocks';
import { MetricPlayground } from '../../interactive/MetricPlayground/MetricPlayground';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('The Winkler score rewards a band that is narrow and still holds what was reported. It is the width of the band, plus a penalty when the reported value falls outside it. Tight and right scores best.')}
        </Lead>

        <Section title={i18n.t('Width, plus a penalty for misses')}>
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
                    [i18n.t('50% band, from the 25th to the 75th percentile'), '4'],
                    [i18n.t('80% band, from the 10th to the 90th percentile'), '10'],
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
        </Section>

        <Section title={i18n.t('Why 4 and 10?')}>
            <P>
                {i18n.t('The penalty factor is 2 divided by the share of outcomes the band is meant to leave out. The 50% band should leave out half, so the factor is 2 ÷ 0.5 = 4. The 80% band should leave out a fifth, so the factor is 2 ÷ 0.2 = 10.')}
            </P>
            <P>
                {i18n.t('These factors make the honest band the cheapest. A band narrower than the model\'s real uncertainty saves some width, but pays more in penalties. A band wider than needed avoids penalties, but pays more in width. So a model cannot win by making its bands look more or less sure than it really is.')}
            </P>
        </Section>

        <Section title={i18n.t('A balance, not a target')}>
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
        </Section>

        <Section title={i18n.t('Four versions in Chap')}>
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
        </Section>

        <InTheApp>
            <P>
                {rich(
                    i18n.t('Winkler 25-75 (log1p) is the second of the default metrics in the <b>Evaluation metrics</b> card of an <evaluations>evaluation</evaluations> and in benchmark tables, unless the defaults were changed. The other three appear under <b>Show all metrics</b>. Lower is better.'),
                    { evaluations: children => <AppLink to="/evaluate">{children}</AppLink> },
                )}
            </P>
            <P>
                {rich(
                    i18n.t('Tick <b>Compare with baseline</b> in a benchmark on the <benchmarks>Benchmarks</benchmarks> page to see the score as an improvement over the baseline.'),
                    { benchmarks: children => <AppLink to="/evaluate/benchmarks">{children}</AppLink> },
                )}
            </P>
        </InTheApp>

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

        <KeyPoints
            items={[
                i18n.t('Winkler = width of the band + a penalty for every reported value outside it. Lower is better.'),
                i18n.t('Read the Winkler score next to coverage. If coverage is well below its target, the bands are too narrow, and the Winkler score shows what that costs.'),
                i18n.t('It rewards bands that are narrow and still right, and cannot be won with very wide bands.'),
                i18n.t('The log1p versions have no unit. Compare them with a baseline on the same data.'),
            ]}
        />
    </>
);

export const article: LearnArticle = {
    id: 'winkler-score',
    topic: 'metrics',
    order: 7,
    title: () => i18n.t('Winkler score'),
    summary: () => i18n.t('The width of a band plus a penalty when the reported value falls outside it. Rewards bands that are narrow and still right.'),
    keywords: () => [i18n.t('interval score'), i18n.t('Winkler 25-75'), i18n.t('Winkler 10-90'), i18n.t('prediction interval'), i18n.t('band width')],
    terms: [
        {
            term: () => i18n.t('Winkler score'),
            definition: () => i18n.t('The width of a forecast band plus a penalty for how far outside it the reported value fell. Lower is better.'),
        },
    ],
    related: ['coverage', 'crps', 'forecasts-and-bands', 'metrics'],
    Content,
};
