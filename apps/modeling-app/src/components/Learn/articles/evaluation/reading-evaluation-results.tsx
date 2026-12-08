import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('The details page of an evaluation shows how one model did on the past data of its backtest. Start with the plot of forecasts against what was reported, then use the scores to sum it up.')}
        </Lead>
        <Explain id="reading-evaluation-results/page-parts" />
        <Explain id="reading-evaluation-results/result-plot" />
        <Explain id="reading-evaluation-results/evaluation-plots" />
        <Explain id="reading-evaluation-results/plots-to-scores" />
        <Explain id="reading-evaluation-results/next-steps" />
        <Explain id="reading-evaluation-results/in-the-app" />
        <Explain id="reading-evaluation-results/check" />
        <Explain id="reading-evaluation-results/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'reading-evaluation-results',
    topic: 'evaluation',
    order: 3,
    title: () => i18n.t('Reading evaluation results'),
    summary: () => i18n.t('What the evaluation details page shows, how to read the forecast plot, and the warning signs of a model you should not trust.'),
    keywords: () => [
        i18n.t('evaluation details'),
        i18n.t('evaluation result'),
        i18n.t('evaluation plots'),
        i18n.t('prediction interval'),
        i18n.t('split period'),
        i18n.t('forecast horizon'),
    ],
    related: ['backtests', 'forecasts-and-bands', 'coverage', 'comparing-models'],
    Content,
};
