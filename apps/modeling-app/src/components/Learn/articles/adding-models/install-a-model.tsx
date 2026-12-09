import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('For Chap administrators. Install models from the Chap Model Marketplace, or run a model of your own next to chap-core, so it can be chosen in the Modeling App.')}
        </Lead>
        <Explain id="install-a-model/before-you-start" />
        <Explain id="install-a-model/install" />
        <Explain id="install-a-model/update-and-uninstall" />
        <Explain id="install-a-model/troubleshooting" />
        <Explain id="install-a-model/in-the-app" />
    </>
);

export const article: LearnArticle = {
    id: 'install-a-model',
    topic: 'adding-models',
    order: 5,
    title: () => i18n.t('Install a model in chap-core'),
    summary: () => i18n.t('How a Chap administrator installs, updates and uninstalls models with chap-admin, or runs a model of their own next to chap-core.'),
    keywords: () => [
        i18n.t('administrator'),
        i18n.t('chap-admin'),
        i18n.t('install'),
        i18n.t('update'),
        i18n.t('uninstall'),
        i18n.t('Docker Compose'),
        i18n.t('model service'),
        i18n.t('registration'),
        i18n.t('needs update'),
    ],
    related: ['adding-models', 'marketplace-listing', 'model-status-and-health', 'chap-connection'],
    Content,
};
