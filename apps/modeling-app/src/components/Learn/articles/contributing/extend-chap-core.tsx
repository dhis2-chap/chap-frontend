import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('For developers who change Chap Core itself. A new metric, evaluation plot or threshold strategy is a small Python class. You write it, register it and test it.')}
        </Lead>
        <Explain id="extend-chap-core/what-you-can-add" />
        <Explain id="extend-chap-core/steps" />
        <Explain id="extend-chap-core/where-things-are" />
    </>
);

export const article: LearnArticle = {
    id: 'extend-chap-core',
    topic: 'contributing',
    order: 1,
    title: () => i18n.t('Add a metric, plot or threshold strategy to Chap Core'),
    summary: () => i18n.t('Where a new metric, evaluation plot or threshold strategy goes in Chap Core, and what the Modeling App does with it.'),
    keywords: () => [
        i18n.t('contributor'),
        i18n.t('developer'),
        i18n.t('Python'),
        i18n.t('pull request'),
        i18n.t('backtest plot'),
        i18n.t('code names'),
    ],
    related: ['metrics', 'thresholds', 'reading-evaluation-results', 'run-chap-core'],
    Content,
};
