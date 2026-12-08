import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('For model developers. To run next to a Chap installation and show up in the Modeling App, a model is packaged as a container image and published from GitHub.')}
        </Lead>
        <Explain id="package-and-publish/before-you-start" />
        <Explain id="package-and-publish/steps" />
        <Explain id="package-and-publish/troubleshooting" />
    </>
);

export const article: LearnArticle = {
    id: 'package-and-publish',
    topic: 'adding-models',
    order: 3,
    title: () => i18n.t('Package and publish your model'),
    summary: () => i18n.t('Package a model that works with Chap as a chapkit container image, test it, and publish it from GitHub.'),
    keywords: () => [
        i18n.t('Docker'),
        i18n.t('image'),
        i18n.t('container'),
        i18n.t('GitHub'),
        i18n.t('publish'),
        i18n.t('chapkit'),
    ],
    related: ['bring-your-model', 'marketplace-listing', 'install-a-model'],
    Content,
};
