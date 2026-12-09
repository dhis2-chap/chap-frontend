import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('When you pick the best of several models on the same backtest, part of its lead is luck. On new data the luck is gone, so the winner usually does a little worse than its backtest score promised.')}
        </Lead>
        <Explain id="selection-bias/why" />
        <Explain id="selection-bias/summary" />
        <Explain id="selection-bias/how-estimated" />
        <Explain id="selection-bias/what-to-do" />
        <Explain id="selection-bias/in-the-app" />
        <Explain id="selection-bias/check-expected" />
        <Explain id="selection-bias/check-smaller" />
        <Explain id="selection-bias/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'selection-bias',
    topic: 'evaluation',
    order: 5,
    title: () => i18n.t('Selection bias'),
    summary: () => i18n.t('Why the best of several models looks better in a backtest than it will do on new data, and how Chap estimates the difference.'),
    keywords: () => [
        i18n.t('luck'),
        i18n.t('multiple comparisons'),
        i18n.t('winner'),
        i18n.t('best model'),
        i18n.t('expected on new data'),
        i18n.t('estimated bias'),
    ],
    related: ['comparing-models', 'backtest-parameters', 'overfitting-and-data-leakage', 'baseline-models'],
    Content,
};
