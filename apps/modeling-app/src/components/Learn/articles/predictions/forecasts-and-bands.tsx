import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('A Chap forecast is not one number. It is a range of possible case counts, drawn as a middle line with two bands around it. Reading the bands well is the difference between a useful warning and a false sense of certainty.')}
        </Lead>
        <Explain id="forecasts-and-bands/many-possible-values" />
        <Explain id="forecasts-and-bands/reading-the-plot" />
        <Explain id="forecasts-and-bands/five-quantiles" />
        <Explain id="forecasts-and-bands/periods-ahead" />
        <Explain id="forecasts-and-bands/misreadings" />
        <Explain id="forecasts-and-bands/in-the-app" />
        <Explain id="forecasts-and-bands/check" />
        <Explain id="forecasts-and-bands/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'forecasts-and-bands',
    topic: 'predictions',
    order: 1,
    title: () => i18n.t('Forecasts and bands'),
    summary: () => i18n.t('How to read a probabilistic forecast, its median, its 50% and 80% bands, and the five quantiles behind them.'),
    keywords: () => [
        i18n.t('prediction interval'),
        i18n.t('quantile'),
        i18n.t('median'),
        i18n.t('uncertainty'),
        i18n.t('probabilistic forecast'),
        i18n.t('forecast horizon'),
    ],
    related: ['coverage', 'crps', 'importing-predictions', 'backtest-parameters'],
    Content,
};
