import i18n from '@dhis2/d2-i18n';
import { ArticleLink, Lead, rich } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {rich(
                i18n.t('Backtest parameters decide how a <backtest>backtest</backtest> is run. How far ahead each split forecasts, how many splits there are and how far apart, how often the model is trained, and where the weather for the forecast periods comes from.'),
                { backtest: children => <ArticleLink to="backtests">{children}</ArticleLink> },
            )}
        </Lead>
        <Explain id="backtest-parameters/parameters" />
        <Explain id="backtest-parameters/future-weather-provider" />
        <Explain id="backtest-parameters/defaults" />
        <Explain id="backtest-parameters/history-needed" />
        <Explain id="backtest-parameters/what-chap-checks" />
        <Explain id="backtest-parameters/selection-bias-splits" />
        <Explain id="comparing-models/like-with-like" />
        <Explain id="backtest-parameters/choose-before-you-look" />
        <Explain id="backtest-parameters/in-the-app" />
        <Explain id="backtest-parameters/check-comparable" />
        <Explain id="backtest-parameters/check-observed-weather" />
        <Explain id="backtest-parameters/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'backtest-parameters',
    topic: 'evaluation',
    order: 2,
    title: () => i18n.t('Backtest parameters'),
    summary: () => i18n.t('Forecast periods, splits, step, training runs and the future-weather provider. What each one changes, the defaults and the history they need.'),
    keywords: () => [
        i18n.t('forecast periods'),
        i18n.t('number of splits'),
        i18n.t('step between splits'),
        i18n.t('stride'),
        i18n.t('number of training runs'),
        i18n.t('retrain'),
        i18n.t('future-weather provider'),
        i18n.t('seasonal climatology'),
        i18n.t('observed weather'),
        i18n.t('modeling defaults'),
        i18n.t('not enough history'),
        i18n.t('masked range'),
        i18n.t('horizon'),
    ],
    related: ['backtests', 'comparing-models', 'selection-bias', 'overfitting-and-data-leakage'],
    Content,
};
