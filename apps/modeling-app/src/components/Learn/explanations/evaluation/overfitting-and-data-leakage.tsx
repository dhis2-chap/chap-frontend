import i18n from '@dhis2/d2-i18n';
import {
    AppLink,
    ArticleLink,
    Callout,
    Check,
    Figure,
    InTheApp,
    KeyPoints,
    List,
    P,
    SubSection,
    rich,
} from '../../blocks';
import { OverfittingDemo } from '../../interactive/OverfittingDemo/OverfittingDemo';
import type { Definition, Explanation } from '../types';

export const definitions = {
    'overfitting': {
        term: () => i18n.t('Overfitting'),
        definition: () => i18n.t('When a model fits the data it learned from well, noise included, and forecasts new data badly.'),
        article: 'overfitting-and-data-leakage',
    },
    'data-leakage': {
        term: () => i18n.t('Data leakage'),
        definition: () => i18n.t('When a model has seen information from the periods it is tested on, so its score looks better than it is.'),
        article: 'overfitting-and-data-leakage',
    },
    'look-ahead': {
        term: () => i18n.t('Look-ahead'),
        definition: () => i18n.t('Using information that would not be known yet at the time of the forecast, such as the observed weather of the forecast periods.'),
        article: 'overfitting-and-data-leakage',
    },
} satisfies Record<string, Definition>;

export const explanations = {
    'overfitting-and-data-leakage/overfitting': {
        title: () => i18n.t('Overfitting'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Past data holds a pattern, such as the season or the effect of rainfall, and noise, such as a late report or a one-off cluster of cases. A flexible model can learn the noise as well as the pattern. It then fits the data it learned from very well and forecasts new periods badly, because the noise does not repeat.')}
                </P>
                <P>
                    {rich(
                        i18n.t('A model gets more flexible the more <covariates>inputs</covariates> it has, such as rainfall, temperature and how many earlier months it looks back at, and the more settings it can tune. Little data makes it worse. Short histories and small organisation units with few cases have more noise and less pattern to learn from.'),
                        { covariates: children => <ArticleLink to="covariates">{children}</ArticleLink> },
                    )}
                </P>
                <Figure caption={i18n.t('Twelve made-up training months of cases against rainfall. Raise the complexity and the curve fits the training months ever better. Then show the new months. Their miss falls to its smallest at a middling complexity, then rises as the curve starts to follow the noise.')}>
                    <OverfittingDemo />
                </Figure>
                <P>
                    {rich(
                        i18n.t('A <backtest>backtest</backtest> catches a model that overfits its training data, because it scores the model only on periods it did not learn from. How well a model fits its own training data tells you little.'),
                        { backtest: children => <ArticleLink to="backtests">{children}</ArticleLink> },
                    )}
                </P>
                <SubSection title={i18n.t('Choosing can overfit too')}>
                    <P>
                        {rich(
                            i18n.t('A backtest can still be fooled. Trying many configurations and keeping the best one can fit the choice to the test periods. When Chap tunes a configuration, it scores the candidates on the training periods only, and then evaluates the winner on the backtest splits. Picking the best of many evaluations has the same risk, which <selection>selection bias</selection> explains. So does a backtest whose splits cover only a short or unusual stretch of time.'),
                            { selection: children => <ArticleLink to="selection-bias">{children}</ArticleLink> },
                        )}
                    </P>
                </SubSection>
            </>
        ),
    },
    'overfitting-and-data-leakage/data-leakage': {
        title: () => i18n.t('Data leakage'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Data leakage means the model had information during the test that it will not have when it forecasts for real. The score looks better than the model is, and the disappointment only comes once it is in use. These are common forms of leakage.')}
                </P>
                <List
                    items={[
                        i18n.t('Testing on randomly chosen periods instead of later ones. The model has then seen the periods around the test, before and after.'),
                        i18n.t('Giving the model the weather that was really observed in the forecast periods. When you forecast for real, that weather is not known yet.'),
                        i18n.t('Covariates that are only known after the period, or that are made from the cases themselves. For example, cases per 1,000 people worked out from the same case numbers the model forecasts.'),
                        i18n.t('Changing the model, its covariates or the backtest parameters after looking at the scores, until the scores look good.'),
                        i18n.t('Cleaning or filling in the data with the whole series, such as filling a missing month with an average that includes later years.'),
                    ]}
                />
                <SubSection title={i18n.t('How Chap keeps a backtest clean')}>
                    <List
                        items={[
                            i18n.t('Every split forecasts periods that come after the ones the model learns from.'),
                            i18n.t('The cases of the forecast periods are never given to the model.'),
                            i18n.t('The weather for the forecast periods comes from a future-weather provider that only sees the data up to the now-point.'),
                            i18n.t('Tuning scores configurations on the training periods only.'),
                        ]}
                    />
                    <P>
                        {rich(
                            i18n.t('The one exception is the <b>Observed weather</b> provider, which looks ahead on purpose. The app warns when you choose it, and Chap Core will not make predictions from an evaluation that used it. See <parameters>backtest parameters</parameters>.'),
                            { parameters: children => <ArticleLink to="backtest-parameters">{children}</ArticleLink> },
                        )}
                    </P>
                </SubSection>
                <Callout kind="warning" title={i18n.t('Leaks Chap cannot see')}>
                    <P>
                        {i18n.t('Chap cannot tell how your data was made. If a covariate is recorded after the fact, the backtest leaks without warning. Also, a backtest reads the data as it is today, after late reports came in. When you forecast for real, the latest periods are often still incomplete.')}
                    </P>
                </Callout>
            </>
        ),
    },
    'overfitting-and-data-leakage/how-to-spot': {
        title: () => i18n.t('How to spot overfitting and data leakage'),
        Body: () => (
            <List
                items={[
                    rich(
                        i18n.t('<b>Too good to be true.</b> A model that beats the <baselines>baselines</baselines> by far more than you would expect, or a band that is narrow and still almost always right, deserves a second look.'),
                        { baselines: children => <ArticleLink to="baseline-models">{children}</ArticleLink> },
                    ),
                    rich(i18n.t('<b>Check the provider.</b> Scores from an evaluation with Observed weather are not comparable with scores from one that forecasts the weather.')),
                    rich(i18n.t('<b>Simpler does as well.</b> If a model with far fewer covariates scores about the same, prefer it. The extra covariates may only be fitting noise.')),
                    rich(
                        i18n.t('<b>A gap after going live.</b> Once a prediction setup runs, <monitoring>monitoring</monitoring> scores its forecasts against what was then reported. If they score far worse than the evaluation did, suspect overfitting or leakage, or a change in the situation.'),
                        { monitoring: children => <ArticleLink to="monitoring">{children}</ArticleLink> },
                    ),
                ]}
            />
        ),
    },
    'overfitting-and-data-leakage/in-the-app': {
        title: () => i18n.t('Overfitting and data leakage in the Modeling App'),
        framed: true,
        Body: () => (
            <InTheApp>
                <P>
                    {rich(
                        i18n.t('Choose the future-weather provider under Backtest parameters in <new>New evaluation</new>. When you choose Observed weather, the app warns that its scores are not comparable to production performance and that it cannot be used for future predictions.'),
                        { new: children => <AppLink to="/evaluate/from-dataset">{children}</AppLink> },
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('On a prediction setup, under <predictions>Predict</predictions>, the <b>Model performance monitoring</b> chart shows the Evaluation splits and Evaluation average next to the Prediction runs, so you can see whether the model does as well in use as in its evaluation. It needs Chap Core 2.6 or newer.'),
                        { predictions: children => <AppLink to="/predictions">{children}</AppLink> },
                    )}
                </P>
            </InTheApp>
        ),
    },
    'overfitting-and-data-leakage/check-overfitting': {
        title: () => i18n.t('Check your understanding of overfitting'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('A model with twelve covariates beat the baseline by far in its evaluation. In its first months of use, its forecasts are worse than the baseline\'s. What is the likeliest explanation?')}
                options={[
                    {
                        label: i18n.t('The baseline got lucky in those months'),
                        explanation: i18n.t('Possible, but a few lucky months for a simple rule explain less than a big drop for the model. Look at the model first.'),
                    },
                    {
                        label: i18n.t('The model overfitted, or its evaluation leaked'),
                        correct: true,
                        explanation: i18n.t('Many covariates make it easy to fit noise. Picking the best of many evaluations, a short backtest or a leak can each make the evaluation look better than real use. Check the provider and the covariates, and compare with a simpler model.'),
                    },
                    {
                        label: i18n.t('Monitoring is less reliable than the evaluation, so trust the evaluation'),
                        explanation: i18n.t('Monitoring scores real forecasts against what was then reported. A backtest describes the past, and it is the backtest that may have been too kind.'),
                    },
                ]}
            />
        ),
    },
    'overfitting-and-data-leakage/check-leakage': {
        title: () => i18n.t('Check your understanding of data leakage'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('Before an evaluation, someone fills each missing month with the average of all years of that month, including later years. Is that a problem?')}
                options={[
                    {
                        label: i18n.t('No, filling in gaps always helps the model'),
                        explanation: i18n.t('Filling gaps can help, but not with numbers from after the now-point.'),
                    },
                    {
                        label: i18n.t('Yes, the filled months carry information from the future'),
                        correct: true,
                        explanation: i18n.t('The model then learns from later years at splits where they should be hidden. That is data leakage.'),
                    },
                    {
                        label: i18n.t('Only if the Observed weather provider is used'),
                        explanation: i18n.t('The provider only decides the weather for the forecast periods. This leak is in the data itself.'),
                    },
                ]}
            />
        ),
    },
    'overfitting-and-data-leakage/key-points': {
        title: () => i18n.t('Overfitting and data leakage in short'),
        framed: true,
        Body: () => (
            <KeyPoints
                items={[
                    i18n.t('Overfitting is fitting the training data well and new data badly. More complexity and less data make it likelier.'),
                    i18n.t('Data leakage is the model seeing what it could not know when forecasting, so its score is too good.'),
                    i18n.t('Chap backtests keep strict time order. Observed weather is the one deliberate exception.'),
                    i18n.t('Be wary of scores that are too good, and compare the evaluation with monitoring once the model is in use.'),
                ]}
            />
        ),
    },
} satisfies Record<`overfitting-and-data-leakage/${string}`, Explanation>;
