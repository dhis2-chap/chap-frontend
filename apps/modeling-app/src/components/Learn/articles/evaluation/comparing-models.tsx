import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('A score only means something next to other scores made the same way. Compare models on the same data and backtest, always next to a baseline model, and leave room for luck.')}
        </Lead>
        <Explain id="comparing-models/like-with-like" />
        <Explain id="comparing-models/benchmark-table" />
        <Explain id="comparing-models/luck-between-runs" />
        <Explain id="comparing-models/metrics-first" />
        <Explain id="comparing-models/scores-and-plots" />
        <Explain id="comparing-models/no-model-beats-baseline" />
        <Explain id="comparing-models/in-the-app" />
        <Explain id="comparing-models/check-baseline" />
        <Explain id="comparing-models/check-benchmarks" />
        <Explain id="comparing-models/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'comparing-models',
    topic: 'evaluation',
    order: 4,
    title: () => i18n.t('Comparing models'),
    summary: () => i18n.t('How to compare models fairly, on the same benchmark and against a baseline, and what to do when none beats it.'),
    keywords: () => [
        i18n.t('benchmark'),
        i18n.t('benchmark table'),
        i18n.t('compare evaluations'),
        i18n.t('skill'),
        i18n.t('relative improvement'),
        i18n.t('evaluation setup'),
        i18n.t('default metrics'),
    ],
    related: ['baseline-models', 'selection-bias', 'reading-evaluation-results', 'metrics', 'backtest-parameters'],
    Content,
};
