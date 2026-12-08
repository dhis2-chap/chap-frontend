import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('A covariate is an input a model uses next to past cases, such as rainfall, temperature or population. A good covariate helps a model see a rise coming. A poor one only adds noise.')}
        </Lead>
        <Explain id="covariates/what-they-are" />
        <Explain id="covariates/required-and-additional" />
        <Explain id="covariates/lag" />
        <Explain id="covariates/future-weather" />
        <Explain id="covariates/choosing" />
        <Explain id="covariates/in-the-app" />
        <Explain id="covariates/check-adding-covariates" />
        <Explain id="covariates/check-future-weather" />
        <Explain id="covariates/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'covariates',
    topic: 'data',
    order: 2,
    title: () => i18n.t('Covariates'),
    summary: () => i18n.t('The climate and other inputs a model uses next to past cases, why their effect often comes later, and how to choose them.'),
    keywords: () => [
        i18n.t('rainfall'),
        i18n.t('temperature'),
        i18n.t('population'),
        i18n.t('climate'),
        i18n.t('lag'),
        i18n.t('additional continuous covariates'),
        i18n.t('required covariates'),
        i18n.t('future-weather provider'),
        i18n.t('features'),
    ],
    related: ['datasets', 'baseline-models', 'overfitting-and-data-leakage', 'configurations-and-tuning'],
    Content,
};
