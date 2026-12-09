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
    rich,
} from '../../blocks';
import { ExceedanceDots } from '../../interactive/ExceedanceDots/ExceedanceDots';
import { ThresholdDemo } from '../../interactive/ThresholdDemo/ThresholdDemo';
import type { Definition, Explanation } from '../types';

export const definitions = {
    'threshold': {
        term: () => i18n.t('Threshold'),
        definition: () => i18n.t('The number of cases above which a month or week counts as unusually high for that place, computed from the same month or week in earlier years.'),
        article: 'thresholds',
    },
    'endemic-channel': {
        term: () => i18n.t('Endemic channel'),
        definition: () => i18n.t('The band between the 25th and 75th percentile of past years for the same month or week, the cases that are expected for the season.'),
        article: 'thresholds',
    },
    'exceedance-probability': {
        term: () => i18n.t('Exceedance probability'),
        definition: () => i18n.t('The share of a forecast\'s possible values that lie above the threshold.'),
        article: 'thresholds',
    },
} satisfies Record<string, Definition>;

export const explanations = {
    'thresholds/seasonal': {
        title: () => i18n.t('Why the threshold follows the season'),
        Body: () => (
            <>
                <P>
                    {i18n.t('A hundred malaria cases in a month can be normal in the rainy season and alarming in the dry season. One number for the whole year would either ring all through the high season or stay quiet in the low season.')}
                </P>
                <P>
                    {rich(
                        i18n.t('So Chap computes one threshold for <b>each calendar month</b> (or each week, for weekly data) and for <b>each organisation unit</b>, from the history in the dataset. Every forecast period is then measured against the threshold for its own month or week.'),
                    )}
                </P>
                <P>
                    {i18n.t('For a prediction run, the history is the data the run was trained on, from the training start period of its setup to the last training period. With the percentile strategy, if that data covers fewer years than Baseline years asks for, Chap uses the years it has. A short history gives a less reliable line.')}
                </P>
            </>
        ),
    },
    'thresholds/strategies': {
        title: () => i18n.t('Two ways to draw the outbreak threshold'),
        Body: () => (
            <>
                <P>
                    {i18n.t('chap-core offers two threshold strategies. Both look at the same month in earlier years; they differ in how they summarise those years.')}
                </P>
                <SubSection title={i18n.t('Seasonal percentile (WHO)')}>
                    <P>
                        {rich(
                            i18n.t('Takes a percentile of the cases reported in the same month of the <b>baseline years</b>. The default is the 75th percentile over the 5 most recent complete years, the endemic channel practice used in malaria surveillance. The 75th percentile is the value that three out of four past years stayed at or below.'),
                        )}
                    </P>
                    <P>
                        {i18n.t('Baseline years counts back from the last complete year. A year that is still in progress is left out, so an outbreak happening now cannot raise its own threshold. If you leave Baseline years empty, the form shows All history and Chap uses every year, the one in progress included. Seasonal mean + k*std always uses every year.')}
                    </P>
                    <Example title={i18n.t('Made-up dates')}>
                        <P>
                            {i18n.t('With 5 baseline years and data up to March 2026, Chap uses 2021 to 2025. The year 2026 is left out because it is not complete. With All history, 2026 is used too.')}
                        </P>
                    </Example>
                    <P>
                        {rich(
                            i18n.t('The <b>endemic channel</b> is the band between the 25th and the 75th percentile. Inside it, cases are as expected for the season. Above its upper line, cases are higher than in most past years.'),
                        )}
                    </P>
                </SubSection>
                <SubSection title={i18n.t('Seasonal mean + k*std')}>
                    <P>
                        {rich(
                            i18n.t('Takes the average of the same month in all years of the dataset and adds k standard deviations, a measure of how much the years differ. The default is <b>2 SD above the mean</b>. This strategy has no baseline years; it always uses all history.'),
                        )}
                    </P>
                    <P>
                        {i18n.t('One epidemic year lifts this line much more than a percentile.')}
                    </P>
                    <Example title={i18n.t('Made-up numbers')}>
                        <P>
                            {i18n.t('Four Junes had 80, 90, 95 and 100 cases, and one epidemic June had 600. Mean + 2 SD puts the June threshold near 650, far above every normal June. The 75th percentile stays at 100.')}
                        </P>
                    </Example>
                    <P>
                        {i18n.t('That is why the percentile strategy is often the safer choice.')}
                    </P>
                </SubSection>
                <Figure caption={i18n.t('Made-up monthly cases for one district. Year 2 had an epidemic from May to August. Switch to mean + k*std and see the line jump in those months. With the percentile, try 3 baseline years to leave the epidemic year out, or the 90th percentile to see it matter again.')}>
                    <ThresholdDemo />
                </Figure>
                <Callout kind="warning">
                    <P>
                        {i18n.t('The threshold is only as good as the history behind it. Past epidemics in the baseline raise the bar, and gaps or a change in reporting can move it. Look at the line on a few organisation units before you trust the signals it produces.')}
                    </P>
                </Callout>
            </>
        ),
    },
    'thresholds/probability': {
        title: () => i18n.t('From forecast to probability'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('A Chap forecast is not one number but many possible values (see <bands>forecasts and bands</bands>). The <b>exceedance probability</b> is the share of those possible values that lie above the threshold.'),
                        { bands: children => <ArticleLink to="forecasts-and-bands">{children}</ArticleLink> },
                    )}
                </P>
                <Figure caption={i18n.t('Move the threshold and count the possible values above it. The numbers are made up.')}>
                    <ExceedanceDots />
                </Figure>
                <P>
                    {i18n.t('When the median forecast sits right on the threshold, the probability is about 50%. The further the band lies above the line, the closer the probability gets to 100%.')}
                </P>
                <P>
                    {rich(
                        i18n.t('A <policies>signal policy</policies> then decides how high this probability must be before Chap raises a signal.'),
                        { policies: children => <ArticleLink to="signal-policies">{children}</ArticleLink> },
                    )}
                </P>
            </>
        ),
    },
    'thresholds/no-threshold': {
        title: () => i18n.t('When there is no threshold'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Where an organisation unit has too little history for a month, Chap cannot compute a threshold for it, and no signal can be raised there. Mean + k*std, for example, needs at least two years of the same month in that organisation unit, because one year has no spread to measure.')}
                </P>
                <P>
                    {i18n.t('The app shows these places as Unavailable when you explore thresholds, and as "Endemic threshold unavailable" when you adjust the signal output of an import.')}
                </P>
                <Callout kind="warning">
                    <P>
                        {i18n.t('A percentile with baseline years can fail for the whole dataset at once. Chap counts the baseline years back from the last complete year of the dataset, and when no data falls in that window, for example in a dataset that covers only part of one year, it cannot compute any threshold. The explorer then shows Unable to calculate thresholds, and a prediction run whose signal policy has such a level is marked Failed. Its forecast is saved, but no signals are raised.')}
                    </P>
                </Callout>
            </>
        ),
    },
    'thresholds/in-the-app': {
        title: () => i18n.t('Thresholds in the Modeling App'),
        framed: true,
        Body: () => (
            <InTheApp>
                <P>
                    {rich(
                        i18n.t('Open a prediction run from a setup under <predict>Predict</predict>. On Prediction details, switch on <b>Explore thresholds</b> to try other settings on the real forecast.'),
                        { predict: children => <AppLink to="/predictions">{children}</AppLink> },
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('Pick a <b>Threshold strategy</b> and its settings, then Apply. The names differ a little from the signal policy form. SD above mean is called Standard deviations above mean here, and instead of one Percentile (%) you set a Lower percentile (%) and an Upper percentile (%). The upper one is the threshold.'),
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('Under <b>Minimum outbreak probability</b>, choose how likely crossing the threshold must be before a place counts. Then watch <b>Organisation units exceeding threshold</b> and <b>Periods exceeding threshold</b> change, and open a few plots to check that the <b>Endemic threshold</b> line looks sensible for those places. With the percentile strategy, the plots also show the <b>Endemic channel</b> between the lower and the upper percentile.'),
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('Exploring changes nothing that is stored. To make a threshold raise signals, choose it as the Strategy of a level on the <signals>Signal policies</signals> page.'),
                        { signals: children => <AppLink to="/signals">{children}</AppLink> },
                    )}
                </P>
            </InTheApp>
        ),
    },
    'thresholds/check-strategies': {
        title: () => i18n.t('Check your understanding of threshold strategies'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('Your district had a large epidemic five years ago. Which threshold does that epidemic lift the most?')}
                options={[
                    {
                        label: i18n.t('Mean + 2 SD'),
                        correct: true,
                        explanation: i18n.t('It uses all history, and one extreme year makes the standard deviation large, so the line rises far above normal years.'),
                    },
                    {
                        label: i18n.t('75th percentile, 5 baseline years'),
                        explanation: i18n.t('The epidemic year is in the window, but a percentile only moves a little when one year is extreme.'),
                    },
                    {
                        label: i18n.t('75th percentile, 3 baseline years'),
                        explanation: i18n.t('The last three complete years do not include the epidemic, so it has no effect at all.'),
                    },
                ]}
            />
        ),
    },
    'thresholds/check-probability': {
        title: () => i18n.t('Check your understanding of exceedance probability'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('The median forecast for next month is 120 cases and the threshold is 100. What is the probability of exceeding the threshold?')}
                options={[
                    {
                        label: i18n.t('100%, because the forecast is above the threshold'),
                        explanation: i18n.t('The median is only the middle value. Part of the band can still lie below the threshold.'),
                    },
                    {
                        label: i18n.t('More than 50%'),
                        correct: true,
                        explanation: i18n.t('More than half of the possible values lie above 100. How much more depends on how wide the band is.'),
                    },
                    {
                        label: i18n.t('20%, the distance between the two'),
                        explanation: i18n.t('The probability is a share of the possible values, not the gap between median and threshold.'),
                    },
                ]}
            />
        ),
    },
    'thresholds/key-points': {
        title: () => i18n.t('Thresholds in short'),
        framed: true,
        Body: () => (
            <KeyPoints
                items={[
                    i18n.t('A threshold is set per month or week and per organisation unit, from earlier years in the dataset.'),
                    i18n.t('Check the threshold on a few organisation units with Explore thresholds before you use it in a signal policy.'),
                    i18n.t('One past epidemic lifts mean + k*std much more than a percentile.'),
                    i18n.t('The exceedance probability is the share of the forecast above the threshold.'),
                ]}
            />
        ),
    },
} satisfies Record<`thresholds/${string}`, Explanation>;
