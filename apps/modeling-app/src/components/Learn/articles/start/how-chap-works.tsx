import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('Chap uses the case numbers and other data in DHIS2, such as climate data, to forecast disease cases. The Modeling App takes you through every step, from choosing the data to sending reviewed forecasts back into DHIS2.')}
        </Lead>
        <Explain id="how-chap-works/data-to-action" />
        <Explain id="chap-connection/what-chap-core-does" />
        <Explain id="how-chap-works/kinds-of-model" />
        <Explain id="how-chap-works/evaluate-first" />
        <Explain id="how-chap-works/two-ways" />
        <Explain id="how-chap-works/in-the-app" />
        <Explain id="how-chap-works/check" />
        <Explain id="how-chap-works/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'how-chap-works',
    topic: 'start',
    order: 1,
    title: () => i18n.t('How Chap works'),
    summary: () => i18n.t('The path from DHIS2 data to reviewed forecasts, step by step, and where each step is in the Modeling App.'),
    keywords: () => [
        i18n.t('overview'),
        i18n.t('getting started'),
        i18n.t('workflow'),
        i18n.t('pipeline'),
        i18n.t('model template'),
    ],
    related: ['decision-support-setup', 'models', 'backtests', 'prediction-setups'],
    Content,
};
