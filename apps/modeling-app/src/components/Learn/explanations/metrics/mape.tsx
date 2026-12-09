import i18n from '@dhis2/d2-i18n';
import {
    AppLink,
    ArticleLink,
    Callout,
    Check,
    Example,
    Formula,
    InTheApp,
    KeyPoints,
    P,
    Table,
    rich,
} from '../../blocks';
import type { Definition, Explanation } from '../types';

export const definitions = {
    mape: {
        term: () => i18n.t('MAPE (mean absolute percentage error)'),
        definition: () => i18n.t('The average miss of the median forecast as a percentage of the reported value. Periods with zero reported cases are left out.'),
        article: 'mape',
    },
} satisfies Record<string, Definition>;

export const explanations = {
    'mape/calculation': {
        title: () => i18n.t('How MAPE is calculated'),
        Body: () => (
            <>
                <P>
                    {i18n.t('For every period and organisation unit in the backtest, divide the cases the median forecast was off by the cases that were reported, and multiply by 100. MAPE is the average of those percentages.')}
                </P>
                <Formula>
                    {i18n.t('MAPE = average of (miss ÷ reported × 100)')}
                </Formula>
                <Example>
                    <P>{i18n.t('The median forecast said 120 and 160 was reported. 40 off out of 160 is 25%.')}</P>
                </Example>
                <P>
                    {i18n.t('A percentage helps when places differ in size. 30 cases off is a lot in a district with 50 cases a week, and very little in one with 2000. MAPE puts both on the same footing.')}
                </P>
            </>
        ),
    },
    'mape/quiet-weeks': {
        title: () => i18n.t('MAPE in quiet weeks and zero weeks'),
        Body: () => (
            <>
                <P>
                    {rich(
                        i18n.t('A period with <b>zero reported cases</b> cannot be divided by. Chap leaves such periods out of MAPE completely. They do not count as 0% or as 100%, they are not counted at all, even if the forecast was far off.'),
                    )}
                </P>
                <P>
                    {i18n.t('Periods with only a few cases have the opposite problem. A small miss becomes a large percentage, and every period counts the same in the average, so a few quiet weeks can outweigh the peak of the season.')}
                </P>
                <Example>
                    <Table
                        head={[i18n.t('Week'), i18n.t('Median forecast'), i18n.t('Reported'), i18n.t('Percentage error')]}
                        rows={[
                            [i18n.t('Busy week'), '380', '400', '5%'],
                            [i18n.t('Quiet week'), '45', '25', '80%'],
                            [i18n.t('Zero week'), '20', '0', i18n.t('Left out')],
                        ]}
                    />
                    <P>
                        {i18n.t('MAPE = (5 + 80) ÷ 2 ≈ 43%. The quiet week decides the score, and the miss of 20 cases in the zero week is not seen at all.')}
                    </P>
                </Example>
            </>
        ),
    },
    'mape/too-high': {
        title: () => i18n.t('In MAPE, too high costs more than too low'),
        Body: () => (
            <>
                <P>
                    {i18n.t('A forecast cannot be below zero, so a forecast that is too low can be at most 100% off. A forecast that is too high has no limit. If 100 cases were reported, a forecast of 0 is 100% off, but a forecast of 300 is 200% off.')}
                </P>
                <P>
                    {i18n.t('So MAPE tends to favour models that forecast on the low side. For early warning that is the wrong way round, since missing a rise is usually the more costly mistake.')}
                </P>
                <Callout kind="warning">
                    <P>
                        {rich(
                            i18n.t('In districts with many quiet or zero weeks, MAPE can be misleading. Prefer <mae>MAE</mae> or <crps>CRPS</crps> there, and compare every model with a <baseline>baseline model</baseline> on the same data.'),
                            {
                                mae: children => <ArticleLink to="mae">{children}</ArticleLink>,
                                crps: children => <ArticleLink to="crps">{children}</ArticleLink>,
                                baseline: children => <ArticleLink to="baseline-models">{children}</ArticleLink>,
                            },
                        )}
                    </P>
                </Callout>
                <P>
                    {i18n.t('Like MAE and RMSE, MAPE looks only at the median and ignores the bands.')}
                </P>
            </>
        ),
    },
    'mape/in-the-app': {
        title: () => i18n.t('MAPE in the Modeling App'),
        framed: true,
        Body: () => (
            <InTheApp>
                <P>
                    {rich(
                        i18n.t('MAPE is one of the default metrics in the <b>Evaluation metrics</b> widget of an <evaluations>evaluation</evaluations> and in benchmark tables. Its score is the only one shown in percent. Lower is better.'),
                        { evaluations: children => <AppLink to="/evaluate">{children}</AppLink> },
                    )}
                </P>
                <P>
                    {rich(
                        i18n.t('Do not mix the score up with the number next to it, such as +20% vs 35. That percentage says how much better or worse the model did than a baseline model. See <compare>the number next to each score</compare>.'),
                        { compare: children => <ArticleLink to="metrics" section="metrics/compared-with-baseline">{children}</ArticleLink> },
                    )}
                </P>
            </InTheApp>
        ),
    },
    'mape/check': {
        title: () => i18n.t('Check your understanding of MAPE'),
        framed: true,
        Body: () => (
            <Check
                question={i18n.t('A district has many weeks with zero reported cases. What happens to those weeks in MAPE?')}
                options={[
                    {
                        label: i18n.t('They count as 0%, so MAPE looks better'),
                        explanation: i18n.t('They are not given any value. They are left out.'),
                    },
                    {
                        label: i18n.t('They count as 100%, so MAPE looks worse'),
                        explanation: i18n.t('Chap does not give them a value. It leaves them out.'),
                    },
                    {
                        label: i18n.t('They are left out, so MAPE only uses the weeks with cases'),
                        correct: true,
                        explanation: i18n.t('Chap cannot divide by zero, so those weeks are skipped, even when the forecast was far off in them. Use MAE or CRPS to see them.'),
                    },
                ]}
            />
        ),
    },
    'mape/key-points': {
        title: () => i18n.t('MAPE in short'),
        framed: true,
        Body: () => (
            <KeyPoints
                items={[
                    i18n.t('MAPE is the miss of the median as a percentage of what was reported. Lower is better.'),
                    i18n.t('Periods with zero reported cases are left out. Quiet periods make it jump.'),
                    i18n.t('Too high can be punished without limit, too low at most 100%.'),
                    i18n.t('Where many weeks are quiet, prefer MAE or CRPS.'),
                ]}
            />
        ),
    },
} satisfies Record<`mape/${string}`, Explanation>;
