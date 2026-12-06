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
import { MissesDemo } from '../../interactive/MissesDemo/MissesDemo';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {rich(
                i18n.t('RMSE, the root mean squared error, measures how far the median forecast was off, like <mae>MAE</mae>. The difference is that big misses count much more than small ones.'),
                { mae: children => <ArticleLink to="mae">{children}</ArticleLink> },
            )}
        </Lead>

        <Section title={i18n.t('Square, average, square root')}>
            <P>
                {i18n.t('For every period and organisation unit in the backtest, take the miss of the median forecast in cases. Square each miss, take the average, then take the square root. The result is back in cases, but squaring has made the big misses weigh more.')}
            </P>
            <Formula>
                {i18n.t('RMSE = √ (average of miss × miss)')}
            </Formula>
            <Example>
                <Table
                    head={[i18n.t('Misses'), i18n.t('MAE'), i18n.t('RMSE')]}
                    rows={[
                        [i18n.t('10, 10, 10, 50'), '20', '26'],
                        [i18n.t('20, 20, 20, 20'), '20', '20'],
                    ]}
                />
                <P>
                    {i18n.t('Both rows have the same MAE. A miss of 50 is five times a miss of 10, but its square is 25 times as big, so the first row gets the higher RMSE.')}
                </P>
            </Example>
            <Figure caption={i18n.t('Five misses of 10 cases and one you can change. Drag the orange miss up and watch RMSE pull away from MAE. Set it to 10 and the two are the same.')}>
                <MissesDemo />
            </Figure>
        </Section>

        <Section title={i18n.t('Reading RMSE next to MAE')}>
            <P>
                {rich(
                    i18n.t('RMSE is <b>never below MAE</b>. The two are equal only when every miss is the same size. The bigger the gap between them, the more uneven the misses were.'),
                )}
            </P>
            <P>
                {i18n.t('Say two models both have an MAE of 20 cases. One has an RMSE of 22, the other of 40. The first misses by about the same amount every time. The second is usually close, but now and then misses badly. Which one you would rather use depends on what a bad miss costs you.')}
            </P>
        </Section>

        <Section title={i18n.t('When to prefer it')}>
            <P>
                {rich(
                    i18n.t('For early warning, one missed outbreak is often worse than many small misses in quiet weeks. RMSE takes that view, so it suits decisions where large misses are costly. For planning routine stock, MAE is the easier number to explain. To judge outbreak signals directly, see <outbreak>outbreak metrics</outbreak>.'),
                    { outbreak: children => <ArticleLink to="outbreak-metrics">{children}</ArticleLink> },
                )}
            </P>
            <Callout kind="warning">
                <P>
                    {i18n.t('Because squares grow fast, a single district or week with a very large count can decide the RMSE of a whole evaluation. RMSE is in cases, so large districts weigh more too. If RMSE looks bad, open the plots to find where the big misses were before you blame the model.')}
                </P>
            </Callout>
            <P>
                {rich(
                    i18n.t('Like MAE, RMSE looks only at the median and ignores the bands. Use <crps>CRPS</crps> to score the whole forecast, and compare with a <baseline>baseline model</baseline> on the same data.'),
                    {
                        crps: children => <ArticleLink to="crps">{children}</ArticleLink>,
                        baseline: children => <ArticleLink to="baseline-models">{children}</ArticleLink>,
                    },
                )}
            </P>
        </Section>

        <InTheApp>
            <P>
                {rich(
                    i18n.t('RMSE is one of the default metrics in the <b>Evaluation metrics</b> card of an <evaluations>evaluation</evaluations> and in benchmark tables. By default it comes right after MAE, so you can read the two together. Lower is better.'),
                    { evaluations: children => <AppLink to="/evaluate">{children}</AppLink> },
                )}
            </P>
        </InTheApp>

        <Check
            question={i18n.t('Model A has an MAE of 20 and an RMSE of 22. Model B has an MAE of 20 and an RMSE of 40. What is the difference?')}
            options={[
                {
                    label: i18n.t('Model B made a few large misses, model A misses by about the same amount each time'),
                    correct: true,
                    explanation: i18n.t('Same average miss, but B\'s misses are much more uneven. A big gap between RMSE and MAE means some misses were large.'),
                },
                {
                    label: i18n.t('Model B is twice as far off on average'),
                    explanation: i18n.t('The average miss is the MAE, and it is 20 for both.'),
                },
                {
                    label: i18n.t('Model B\'s bands are too narrow'),
                    explanation: i18n.t('RMSE looks only at the median. It says nothing about the bands. Check coverage for that.'),
                },
            ]}
        />

        <KeyPoints
            items={[
                i18n.t('RMSE is the miss of the median in cases, with big misses counted more. Lower is better.'),
                i18n.t('It is never below MAE. The gap tells you how uneven the misses were.'),
                i18n.t('Prefer it when one large miss costs more than many small ones, such as missing an outbreak.'),
                i18n.t('A few extreme weeks or large districts can dominate it, so check the plots.'),
            ]}
        />
    </>
);

export const article: LearnArticle = {
    id: 'rmse',
    topic: 'metrics',
    order: 4,
    title: () => i18n.t('RMSE'),
    summary: () => i18n.t('How far the median forecast was off, in cases, with big misses counted more than small ones.'),
    keywords: () => [i18n.t('root mean squared error'), i18n.t('error'), i18n.t('big misses')],
    terms: [
        {
            term: () => i18n.t('RMSE (root mean squared error)'),
            definition: () => i18n.t('The square root of the average squared miss of the median forecast, in cases. Big misses count more than in MAE.'),
        },
    ],
    related: ['mae', 'crps', 'metrics', 'outbreak-metrics'],
    Content,
};
