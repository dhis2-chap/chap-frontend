import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('Org Unit Ranking checks whether a model puts the organisation units in the right order, from most to least affected. Use it when the decision is where to act first.')}
        </Lead>
        <Explain id="org-unit-ranking/when-order-matters" />
        <Explain id="org-unit-ranking/cases-per-person" />
        <Explain id="org-unit-ranking/how-it-works" />
        <Explain id="org-unit-ranking/in-the-app" />
        <Explain id="org-unit-ranking/check" />
        <Explain id="org-unit-ranking/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'org-unit-ranking',
    topic: 'metrics',
    order: 9,
    title: () => i18n.t('Org Unit Ranking'),
    summary: () => i18n.t('Whether a model puts organisation units in the right order by cases per person, for deciding which places to prioritise.'),
    keywords: () => [
        i18n.t('ranking'),
        i18n.t('Spearman'),
        i18n.t('rank correlation'),
        i18n.t('incidence'),
        i18n.t('prioritise'),
        i18n.t('org_unit_ranking'),
    ],
    related: ['metrics', 'mae', 'crps', 'comparing-models'],
    Content,
};
