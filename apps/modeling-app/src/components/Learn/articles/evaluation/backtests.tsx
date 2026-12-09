import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import { definitions } from '../../explanations/evaluation/backtests';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('A backtest checks a model on data you already have. Chap pretends it is an earlier date, hides what came after, lets the model forecast it, and compares the forecast with what was really reported.')}
        </Lead>
        <Explain id="backtests/earlier-date" />
        <Explain id="backtests/many-splits" />
        <Explain id="backtests/data-isolation" />
        <Explain id="backtests/what-it-tells" />
        <Explain id="backtests/in-the-app" />
        <Explain id="backtests/check" />
        <Explain id="backtests/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'backtests',
    topic: 'evaluation',
    order: 1,
    title: () => i18n.t('Backtests'),
    summary: definitions.backtest.definition,
    keywords: () => [
        i18n.t('evaluation'),
        i18n.t('backtesting'),
        i18n.t('split'),
        i18n.t('hindcast'),
        i18n.t('rolling origin'),
        i18n.t('cross-validation'),
        i18n.t('now-point'),
    ],
    related: ['backtest-parameters', 'overfitting-and-data-leakage', 'reading-evaluation-results', 'baseline-models'],
    Content,
};
