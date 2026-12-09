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
    Terms,
    rich,
} from '../../blocks';
import { SignalTradeOffDemo } from '../../interactive/SignalTradeOffDemo/SignalTradeOffDemo';
import { ThresholdDemo } from '../../interactive/ThresholdDemo/ThresholdDemo';
import type { Definition, Explanation } from '../types';

export const definitions = {
    'signal-policy': {
        term: () => i18n.t('Signal policy'),
        definition: () => i18n.t('A named set of signal levels that decides when a forecast raises a signal. chap-core calls it an alert policy.'),
        article: 'signal-policies',
    },
    'signal-level': {
        term: () => i18n.t('Signal level'),
        definition: () => i18n.t('One step of a signal policy, with its own threshold, minimum probability, import code and response action.'),
        article: 'signal-policies',
    },
    'minimum-probability': {
        term: () => i18n.t('Minimum probability'),
        definition: () => i18n.t('How likely it must be that cases cross a level\'s threshold before that level fires.'),
        article: 'signal-policies',
    },
} satisfies Record<string, Definition>;

export const explanations = {
    'signal-policies/what-it-holds': {
        title: () => i18n.t('What a policy holds'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('A policy has a name and one or more <b>levels</b>, saved in order from least to most severe, for example Monitor and then Respond. Each level has these fields.'),
                    )}
                </P>
                <Terms
                    items={[
                        { term: i18n.t('Level name'), definition: i18n.t('What the signal is called, such as Monitor.') },
                        { term: i18n.t('Colour'), definition: i18n.t('Green, Yellow, Orange, Red or a custom colour, shown on the level\'s tags in the app.') },
                        {
                            term: i18n.t('Import code'),
                            definition: rich(
                                i18n.t('The value written to DHIS2 for this level, in the <import>outbreak indicator</import> data element you choose when you import a prediction. It must match that data element\'s value type or option set.'),
                                { import: children => <ArticleLink to="importing-predictions">{children}</ArticleLink> },
                            ),
                        },
                        { term: i18n.t('Response action (optional)'), definition: i18n.t('What people should do when this level is reached. Reviewers see it next to the signal.') },
                        { term: i18n.t('Strategy'), definition: i18n.t('How the threshold is drawn. Seasonal percentile (WHO) asks for Percentile (%) and Baseline years. Seasonal mean + k*std asks for SD above mean.') },
                        { term: i18n.t('Min. probability'), definition: i18n.t('How likely it must be that cases cross the threshold before the level fires, 10, 25, 50, 75 or 90%.') },
                    ]}
                />
                <P>
                    {rich(
                        i18n.t('The policy also has a <b>No signal import code</b>, 0 by default, for periods where no level fires. A new level starts at Seasonal mean + k*std with 2 SD above mean and a minimum probability of 75%. See <thresholds>thresholds</thresholds> for what each strategy does.'),
                        { thresholds: children => <ArticleLink to="thresholds">{children}</ArticleLink> },
                    )}
                </P>
                <P>
                    {i18n.t('If the history has an epidemic year, switch Strategy to Seasonal percentile (WHO), so that one year does not lift the line. Look at the result with Explore thresholds on a recent prediction run before you save.')}
                </P>
            </>
        ),
    },
    'signal-policies/when-raised': {
        title: () => i18n.t('When a signal is raised'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('For every organisation unit and period in a prediction run, Chap computes each level\'s threshold and the probability that the forecast is above it. A level fires when that probability <b>reaches its minimum probability</b>. When several levels fire, the signal gets the most severe of them. There is at most one signal per organisation unit and period.'),
                    )}
                </P>
                <Example>
                    <Table
                        head={[i18n.t('Period'), i18n.t('Monitor, needs 50%'), i18n.t('Respond, needs 75%'), i18n.t('Signal')]}
                        rows={[
                            [i18n.t('Month 1'), '80%', '40%', i18n.t('Monitor')],
                            [i18n.t('Month 2'), '95%', '78%', i18n.t('Respond')],
                            [i18n.t('Month 3'), '30%', '5%', i18n.t('None')],
                        ]}
                    />
                    <P>
                        {i18n.t('Each percentage is the probability of crossing that level\'s own threshold. Month 2 reaches both levels and gets Respond, the more severe one.')}
                    </P>
                </Example>
                <P>
                    {i18n.t('Chap decides which level is more severe by the order you saved them in, not by their numbers. So make each level harder to reach than the one before it. Give it a higher threshold, a higher minimum probability, or both, but never a lower one. If Respond is easier to reach than Monitor on both settings, Respond fires whenever Monitor would, and Monitor never shows.')}
                </P>
                <Figure caption={i18n.t('A made-up district. Change the minimum probability and see which forecast months would raise a signal at this level.')}>
                    <ThresholdDemo showMinProbability showStrategyControls={false} />
                </Figure>
            </>
        ),
    },
    'signal-policies/minimum-probability': {
        title: () => i18n.t('Choosing the minimum probability'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Looking back, a month counts as an outbreak when the reported cases went above the threshold. A signal in a month without one is a false alarm, and an outbreak without a signal is a miss.')}
                </P>
                <P>
                    {rich(
                        i18n.t('A <b>lower</b> minimum probability misses fewer outbreaks but raises more false alarms. A <b>higher</b> one raises fewer false alarms but misses more outbreaks. No setting avoids both.'),
                    )}
                </P>
                <Figure caption={i18n.t('Three made-up years in which six months had an outbreak. Each month shows the probability the model gave. Lower the minimum probability and count what you gain and what it costs.')}>
                    <SignalTradeOffDemo />
                </Figure>
                <P>
                    {i18n.t('Which setting is right depends on two questions. What does it cost to act when nothing happens? And what does it cost to be unprepared? A cheap action, such as checking stock or asking for complete reports, can use a low minimum probability. A costly one, such as a spraying campaign, needs a higher one. That is also why a policy can have several levels, each with its own action.')}
                </P>
                <Callout kind="warning">
                    <P>
                        {i18n.t('Some chance is not enough. With a minimum probability of 10%, almost every high season raises a signal, and people soon stop reading them.')}
                    </P>
                </Callout>
            </>
        ),
    },
    'signal-policies/check-before-use': {
        title: () => i18n.t('Check a policy before you rely on it'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('The <outbreak>Outbreak detection</outbreak> scores on an evaluation show how a policy\'s signals would have matched the outbreaks that really happened in the backtest, with each split\'s thresholds taken from the data before it. Compare them with the baseline model under the same policy. If the model does not catch more outbreaks for the same false alarms, it adds little to this policy.'),
                        { outbreak: children => <ArticleLink to="outbreak-metrics">{children}</ArticleLink> },
                    )}
                </P>
                <P>
                    {i18n.t('Levels, thresholds and minimum probabilities are fixed once the policy is saved, so the signals it has raised always match its levels. Edit only changes the import codes, response actions and colours. To change a rule, create a new policy. A policy that a prediction setup or a prediction run uses, or that has raised signals, cannot be deleted.')}
                </P>
            </>
        ),
    },
    'signal-policies/in-the-app': {
        title: () => i18n.t('Signal policies in the Modeling App'),
        framed: true,
        Body: () => (
            <InTheApp>
                <P>
                    {rich(
                        i18n.t('Create and edit policies on the <signals>Signal policies</signals> page with New policy. To use one, choose it in the Signal policy field when you create a prediction setup. Every prediction run of that setup then raises pending signals for <review>review</review>. Raising signals needs chap-core 2.5 or newer, and the Outbreak detection scores need 2.6 or newer.'),
                        {
                            signals: children => <AppLink to="/signals">{children}</AppLink>,
                            review: children => <ArticleLink to="signal-review">{children}</ArticleLink>,
                        },
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('On a prediction run\'s Prediction details, switch on <b>Signal levels</b> to show the signals the run raised on the plots, with the thresholds of its policy. <b>Explore thresholds</b> hides them while it is on. A run made without a signal policy shows that no policy was recorded.'),
                    )}
                </P>
            </InTheApp>
        ),
    },
    'signal-policies/check': {
        title: () => i18n.t('Check your understanding of signal policies'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('A policy has Monitor (needs 50%) and then Respond (needs 75%). For one district and month, the probability of crossing the Monitor threshold is 90% and of crossing the Respond threshold 60%. What does Chap raise?')}
                options={[
                    {
                        label: i18n.t('A Respond signal'),
                        explanation: i18n.t('Respond needs 75% and the forecast only gives 60% for its threshold, so it does not fire.'),
                    },
                    {
                        label: i18n.t('A Monitor signal'),
                        correct: true,
                        explanation: i18n.t('Monitor is the only level that fires, so it is the most severe one reached.'),
                    },
                    {
                        label: i18n.t('Two signals, one for each level'),
                        explanation: i18n.t('Chap raises at most one signal per organisation unit and period, with the most severe level that fired.'),
                    },
                ]}
            />
        ),
    },
    'signal-policies/key-points': {
        title: () => i18n.t('Signal policies in short'),
        framed: true,
        Body: () => (
            <KeyPoints
                items={[
                    i18n.t('A level fires when the probability of crossing its threshold reaches its minimum probability.'),
                    i18n.t('Levels are ranked by their order; the most severe level that fires wins.'),
                    i18n.t('A lower minimum probability misses fewer outbreaks and raises more false alarms. Choose by the cost of each.'),
                    i18n.t('Check the policy with the Outbreak detection scores against a baseline before you rely on it.'),
                ]}
            />
        ),
    },
} satisfies Record<`signal-policies/${string}`, Explanation>;
