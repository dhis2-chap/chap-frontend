import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('CRPS, the continuous ranked probability score, compares the whole forecast with what happened, not only the middle line. It is the metric to start with when you compare models.')}
        </Lead>
        <Explain id="crps/two-things" />
        <Explain id="crps/calculation" />
        <Explain id="crps/versions" />
        <Explain id="crps/why-recommended" />
        <Explain id="crps/in-the-app" />
        <Explain id="crps/check" />
        <Explain id="crps/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'crps',
    topic: 'metrics',
    order: 2,
    title: () => i18n.t('CRPS'),
    summary: () => i18n.t('Scores the whole forecast, not only the median. Close and sharp scores best. The metric to start with when comparing models.'),
    keywords: () => [i18n.t('continuous ranked probability score'), i18n.t('crps_log1p'), i18n.t('CRPS Normalized'), i18n.t('proper scoring rule')],
    related: ['metrics', 'mae', 'coverage', 'baseline-models'],
    Content,
};
