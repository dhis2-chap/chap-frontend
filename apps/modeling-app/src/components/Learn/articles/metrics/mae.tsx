import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import { definitions } from '../../explanations/metrics/mae';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('MAE, the mean absolute error, is how many cases the middle line of the forecast was off, on average. It is the easiest metric to explain.')}
        </Lead>
        <Explain id="mae/idea" />
        <Explain id="mae/what-it-misses" />
        <Explain id="mae/is-it-good" />
        <Explain id="mae/in-the-app" />
        <Explain id="mae/check" />
        <Explain id="mae/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'mae',
    topic: 'metrics',
    order: 3,
    title: () => i18n.t('MAE'),
    summary: definitions.mae.definition,
    keywords: () => [i18n.t('mean absolute error'), i18n.t('error')],
    related: ['rmse', 'crps', 'metrics'],
    Content,
};
