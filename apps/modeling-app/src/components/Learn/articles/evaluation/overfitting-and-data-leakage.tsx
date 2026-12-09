import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('Two things make a model look better than it is. Overfitting means it learned the noise in its training data, so it forecasts new data badly. Data leakage means it saw information from the periods it is tested on, so its score is too good.')}
        </Lead>
        <Explain id="overfitting-and-data-leakage/overfitting" />
        <Explain id="overfitting-and-data-leakage/data-leakage" />
        <Explain id="overfitting-and-data-leakage/how-to-spot" />
        <Explain id="overfitting-and-data-leakage/in-the-app" />
        <Explain id="overfitting-and-data-leakage/check-overfitting" />
        <Explain id="overfitting-and-data-leakage/check-leakage" />
        <Explain id="overfitting-and-data-leakage/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'overfitting-and-data-leakage',
    topic: 'evaluation',
    order: 6,
    title: () => i18n.t('Overfitting and data leakage'),
    summary: () => i18n.t('Why a model can look better in its evaluation than in use, how Chap guards against it, and how to spot it.'),
    keywords: () => [
        i18n.t('overfitting'),
        i18n.t('leakage'),
        i18n.t('look-ahead'),
        i18n.t('observed weather'),
        i18n.t('too good to be true'),
        i18n.t('complexity'),
        i18n.t('generalisation'),
    ],
    related: ['backtests', 'backtest-parameters', 'selection-bias', 'monitoring'],
    Content,
};
