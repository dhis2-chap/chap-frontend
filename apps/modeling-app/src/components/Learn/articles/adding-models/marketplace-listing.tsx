import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('For model developers and Chap administrators. A model on the Chap Model Marketplace can be installed in any Chap installation with one command. This is what Verified means, and how a model gets listed and verified.')}
        </Lead>
        <Explain id="marketplace-listing/verified-and-unverified" />
        <Explain id="marketplace-listing/steps" />
    </>
);

export const article: LearnArticle = {
    id: 'marketplace-listing',
    topic: 'adding-models',
    order: 4,
    title: () => i18n.t('The Chap Model Marketplace'),
    summary: () => i18n.t('What Verified and Unverified mean on the Chap Model Marketplace, and how a model developer gets a model listed and verified.'),
    keywords: () => [
        i18n.t('marketplace'),
        i18n.t('verified'),
        i18n.t('unverified'),
        i18n.t('review'),
        i18n.t('pull request'),
    ],
    related: ['install-a-model', 'package-and-publish', 'model-status-and-health'],
    Content,
};
