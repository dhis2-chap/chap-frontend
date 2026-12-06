import i18n from '@dhis2/d2-i18n';
import {
    AppLink,
    ArticleLink,
    Callout,
    Check,
    Figure,
    InTheApp,
    KeyPoints,
    Lead,
    P,
    Section,
    SubSection,
    Terms,
    rich,
} from '../../blocks';
import { ConfusionMatrixDemo } from '../../interactive/ConfusionMatrixDemo/ConfusionMatrixDemo';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('Outbreak detection metrics replay a signal policy on a backtest. They count how many real outbreaks would have raised a signal, and how many signals would have been false alarms.')}
        </Lead>

        <Section title={i18n.t('From forecasts to signals in a backtest')}>
            <P>
                {rich(
                    i18n.t('A <policy>signal policy</policy> has one or more levels. Each level has a <thresholds>threshold</thresholds> for what counts as unusually many cases, and a minimum probability, the Min. probability field. Chap scores each level on its own, for every forecast in the <backtest>backtest</backtest> (one organisation unit, one period, and one forecast horizon, which is how many periods ahead it was made).'),
                    {
                        policy: children => <ArticleLink to="signal-policies">{children}</ArticleLink>,
                        thresholds: children => <ArticleLink to="thresholds">{children}</ArticleLink>,
                        backtest: children => <ArticleLink to="backtests">{children}</ArticleLink>,
                    },
                )}
            </P>
            <Terms
                items={[
                    {
                        term: i18n.t('Outbreak'),
                        definition: i18n.t('The reported cases were above the threshold.'),
                    },
                    {
                        term: i18n.t('Signal'),
                        definition: i18n.t('The share of the forecast above the threshold reached the minimum probability. This is the signal the model would have raised.'),
                    },
                ]}
            />
            <P>
                {rich(
                    i18n.t('The thresholds for each split come only from the data before it, the same history a live run would have had then. A period never helps set its own threshold, so the scores are not flattered by <leakage>data leakage</leakage>.'),
                    { leakage: children => <ArticleLink to="overfitting-and-data-leakage">{children}</ArticleLink> },
                )}
            </P>
        </Section>

        <Section title={i18n.t('Four outcomes')}>
            <P>{i18n.t('Each forecast ends up in one of four boxes.')}</P>
            <Terms
                items={[
                    { term: i18n.t('True positive'), definition: i18n.t('Outbreaks that raised a signal.') },
                    { term: i18n.t('False positive'), definition: i18n.t('Signals without an outbreak. A false alarm.') },
                    { term: i18n.t('False negative'), definition: i18n.t('Outbreaks that were missed.') },
                    { term: i18n.t('True negative'), definition: i18n.t('Quiet periods left quiet. No outbreak and no signal.') },
                ]}
            />
            <Figure caption={i18n.t('Move the minimum probability down and more outbreaks raise a signal, but more quiet months do too. Move it up and the signals become more reliable, but outbreaks are missed.')}>
                <ConfusionMatrixDemo />
            </Figure>
        </Section>

        <Section title={i18n.t('The scores')}>
            <P>{i18n.t('Every outbreak score is higher-is-better. Each one answers a different question about the four boxes.')}</P>
            <SubSection title={i18n.t('Shown first')}>
                <Terms
                    items={[
                        {
                            term: i18n.t('Sensitivity'),
                            definition: i18n.t('Of all real outbreaks, the share that raised a signal. Low sensitivity means missed outbreaks.'),
                        },
                        {
                            term: i18n.t('PPV'),
                            definition: i18n.t('Positive predictive value. Of all signals, the share that were real outbreaks. Low PPV means many false alarms.'),
                        },
                        {
                            term: i18n.t('Specificity'),
                            definition: i18n.t('Of all quiet periods, the share that stayed quiet.'),
                        },
                        {
                            term: i18n.t('F1'),
                            definition: i18n.t('One number that is high only when both sensitivity and PPV are high.'),
                        },
                    ]}
                />
            </SubSection>
            <SubSection title={i18n.t('Under Show all metrics')}>
                <Terms
                    items={[
                        {
                            term: i18n.t('Accuracy'),
                            definition: i18n.t('The share of forecasts where signal and outbreak agree.'),
                        },
                        {
                            term: i18n.t('NPV'),
                            definition: i18n.t('Negative predictive value. Of all periods without a signal, the share that had no outbreak.'),
                        },
                        {
                            term: i18n.t('Balanced accuracy'),
                            definition: i18n.t('The average of sensitivity and specificity, so outbreaks and quiet periods count the same.'),
                        },
                        {
                            term: i18n.t('MCC'),
                            definition: i18n.t('Matthews correlation coefficient. From −1 to 1, where 0 is no better than chance and 1 is perfect.'),
                        },
                    ]}
                />
                <Callout kind="warning">
                    <P>
                        {i18n.t('Outbreaks are rare, so accuracy flatters. Two outbreaks in 100 months and no signal at all gives 98% accuracy and 0% sensitivity. Read sensitivity and PPV, or balanced accuracy and MCC, which do not reward staying quiet.')}
                    </P>
                </Callout>
            </SubSection>
            <SubSection title={i18n.t('Policy overall')}>
                <P>
                    {i18n.t('A policy with several levels puts each forecast in one category, either no level or the most severe level it reached. These scores judge the whole policy at once.')}
                </P>
                <Terms
                    items={[
                        {
                            term: i18n.t('Categorical accuracy'),
                            definition: i18n.t('The share of forecasts where the signalled level was the level that happened.'),
                        },
                        {
                            term: i18n.t('Macro F1'),
                            definition: i18n.t('F1 worked out for each category, including no level, and then averaged, so a rare severe level counts as much as a common one.'),
                        },
                        {
                            term: i18n.t('Weighted kappa'),
                            definition: i18n.t('Agreement between signalled and real levels, where missing by one level costs less than missing by two. 1 is perfect, 0 is chance.'),
                        },
                    ]}
                />
            </SubSection>
            <P>
                {i18n.t('A score shows "Not defined" when it cannot be counted, for example sensitivity in a backtest without any outbreak.')}
            </P>
        </Section>

        <Section title={i18n.t('Missed outbreaks or false alarms')}>
            <P>
                {i18n.t('No setting gives both. A lower minimum probability catches more outbreaks and raises more false alarms. A higher one gives fewer, more reliable signals and misses more. Which is right depends on the decision. What does it cost to act when nothing happens, and what does it cost to be unprepared?')}
            </P>
            <P>
                {rich(
                    i18n.t('Judge the scores against a <baseline>baseline model</baseline> under the same policy. If a simple rule catches as many outbreaks with as few false alarms, the model adds nothing to early warning. Also look at how many outbreaks there were. With only a handful, one more or one less changes sensitivity a lot.'),
                    { baseline: children => <ArticleLink to="baseline-models">{children}</ArticleLink> },
                )}
            </P>
        </Section>

        <InTheApp>
            <P>
                {rich(
                    i18n.t('Needs Chap Core 2.6 or newer. Open an evaluation from <evaluations>Evaluations</evaluations> and find the Outbreak detection widget. Choose a Signal policy to score. Tick Split by horizon to see the scores one forecast horizon at a time. Use Compare with baseline model to show each score next to the baseline\'s.'),
                    { evaluations: children => <AppLink to="/evaluate">{children}</AppLink> },
                )}
            </P>
            <P>
                {rich(
                    i18n.t('The table has one row per Signal level, with its Threshold and minimum probability. The Policy overall line below holds the whole-policy scores. When the prediction comes from a prediction setup, the same widget appears on Review signals, scored with the policy that raised the signals. Policies are made under <signals>Signal policies</signals>.'),
                    { signals: children => <AppLink to="/signals">{children}</AppLink> },
                )}
            </P>
        </InTheApp>

        <Check
            question={i18n.t('A policy has accuracy 0.97 and sensitivity 0.20 on a backtest. What does that tell you?')}
            options={[
                {
                    label: i18n.t('The policy works well, 97% of forecasts were right'),
                    explanation: i18n.t('Most periods have no outbreak, so staying quiet is right most of the time. Accuracy hides the misses.'),
                },
                {
                    label: i18n.t('It would have missed four of every five outbreaks'),
                    correct: true,
                    explanation: i18n.t('Sensitivity 0.20 means only one in five outbreaks raised a signal. A lower minimum probability may catch more, at the cost of more false alarms.'),
                },
                {
                    label: i18n.t('80% of its signals were false alarms'),
                    explanation: i18n.t('That would be a PPV of 0.20. Sensitivity is about outbreaks that were caught, not about signals that were right.'),
                },
            ]}
        />

        <Check
            question={i18n.t('You lower the minimum probability of a level from 75% to 25%. What usually happens?')}
            options={[
                {
                    label: i18n.t('Sensitivity goes up and PPV goes down'),
                    correct: true,
                    explanation: i18n.t('More periods raise a signal, so more outbreaks are caught, and more of the signals are false alarms.'),
                },
                {
                    label: i18n.t('Both go up'),
                    explanation: i18n.t('The model is the same. Changing the minimum probability only moves the line between signal and no signal.'),
                },
                {
                    label: i18n.t('Nothing changes, because the threshold is the same'),
                    explanation: i18n.t('The threshold decides what an outbreak is. The minimum probability decides how sure the forecast must be before it signals.'),
                },
            ]}
        />

        <KeyPoints
            items={[
                i18n.t('Outbreak detection metrics replay a signal policy on a backtest, with thresholds from the data before each split.'),
                i18n.t('Sensitivity counts outbreaks caught. PPV counts signals that were right. Read them together.'),
                i18n.t('Accuracy flatters when outbreaks are rare.'),
                i18n.t('The right balance between missed outbreaks and false alarms depends on the decision. Compare with a baseline model.'),
            ]}
        />
    </>
);

export const article: LearnArticle = {
    id: 'outbreak-metrics',
    topic: 'metrics',
    order: 10,
    title: () => i18n.t('Outbreak detection metrics'),
    summary: () => i18n.t('How well a signal policy would have caught real outbreaks in a backtest, and how many false alarms it would have raised.'),
    keywords: () => [
        i18n.t('Outbreak detection'),
        i18n.t('sensitivity'),
        i18n.t('specificity'),
        i18n.t('PPV'),
        i18n.t('NPV'),
        i18n.t('F1'),
        i18n.t('MCC'),
        i18n.t('kappa'),
        i18n.t('confusion matrix'),
        i18n.t('false alarm'),
        i18n.t('missed outbreak'),
    ],
    terms: [
        {
            term: () => i18n.t('Sensitivity'),
            definition: () => i18n.t('The share of real outbreaks that raised a signal.'),
        },
        {
            term: () => i18n.t('PPV (positive predictive value)'),
            definition: () => i18n.t('The share of signals that were real outbreaks.'),
        },
        {
            term: () => i18n.t('False alarm'),
            definition: () => i18n.t('A signal raised for a period without an outbreak. Counted as a false positive.'),
        },
        {
            term: () => i18n.t('Missed outbreak'),
            definition: () => i18n.t('An outbreak that raised no signal. Counted as a false negative.'),
        },
    ],
    related: ['signal-policies', 'thresholds', 'signal-review', 'baseline-models'],
    Content,
};
