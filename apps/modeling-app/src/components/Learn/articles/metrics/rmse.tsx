import i18n from '@dhis2/d2-i18n';
import { ArticleLink, Lead, rich } from '../../blocks';
import { Explain } from '../../Explain';
import { definitions } from '../../explanations/metrics/rmse';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {rich(
                i18n.t('RMSE, the root mean squared error, measures how far the median forecast was off, like <mae>MAE</mae>. The difference is that big misses count much more than small ones.'),
                { mae: children => <ArticleLink to="mae">{children}</ArticleLink> },
            )}
        </Lead>
        <Explain id="rmse/calculation" />
        <Explain id="rmse/next-to-mae" />
        <Explain id="rmse/when-to-prefer" />
        <Explain id="rmse/in-the-app" />
        <Explain id="rmse/check" />
        <Explain id="rmse/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'rmse',
    topic: 'metrics',
    order: 4,
    title: () => i18n.t('RMSE'),
    summary: definitions.rmse.definition,
    keywords: () => [i18n.t('root mean squared error'), i18n.t('error'), i18n.t('big misses')],
    related: ['mae', 'crps', 'metrics', 'outbreak-metrics'],
    Content,
};
