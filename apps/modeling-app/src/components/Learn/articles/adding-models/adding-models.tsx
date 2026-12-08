import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('For anyone who needs a model that is not in the list yet, and for the Chap administrator who installs it. New model on the Models page configures a modeling package that Chap already has. A modeling package that Chap does not have yet is installed in Chap Core by a Chap administrator. This is how that works, and what to check before you rely on the new model.')}
        </Lead>
        <Explain id="adding-models/two-kinds" />
        <Explain id="adding-models/model-services" />
        <Explain id="adding-models/marketplace" />
        <Explain id="adding-models/what-authors-describe" />
        <Explain id="model-status-and-health/version" />
        <Explain id="adding-models/before-you-rely" />
        <Explain id="adding-models/in-the-app" />
        <Explain id="adding-models/guides" />
        <Explain id="adding-models/check" />
        <Explain id="adding-models/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'adding-models',
    topic: 'adding-models',
    order: 1,
    title: () => i18n.t('Adding a new model'),
    summary: () => i18n.t('How a new modeling package gets into Chap Core, who installs it, and what to check before you rely on it.'),
    keywords: () => [
        i18n.t('install'),
        i18n.t('new model'),
        i18n.t('model template'),
        i18n.t('marketplace'),
        i18n.t('chapkit'),
        i18n.t('model service'),
        i18n.t('chap-admin'),
        i18n.t('verified'),
        i18n.t('no model templates found'),
    ],
    related: ['install-a-model', 'bring-your-model', 'models', 'configurations-and-tuning', 'model-status-and-health'],
    Content,
};
