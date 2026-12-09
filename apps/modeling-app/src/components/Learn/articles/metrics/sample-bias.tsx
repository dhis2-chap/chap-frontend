import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('Sample bias tells you whether a model leans one way, forecasting too high or too low again and again. Chap measures it with Ratio Above Truth, where 0.5 means no lean.')}
        </Lead>
        <Explain id="sample-bias/idea" />
        <Explain id="sample-bias/reading" />
        <Explain id="sample-bias/why-it-matters" />
        <Explain id="sample-bias/plots" />
        <Explain id="sample-bias/in-the-app" />
        <Explain id="sample-bias/check" />
        <Explain id="sample-bias/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'sample-bias',
    topic: 'metrics',
    order: 8,
    title: () => i18n.t('Sample bias'),
    summary: () => i18n.t('Whether a model forecasts too high or too low again and again, measured by Ratio Above Truth, where 0.5 means no lean.'),
    keywords: () => [
        i18n.t('Ratio Above Truth'),
        i18n.t('ratio_above_truth'),
        i18n.t('bias'),
        i18n.t('over-forecasting'),
        i18n.t('under-forecasting'),
        i18n.t('Sample Bias by Horizon'),
        i18n.t('Sample Bias by Time Period'),
    ],
    related: ['coverage', 'forecasts-and-bands', 'crps', 'reading-evaluation-results'],
    Content,
};
