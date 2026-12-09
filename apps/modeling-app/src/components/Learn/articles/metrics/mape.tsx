import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('MAPE, the mean absolute percentage error, is the miss of the median forecast as a share of what was really reported, in percent.')}
        </Lead>
        <Explain id="mape/calculation" />
        <Explain id="mape/quiet-weeks" />
        <Explain id="mape/too-high" />
        <Explain id="mape/in-the-app" />
        <Explain id="mape/check" />
        <Explain id="mape/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'mape',
    topic: 'metrics',
    order: 5,
    title: () => i18n.t('MAPE'),
    summary: () => i18n.t('The miss of the median forecast as a percentage of what was reported, and why quiet weeks break it.'),
    keywords: () => [i18n.t('mean absolute percentage error'), i18n.t('percent'), i18n.t('percentage'), i18n.t('zero cases')],
    related: ['mae', 'crps', 'metrics'],
    Content,
};
