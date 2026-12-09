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
    P,
    Table,
    rich,
} from '../../blocks';
import { MissesDemo } from '../../interactive/MissesDemo/MissesDemo';
import type { Definition, Explanation } from '../types';

export const definitions = {
    rmse: {
        term: () => i18n.t('RMSE (root mean squared error)'),
        definition: () => i18n.t('How far the median forecast was off, in cases, like MAE, but big misses count extra.'),
        article: 'rmse',
    },
} satisfies Record<string, Definition>;

export const explanations = {
    'rmse/calculation': {
        title: () => i18n.t('How RMSE is calculated'),
        Body: () => (
            <>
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
            </>
        ),
    },
    'rmse/next-to-mae': {
        title: () => i18n.t('Reading RMSE next to MAE'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('RMSE is <b>never below MAE</b>. The two are equal only when every miss is the same size. The bigger the gap between them, the more uneven the misses were.'),
                    )}
                </P>
                <P>
                    {i18n.t('Say two models both have an MAE of 20 cases. One has an RMSE of 22, the other of 40. The first misses by about the same amount every time. The second is usually close, but now and then misses badly. Which one you would rather use depends on what a bad miss costs you.')}
                </P>
            </>
        ),
    },
    'rmse/when-to-prefer': {
        title: () => i18n.t('When to prefer RMSE'),
        Body: () => (
            <>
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
            </>
        ),
    },
    'rmse/in-the-app': {
        title: () => i18n.t('RMSE in the Modeling App'),
        framed: true,
        Body: () => (
            <InTheApp>
                <P>
                    {rich(
                        i18n.t('RMSE is one of the default metrics in the <b>Evaluation metrics</b> widget of an <evaluations>evaluation</evaluations> and in benchmark tables. By default it comes right after MAE, so you can read the two together. Lower is better.'),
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
    'rmse/check': {
        title: () => i18n.t('Check your understanding of RMSE'),
        framed: true,
        Body: () => (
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
        ),
    },
    'rmse/key-points': {
        title: () => i18n.t('RMSE in short'),
        framed: true,
        Body: () => (
            <KeyPoints
                items={[
                    i18n.t('RMSE is the miss of the median in cases, with big misses counted more. Lower is better.'),
                    i18n.t('It is never below MAE. The gap tells you how uneven the misses were.'),
                    i18n.t('Prefer it when one large miss costs more than many small ones, such as missing an outbreak.'),
                    i18n.t('A few extreme weeks or large districts can dominate it, so check the plots.'),
                ]}
            />
        ),
    },
} satisfies Record<`rmse/${string}`, Explanation>;
