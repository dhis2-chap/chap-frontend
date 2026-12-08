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
    List,
    P,
    Table,
    Term,
    rich,
} from '../../blocks';
import { RankingDemo } from '../../interactive/RankingDemo/RankingDemo';
import type { Definition, Explanation } from '../types';

export const definitions = {
    'org-unit-ranking': {
        term: () => i18n.t('Org Unit Ranking'),
        definition: () => i18n.t('How well the forecast orders organisation units by cases per person, from 1 for a perfect order to 0 for no better than random.'),
        article: 'org-unit-ranking',
    },
    'incidence': {
        term: () => i18n.t('Incidence'),
        definition: () => i18n.t('Cases divided by the population, so places of different size can be compared.'),
        article: 'org-unit-ranking',
    },
} satisfies Record<string, Definition>;

export const explanations = {
    'org-unit-ranking/when-order-matters': {
        title: () => i18n.t('When the order of places is the decision'),
        Body: () => (
            <>
                <P>
                    {i18n.t('Often there is only enough for some places. Bed nets, spraying teams or extra staff go to a few districts, and the question is which ones first. For that decision you do not need the exact number of cases. You need the forecast to say which places will be hit hardest.')}
                </P>
                <P>
                    {rich(
                        i18n.t('A forecast can be far off in cases and still put the places in the right order. Scores such as <mae>MAE</mae> and <crps>CRPS</crps> would call it poor, while for this decision it does the job. Org Unit Ranking measures the order alone.'),
                        {
                            mae: children => <ArticleLink to="mae">{children}</ArticleLink>,
                            crps: children => <ArticleLink to="crps">{children}</ArticleLink>,
                        },
                    )}
                </P>
            </>
        ),
    },
    'org-unit-ranking/cases-per-person': {
        title: () => i18n.t('Why places are ranked by cases per person'),
        Body: () => (
            <>
                <P>
                    {i18n.t('A district with many people will often have the most cases without having the highest risk. Ranking by cases would mostly rank by size. Chap ranks by incidence instead, the cases divided by the population.')}
                </P>
                <Example>
                    <Table
                        head={[i18n.t('District'), i18n.t('Population'), i18n.t('Cases'), i18n.t('Per 10,000')]}
                        rows={[
                            [i18n.t('District {{name}}', { name: 'C' }), '250,000', '400', '16'],
                            [i18n.t('District {{name}}', { name: 'D' }), '80,000', '360', '45'],
                            [i18n.t('District {{name}}', { name: 'B' }), '40,000', '140', '35'],
                        ]}
                    />
                    <P>{i18n.t('District C has the most cases but the lowest risk. A person in district D is almost three times as likely to fall ill. By cases per person, district C comes last, after D and B.')}</P>
                </Example>
            </>
        ),
    },
    'org-unit-ranking/how-it-works': {
        title: () => i18n.t('How the Org Unit Ranking score works'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('For each period and <horizon>forecast horizon</horizon> in the <backtest>backtest</backtest>, Chap takes the median forecast for every organisation unit, turns forecast and reported cases into cases per person, and puts the organisation units in order twice, once by the forecast and once by what was reported. It then scores how alike the two orders are, with a standard measure called the <b>Spearman rank correlation</b>, and averages that score over the periods and horizons.'),
                        {
                            horizon: children => <Term id="forecast-horizon">{children}</Term>,
                            backtest: children => <Term id="backtest">{children}</Term>,
                        },
                    )}
                </P>
                <List
                    items={[
                        rich(i18n.t('<b>1</b> means the forecast ranked the organisation units exactly as it turned out.')),
                        rich(i18n.t('<b>0</b> means the order was no better than random.')),
                        rich(i18n.t('<b>Below 0</b> means the forecast tends to get the order backwards. At -1 it is exactly reversed, with the highest forecast where it turned out lowest.')),
                    ]}
                />
                <Figure caption={i18n.t('Change the size of every forecast and the miss in cases changes while the ranking stays at 1. Then swap two districts and see how much the score drops when the top district is mixed up with a low one.')}>
                    <RankingDemo />
                </Figure>
                <Callout kind="warning">
                    <P>
                        {i18n.t('A good ranking says nothing about the number of cases. Do not use a model that only ranks well to plan stock or staff by numbers. Also look at the bands. When the bands of several places overlap a lot, the forecast supports "these places are among the highest" rather than an exact top list.')}
                    </P>
                </Callout>
                <P>
                    {i18n.t('With only a few organisation units, a perfect order can happen by chance, so the score means more when there are many. A period where nothing varies, such as no cases anywhere, has no ranking and is left out.')}
                </P>
            </>
        ),
    },
    'org-unit-ranking/in-the-app': {
        title: () => i18n.t('Org Unit Ranking in the Modeling App'),
        framed: true,
        Body: () => (
            <InTheApp>
                <P>
                    {rich(
                        i18n.t('Org Unit Ranking is listed as "Org Unit Ranking" in the Evaluation metrics of an <evaluations>evaluation</evaluations>. Press Show all metrics if it is not among the default metrics. It is also a column on <benchmarks>Benchmarks</benchmarks> after Show all metrics. Higher is better.'),
                        {
                            evaluations: children => <AppLink to="/evaluate">{children}</AppLink>,
                            benchmarks: children => <AppLink to="/evaluate/benchmarks">{children}</AppLink>,
                        },
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('It needs Chap Core 2.8 or newer and a <datasets>dataset</datasets> with population for at least two organisation units. Without that, Org Unit Ranking is not listed at all, even under Show all metrics. Add population to the dataset and run a new evaluation. Compared with a baseline model, the number shows how much higher the ranking is than the baseline\'s.'),
                        { datasets: children => <ArticleLink to="datasets">{children}</ArticleLink> },
                    )}
                </P>
            </InTheApp>
        ),
    },
    'org-unit-ranking/check': {
        title: () => i18n.t('Check your understanding of Org Unit Ranking'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('Model A has a lower CRPS than model B, but model B has a higher Org Unit Ranking. You must choose three districts for early spraying. Which model helps more?')}
                options={[
                    {
                        label: i18n.t('Model A, because its CRPS is better'),
                        explanation: i18n.t('CRPS rewards getting the numbers right. For picking the worst places, the order matters more than the numbers.'),
                    },
                    {
                        label: i18n.t('Model B, because it orders the districts better'),
                        correct: true,
                        explanation: i18n.t('The decision is which places come first, and that is what Org Unit Ranking measures. Check that it also beats the baseline models on ranking.'),
                    },
                    {
                        label: i18n.t('Neither, because the district with the most cases should always go first'),
                        explanation: i18n.t('The most cases often just means the most people. Ranking by cases per person shows where the risk is highest.'),
                    },
                ]}
            />
        ),
    },
    'org-unit-ranking/key-points': {
        title: () => i18n.t('Org Unit Ranking in short'),
        framed: true,
        Body: () => (
            <KeyPoints
                items={[
                    i18n.t('Org Unit Ranking checks the order of places by cases per person, not the number of cases.'),
                    i18n.t('1 is a perfect order, 0 is no better than random.'),
                    i18n.t('Use it when the decision is which places to prioritise, next to the other scores.'),
                    i18n.t('It needs population data for the organisation units.'),
                ]}
            />
        ),
    },
} satisfies Record<`org-unit-ranking/${string}`, Explanation>;
