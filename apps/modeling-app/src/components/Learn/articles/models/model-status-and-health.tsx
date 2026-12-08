import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('Before you choose or trust a model, check four things. How ready its authors say it is, which version your scores came from, whether it can run right now, and whether it has been archived.')}
        </Lead>
        <Explain id="model-status-and-health/maturity-status" />
        <Explain id="model-status-and-health/version" />
        <Explain id="model-status-and-health/needs-update" />
        <Explain id="model-status-and-health/archived" />
        <Explain id="model-status-and-health/what-to-do" />
        <Explain id="model-status-and-health/in-the-app" />
        <Explain id="model-status-and-health/check" />
        <Explain id="model-status-and-health/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'model-status-and-health',
    topic: 'models',
    order: 3,
    title: () => i18n.t('Model status and health'),
    summary: () => i18n.t('What maturity statuses, versions, "Model updated", "Needs update" and archiving tell you about a model.'),
    keywords: () => [
        i18n.t('production'),
        i18n.t('experimental'),
        i18n.t('deprecated'),
        i18n.t('archived'),
        i18n.t('needs update'),
        i18n.t('model updated'),
        i18n.t('version'),
        i18n.t('commit'),
    ],
    related: ['models', 'adding-models', 'baseline-models', 'jobs', 'chap-connection'],
    Content,
};
