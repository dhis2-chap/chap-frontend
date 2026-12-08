import i18n from '@dhis2/d2-i18n';
import { ArticleLink, Lead, rich } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {rich(
                i18n.t('A configuration is the set of choices that turns a modeling package into a <models>configured model</models>. You can use the default, set one yourself, or let Chap tune one automatically.'),
                { models: children => <ArticleLink to="models">{children}</ArticleLink> },
            )}
        </Lead>
        <Explain id="configurations-and-tuning/what-it-holds" />
        <Explain id="configurations-and-tuning/setting-your-own" />
        <Explain id="configurations-and-tuning/tuning" />
        <Explain id="configurations-and-tuning/in-the-app" />
        <Explain id="configurations-and-tuning/check" />
        <Explain id="configurations-and-tuning/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'configurations-and-tuning',
    topic: 'models',
    order: 2,
    title: () => i18n.t('Configurations and tuning'),
    summary: () => i18n.t('The choices that make a configured model, how to set them, and how Chap can tune them automatically.'),
    keywords: () => [
        i18n.t('hyperparameter'),
        i18n.t('hyperparameter tuning'),
        i18n.t('user options'),
        i18n.t('default configuration'),
        i18n.t('additional covariates'),
        i18n.t('tune automatically'),
    ],
    related: ['models', 'selection-bias', 'baseline-models', 'covariates'],
    Content,
};
