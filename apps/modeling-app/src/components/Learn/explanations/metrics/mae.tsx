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
    Table,
    rich,
} from '../../blocks';
import { MetricPlayground } from '../../interactive/MetricPlayground/MetricPlayground';
import type { Definition, Explanation } from '../types';

export const definitions = {
    mae: {
        term: () => i18n.t('MAE (mean absolute error)'),
        definition: () => i18n.t('The average distance between the median forecast and what was reported, in cases.'),
        article: 'mae',
    },
} satisfies Record<string, Definition>;

export const explanations = {
    'mae/idea': {
        title: () => i18n.t('How MAE works'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('For every period and organisation unit in a backtest, take the <b>median forecast</b> and the number of cases that was really reported. The miss is the distance between them, never negative. MAE is the average of all those misses, in cases.'),
                    )}
                </P>
                <Example>
                    <Table
                        head={[i18n.t('Month'), i18n.t('Median forecast'), i18n.t('Reported'), i18n.t('Miss')]}
                        rows={[
                            [i18n.t('Month 1'), '120', '160', '40'],
                            [i18n.t('Month 2'), '90', '80', '10'],
                            [i18n.t('Month 3'), '60', '60', '0'],
                        ]}
                    />
                    <P>{i18n.t('MAE = (40 + 10 + 0) ÷ 3 ≈ 17 cases.')}</P>
                </Example>
            </>
        ),
    },
    'mae/what-it-misses': {
        title: () => i18n.t('What MAE does not see'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('MAE looks only at the median. Two models with the same middle line get the same MAE, even if one has a band that is far too narrow and the other a band that is honest about how unsure it is. Use <crps>CRPS</crps> to score the whole forecast, and <coverage>coverage</coverage> to check the band.'),
                        {
                            crps: children => <ArticleLink to="crps">{children}</ArticleLink>,
                            coverage: children => <ArticleLink to="coverage">{children}</ArticleLink>,
                        },
                    )}
                </P>
                <Figure caption={i18n.t('Move the reported value to see the miss. Then change the width of the forecast. MAE does not move, because it looks only at the median. CRPS does.')}>
                    <MetricPlayground metric="mae" scores={['mae', 'crps']} />
                </Figure>
                <P>
                    {rich(
                        i18n.t('Every case off counts the same, so one big miss is not punished extra. <rmse>RMSE</rmse> does that.'),
                        { rmse: children => <ArticleLink to="rmse">{children}</ArticleLink> },
                    )}
                </P>
                <Callout kind="warning">
                    <P>
                        {i18n.t('MAE is in cases, so it grows with the size of the place. An MAE of 40 can be good for a large district and poor for a small one. Compare MAE between models on the same data, not between districts or diseases.')}
                    </P>
                </Callout>
            </>
        ),
    },
    'mae/is-it-good': {
        title: () => i18n.t('Is the MAE good enough?'),
        Body: () => (
            <P>
                {rich(
                    i18n.t('"Off by 40 cases on average" means little alone. If a simple <baseline>baseline model</baseline> is off by 30, the model is not worth its extra data and effort. Read MAE next to the baseline on the same backtest.'),
                    { baseline: children => <ArticleLink to="baseline-models">{children}</ArticleLink> },
                )}
            </P>
        ),
    },
    'mae/in-the-app': {
        title: () => i18n.t('MAE in the Modeling App'),
        framed: true,
        Body: () => (
            <InTheApp>
                <P>
                    {rich(
                        i18n.t('MAE is listed as "MAE" in <evaluations>evaluation</evaluations> metrics and in benchmark tables. Lower is better.'),
                        { evaluations: children => <AppLink to="/evaluate">{children}</AppLink> },
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('The number next to the score, such as +20% vs 14, says how much better or worse the model did than a baseline model. See <compare>the number next to each score</compare>.'),
                        { compare: children => <ArticleLink to="metrics" section="metrics/compared-with-baseline">{children}</ArticleLink> },
                    )}
                </P>
            </InTheApp>
        ),
    },
    'mae/check': {
        title: () => i18n.t('Check your understanding of MAE'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('Model A has an MAE of 12 and model B an MAE of 15 on the same backtest. What can you say?')}
                options={[
                    {
                        label: i18n.t('Model A is the better forecast overall'),
                        explanation: i18n.t('Only its middle line was closer. MAE says nothing about the bands, so model A can still be overconfident.'),
                    },
                    {
                        label: i18n.t('Model A\'s median was closer to what was reported, on average'),
                        correct: true,
                        explanation: i18n.t('That is exactly what MAE measures, and nothing more.'),
                    },
                    {
                        label: i18n.t('Model A is good enough to use'),
                        explanation: i18n.t('Good enough depends on the decision, and on whether it beats the baseline models.'),
                    },
                ]}
            />
        ),
    },
    'mae/key-points': {
        title: () => i18n.t('MAE in short'),
        framed: true,
        Body: () => (
            <KeyPoints
                items={[
                    i18n.t('MAE is the average miss of the median, in cases. Lower is better.'),
                    i18n.t('It ignores the band, so use it next to CRPS and coverage.'),
                    i18n.t('Compare it with the baseline on the same data, never across places.'),
                ]}
            />
        ),
    },
} satisfies Record<`mae/${string}`, Explanation>;
