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
    Lead,
    List,
    P,
    Section,
    SubSection,
    Terms,
    rich,
} from '../../blocks';
import { MonitoringDemo } from '../../interactive/MonitoringDemo/MonitoringDemo';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('An evaluation tells you how a model did on the past. Model performance monitoring keeps checking it once it is in use, by scoring every prediction run against a baseline when the reported cases come in.')}
        </Lead>

        <Section title={i18n.t('Why keep checking')}>
            <P>
                {i18n.t('The backtest was run on data up to a certain point. After that, things change. Reporting improves or gets worse, new health facilities open, the weather behaves differently, a disease shifts its season. A model that did well in the backtest can slowly stop doing well.')}
            </P>
            <P>
                {rich(
                    i18n.t('A backtest score can also be partly luck. If you picked the best of many models, some of its lead may not last. This is called <bias>selection bias</bias>, and monitoring is where it shows up.'),
                    { bias: children => <ArticleLink to="selection-bias">{children}</ArticleLink> },
                )}
            </P>
        </Section>

        <Section title={i18n.t('How a run is scored')}>
            <P>
                {i18n.t('A forecast can only be scored once the period it forecast is over and its cases are reported. Every prediction run stores the reported cases it was given. When a later run brings in the cases for periods an earlier run forecast, those forecasts are scored.')}
            </P>
            <P>
                {rich(
                    i18n.t('At every run Chap also forecasts with the <baselines>baseline models</baselines> on the same data. Each run is scored on the forecasts that both it and the baseline made, pooled over all locations and periods ahead. The two scores are then compared.'),
                    { baselines: children => <ArticleLink to="baseline-models">{children}</ArticleLink> },
                )}
            </P>
            <Example>
                <P>
                    {rich(
                        i18n.t('With <crps>CRPS</crps>, a comparison of +20% means the model\'s forecasts were 20% better than the baseline\'s. A comparison of -10% means they were 10% worse. Zero means no better and no worse.'),
                        { crps: children => <ArticleLink to="crps">{children}</ArticleLink> },
                    )}
                </P>
            </Example>
            <Callout kind="note">
                <P>
                    {rich(
                        i18n.t('Monitoring needs regular runs. If you stop running predictions, no new cases come in and nothing more is scored. Until a later run brings in reported cases, the widget shows <b>No observed prediction outcomes yet</b>.'),
                    )}
                </P>
            </Callout>
        </Section>

        <Section title={i18n.t('Reading the chart')}>
            <Figure caption={i18n.t('Switch between a model that holds up and one that drifts. The numbers are made up.')}>
                <MonitoringDemo />
            </Figure>
            <Terms
                items={[
                    {
                        term: i18n.t('Prediction origin period'),
                        definition: rich(
                            i18n.t('Along the bottom. The last period of data a run or <backtests>backtest split</backtests> had, the now-point it forecast from.'),
                            { backtests: children => <ArticleLink to="backtests">{children}</ArticleLink> },
                        ),
                    },
                    {
                        term: i18n.t('Evaluation splits'),
                        definition: i18n.t('Grey dots. Each split of the evaluation\'s backtest, compared with the baseline\'s backtest on the same dataset and backtest parameters.'),
                    },
                    {
                        term: i18n.t('Evaluation average'),
                        definition: i18n.t('Dashed line. The whole evaluation compared with the baseline. This is what the backtest promised.'),
                    },
                    {
                        term: i18n.t('Prediction runs'),
                        definition: i18n.t('Blue dots. Each run, once some of its forecasts could be scored. Hover to see how many forecasts were scored.'),
                    },
                    {
                        term: i18n.t('Prediction trend'),
                        definition: i18n.t('Thick line. All runs so far pooled together. It is steadier than the single runs.'),
                    },
                ]}
            />
            <P>
                {rich(
                    i18n.t('Above the zero line, in green, the model is better than the baseline. Below it, in red, it is worse. Choose the score with <b>Metric</b> and the baseline with <b>Compare with baseline</b>. The metric starts at the first default metric set in <defaults>Modeling defaults</defaults>, and only metrics that can be compared with a baseline are offered.'),
                    { defaults: children => <AppLink to="/settings/modeling-defaults">{children}</AppLink> },
                )}
            </P>
            <Callout kind="warning">
                <P>
                    {i18n.t('Single runs are noisy, especially the newest ones, which have only a few forecasts scored. Do not react to one dot below zero. Read the prediction trend, and how many forecasts are behind it.')}
                </P>
            </Callout>
        </Section>

        <Section title={i18n.t('When the gap grows')}>
            <P>
                {i18n.t('Compare the prediction trend with the evaluation average. Close together means the model does in use about what the backtest promised. A trend that slides away below the average means the model is doing worse than expected.')}
            </P>
            <P>
                {rich(
                    i18n.t('If the trend falls below zero, the model is now worse than a simple rule. A model that does not beat the baselines should not keep making forecasts that people act on, and its <signals>signals</signals> need extra care.'),
                    { signals: children => <ArticleLink to="signal-review">{children}</ArticleLink> },
                )}
            </P>
            <SubSection title={i18n.t('What to do')}>
                <List
                    items={[
                        i18n.t('Check the Latest input data widget and the dataset for gaps or changes in reporting.'),
                        rich(
                            i18n.t('Run a new evaluation with the newest data, and <compare>compare</compare> the model with the baselines and other models again.'),
                            { compare: children => <ArticleLink to="comparing-models">{children}</ArticleLink> },
                        ),
                        i18n.t('If another model now does better, make a new prediction setup from its evaluation.'),
                    ]}
                />
            </SubSection>
            <SubSection title={i18n.t('When to evaluate again')}>
                <P>
                    {i18n.t('Evaluate again when the prediction trend drops below zero, when the data changes a lot, such as new locations or a change in reporting, and from time to time anyway, for example after each season.')}
                </P>
            </SubSection>
        </Section>

        <InTheApp>
            <P>
                {rich(
                    i18n.t('Open a setup under <predict>Predict</predict>. The <b>Model performance monitoring</b> widget is on its dashboard. It needs Chap Core 2.6 or newer.'),
                    { predict: children => <AppLink to="/predictions">{children}</AppLink> },
                )}
            </P>
        </InTheApp>

        <Check
            question={i18n.t('The last two prediction runs are below zero, but the prediction trend is still well above it. What do you do?')}
            options={[
                {
                    label: i18n.t('Stop using the model at once'),
                    explanation: i18n.t('Two runs, each with few forecasts scored, are noisy. They are a reason to watch closely, not yet a verdict.'),
                },
                {
                    label: i18n.t('Keep running predictions and watch whether the trend moves down'),
                    correct: true,
                    explanation: i18n.t('The trend pools all runs and is the steadier signal. If it keeps sliding towards zero, check the data and evaluate again.'),
                },
                {
                    label: i18n.t('Nothing, because the evaluation was good'),
                    explanation: i18n.t('The evaluation only describes the past. Monitoring exists because models can stop working.'),
                },
            ]}
        />

        <KeyPoints
            items={[
                i18n.t('An evaluation describes the past. Monitoring scores each run against a baseline once the cases are reported.'),
                i18n.t('Read the prediction trend against the evaluation average, not single runs.'),
                i18n.t('A trend below zero means the model is now worse than the baseline. Evaluate again.'),
                i18n.t('Monitoring needs regular prediction runs to have anything to score.'),
            ]}
        />
    </>
);

export const article: LearnArticle = {
    id: 'monitoring',
    topic: 'predictions',
    order: 3,
    title: () => i18n.t('Model performance monitoring'),
    summary: () => i18n.t('How the app scores each prediction run against a baseline once cases are reported, and what to do when a model drifts.'),
    keywords: () => [
        i18n.t('monitoring'),
        i18n.t('drift'),
        i18n.t('prediction trend'),
        i18n.t('evaluation average'),
        i18n.t('re-evaluate'),
    ],
    terms: [
        {
            term: () => i18n.t('Model performance monitoring'),
            definition: () => i18n.t('Scoring the prediction runs of a setup against a baseline once the reported cases come in, to see if the model still works.'),
        },
        {
            term: () => i18n.t('Prediction trend'),
            definition: () => i18n.t('All prediction runs of a setup so far, scored together against the baseline.'),
        },
        {
            term: () => i18n.t('Prediction origin period'),
            definition: () => i18n.t('The last period of data a prediction run or backtest split had, the point it forecast from.'),
        },
    ],
    related: ['prediction-setups', 'baseline-models', 'reading-evaluation-results', 'selection-bias'],
    Content,
};
