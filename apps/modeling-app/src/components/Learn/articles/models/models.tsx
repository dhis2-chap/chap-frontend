import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('A model in Chap goes through three stages before it makes a forecast. Knowing which stage you are looking at tells you what a score belongs to and what you can still change.')}
        </Lead>
        <Explain id="models/stages" />
        <Explain id="models/modeling-package" />
        <Explain id="models/configured-model" />
        <Explain id="models/trained-model" />
        <Explain id="models/forecast" />
        <Explain id="models/in-the-app" />
        <Explain id="models/check" />
        <Explain id="models/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'models',
    topic: 'models',
    order: 1,
    title: () => i18n.t('Models'),
    summary: () => i18n.t('How a modeling package becomes a configured model, a trained model and then a forecast.'),
    keywords: () => [
        i18n.t('model template'),
        i18n.t('modeling package'),
        i18n.t('configured model'),
        i18n.t('trained model'),
        i18n.t('training'),
    ],
    related: ['configurations-and-tuning', 'adding-models', 'how-chap-works', 'backtests', 'forecasts-and-bands'],
    Content,
};
