import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('For model developers with a forecasting model in R or Python. You keep your code and your modelling choices. What changes is how the code is called, and how data goes in and out.')}
        </Lead>
        <Explain id="bring-your-model/what-chap-needs" />
        <Explain id="bring-your-model/steps" />
        <Explain id="bring-your-model/options-and-description" />
        <Explain id="bring-your-model/troubleshooting" />
    </>
);

export const article: LearnArticle = {
    id: 'bring-your-model',
    topic: 'adding-models',
    order: 2,
    title: () => i18n.t('Make your model work with Chap'),
    summary: () => i18n.t('Turn an existing R or Python model into a train and a predict script with an MLproject file, and evaluate it with Chap.'),
    keywords: () => [
        i18n.t('model developer'),
        i18n.t('MLproject'),
        i18n.t('train'),
        i18n.t('predict'),
        i18n.t('chap eval'),
        i18n.t('R'),
        i18n.t('Python'),
        i18n.t('chapkit'),
    ],
    related: ['package-and-publish', 'adding-models', 'backtests'],
    Content,
};
