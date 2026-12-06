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
    List,
    P,
    Section,
    rich,
} from '../../blocks';
import { SignalReviewDemo } from '../../interactive/SignalReviewDemo/SignalReviewDemo';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('Every signal Chap raises starts as pending. A person looks at the evidence and approves or declines it. The model informs; people decide.')}
        </Lead>

        <Section title={i18n.t('Where signals come from')}>
            <P>
                {rich(
                    i18n.t('When a prediction setup has a <policy>signal policy</policy>, every prediction run raises <b>pending</b> signals as soon as it finishes, one for each organisation unit and period where a level fired. A run without a policy raises none.'),
                    { policy: children => <ArticleLink to="signal-policies">{children}</ArticleLink> },
                )}
            </P>
            <P>
                {i18n.t('On the run\'s Prediction details, a Signal review box counts the signals awaiting review and has a Review signals button that opens the review page.')}
            </P>
        </Section>

        <Section title={i18n.t('The review page')}>
            <P>
                {rich(
                    i18n.t('The page has one row per organisation unit. Its signals are listed by period with their level, and they are reviewed together, because they come from the same forecast. A row has <b>Approve</b> and <b>Decline</b> while it has pending signals, and <b>Reset to pending</b> once it has been decided. Reviewed by shows the DHIS2 user who decided.'),
                )}
            </P>
            <P>
                {i18n.t('To decide on many at once, tick the rows and use Approve selected or Decline selected. Select by level ticks every organisation unit whose most severe pending signal has that level. Only pending signals can be selected, so a bulk decision never overturns an earlier one.')}
            </P>
            <Figure caption={i18n.t('Three made-up districts with pending signals. Approve or decline a district and watch the status, the reviewer and the count change. Reset to pending puts it back in the queue.')}>
                <SignalReviewDemo />
            </Figure>
        </Section>

        <Section title={i18n.t('What to look at before you decide')}>
            <P>
                {i18n.t('Expand a row to see the evidence for that organisation unit. It shows the response action of each level that fired and the forecast chart with the policy\'s thresholds. Ask yourself these questions.')}
            </P>
            <List
                items={[
                    i18n.t('How far does the band lie above the threshold? A median just over the line is a weaker case than a whole band above it.'),
                    i18n.t('Does the threshold look right for this place? A short or patchy history can put it too low.'),
                    i18n.t('Do you know something the model does not? A reporting backlog, a change in testing or a campaign already under way can all move the numbers.'),
                    i18n.t('Is the response action proportionate to what the forecast shows?'),
                ]}
            />
            <P>
                {rich(
                    i18n.t('Above the table, the policy\'s <b>track record</b> shows how well its signals matched observed outbreaks when the model was evaluated on past data, across all splits and organisation units. These are the <outbreak>Outbreak detection</outbreak> scores, with a link to the evaluation. A policy that often missed outbreaks or raised false alarms in the past calls for a closer look now.'),
                    { outbreak: children => <ArticleLink to="outbreak-metrics">{children}</ArticleLink> },
                )}
            </P>
        </Section>

        <Section title={i18n.t('What approve and decline mean')}>
            <P>
                {rich(
                    i18n.t('<b>Approve</b> records that a signal is cleared for dissemination. <b>Decline</b> records that it was looked at and deliberately not released, so it does not come back to the queue. Reset to pending undoes either and clears the reviewer.'),
                )}
            </P>
            <P>
                {rich(
                    i18n.t('Neither says whether the outbreak was real, and the app does not record that yet. Compare with the cases reported afterwards. The <monitoring>monitoring</monitoring> of the prediction setup shows how accurate its forecasts have been, and the <outbreak>Outbreak detection</outbreak> scores show how the policy did on past data.'),
                    {
                        monitoring: children => <ArticleLink to="monitoring">{children}</ArticleLink>,
                        outbreak: children => <ArticleLink to="outbreak-metrics">{children}</ArticleLink>,
                    },
                )}
            </P>
            <Callout kind="warning">
                <P>
                    {rich(
                        i18n.t('Importing signal outputs to DHIS2 is a separate step on the Import prediction page (see <import>importing predictions</import>). The outbreak indicator written there is worked out from the policy and the forecast for each organisation unit and period that has a threshold; it does not wait for the review. Agree in your team whether you import before or after the review.'),
                        { import: children => <ArticleLink to="importing-predictions">{children}</ArticleLink> },
                    )}
                </P>
            </Callout>
        </Section>

        <InTheApp>
            <P>
                {rich(
                    i18n.t('Under <predict>Predict</predict>, open a prediction setup that has a signal policy, then a prediction run. The Signal review box on Prediction details leads to the Review signals page. Signals need Chap Core 2.5 or newer.'),
                    { predict: children => <AppLink to="/predictions">{children}</AppLink> },
                )}
            </P>
        </InTheApp>

        <Check
            question={i18n.t('A district has a Respond signal, but you know that last month\'s numbers include a backlog of reports from earlier months. What should you do?')}
            options={[
                {
                    label: i18n.t('Approve it, the model has seen the data'),
                    explanation: i18n.t('The model saw the inflated numbers but not the reason for them. The review is there for exactly this kind of local knowledge.'),
                },
                {
                    label: i18n.t('Decline it, and look at the forecast again after the data is corrected'),
                    correct: true,
                    explanation: i18n.t('You decide, the model informs. A declined signal stays on record, and a new run on corrected data raises new signals if they are still warranted.'),
                },
                {
                    label: i18n.t('Edit the signal policy so the signal goes away'),
                    explanation: i18n.t('The problem is the data, not the policy. And a saved policy\'s thresholds cannot be changed; you would need a new policy.'),
                },
            ]}
        />

        <KeyPoints
            items={[
                i18n.t('Every signal starts as pending; a person approves or declines it.'),
                i18n.t('Look at the evidence and the policy\'s track record, and add what you know about the place.'),
                i18n.t('Approve clears a signal for dissemination. It does not confirm an outbreak.'),
                i18n.t('Importing signal outputs to DHIS2 does not check the review yet, so agree whether you import before or after it.'),
            ]}
        />
    </>
);

export const article: LearnArticle = {
    id: 'signal-review',
    topic: 'signals',
    order: 3,
    title: () => i18n.t('Signal review'),
    summary: () => i18n.t('Every signal starts as pending until a person approves or declines it. What to look at, and what the decisions mean.'),
    keywords: () => [
        i18n.t('approve'),
        i18n.t('decline'),
        i18n.t('pending'),
        i18n.t('review signals'),
        i18n.t('alert'),
        i18n.t('dissemination'),
    ],
    terms: [
        {
            term: () => i18n.t('Signal'),
            definition: () => i18n.t('A notice that a forecast for one organisation unit and period reached a level of a signal policy. Chap Core calls it an alert.'),
        },
        {
            term: () => i18n.t('Signal review'),
            definition: () => i18n.t('The step where a person approves or declines each pending signal.'),
        },
    ],
    related: ['signal-policies', 'thresholds', 'outbreak-metrics', 'importing-predictions'],
    Content,
};
