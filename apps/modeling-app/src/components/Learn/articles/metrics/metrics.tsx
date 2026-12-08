import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('A metric turns all the forecasts of an evaluation into one number, calculated the same way for every model. That is what lets you compare models fairly.')}
        </Lead>
        <Explain id="metrics/one-number" />
        <Explain id="metrics/two-kinds" />
        <Explain id="metrics/which-metric" />
        <Explain id="metrics/defaults" />
        <Explain id="metrics/compared-with-baseline" />
        <Explain id="metrics/log-scale" />
        <Explain id="metrics/in-the-app" />
        <Explain id="metrics/check" />
        <Explain id="metrics/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'metrics',
    topic: 'metrics',
    order: 1,
    title: () => i18n.t('Metrics'),
    summary: () => i18n.t('How a metric turns an evaluation into one number, which way is better, and which metric answers which question.'),
    keywords: () => [i18n.t('score'), i18n.t('log1p'), i18n.t('log scale'), i18n.t('deterministic'), i18n.t('probabilistic'), i18n.t('default metrics'), i18n.t('compare with baseline')],
    related: ['crps', 'mae', 'coverage', 'sample-bias', 'outbreak-metrics', 'reading-evaluation-results'],
    Content,
};
