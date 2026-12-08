import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('A prediction setup is a configured model you have decided to use, saved with everything a prediction needs. You make it once from an evaluation. After that, each new forecast is a prediction run that takes a few clicks.')}
        </Lead>
        <Explain id="prediction-setups/where-from" />
        <Explain id="prediction-setups/what-it-keeps" />
        <Explain id="prediction-setups/running-a-prediction" />
        <Explain id="prediction-setups/dashboard" />
        <Explain id="prediction-setups/in-the-app" />
        <Explain id="prediction-setups/check" />
        <Explain id="prediction-setups/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'prediction-setups',
    topic: 'predictions',
    order: 2,
    title: () => i18n.t('Prediction setups'),
    summary: () => i18n.t('What a prediction setup keeps from its evaluation, how a prediction run trains and forecasts, and what the setup dashboard shows.'),
    keywords: () => [
        i18n.t('prediction run'),
        i18n.t('run prediction'),
        i18n.t('training period'),
        i18n.t('last training period'),
        i18n.t('training data cutoff'),
        i18n.t('scheduling'),
        i18n.t('predict'),
    ],
    related: ['monitoring', 'importing-predictions', 'signal-policies', 'decision-support-setup'],
    Content,
};
