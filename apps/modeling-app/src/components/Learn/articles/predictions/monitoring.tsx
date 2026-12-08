import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('An evaluation tells you how a model did on the past. Model performance monitoring keeps checking it once it is in use, by scoring every prediction run against a baseline when the reported cases come in.')}
        </Lead>
        <Explain id="monitoring/why" />
        <Explain id="monitoring/scoring" />
        <Explain id="monitoring/reading-the-chart" />
        <Explain id="monitoring/when-the-gap-grows" />
        <Explain id="monitoring/in-the-app" />
        <Explain id="monitoring/check" />
        <Explain id="monitoring/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'monitoring',
    topic: 'predictions',
    order: 4,
    title: () => i18n.t('Model performance monitoring'),
    summary: () => i18n.t('How the app scores each prediction run against a baseline once cases are reported, and what to do when a model drifts.'),
    keywords: () => [
        i18n.t('monitoring'),
        i18n.t('drift'),
        i18n.t('prediction trend'),
        i18n.t('evaluation average'),
        i18n.t('re-evaluate'),
    ],
    related: ['prediction-setups', 'baseline-models', 'reading-evaluation-results', 'selection-bias'],
    Content,
};
