import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('Coverage checks the bands of a forecast. It is the share of reported values that landed inside the band. It tells you whether a model is honest about how unsure it is.')}
        </Lead>
        <Explain id="coverage/calculation" />
        <Explain id="coverage/calibration" />
        <Explain id="coverage/above-target" />
        <Explain id="coverage/in-the-app" />
        <Explain id="coverage/check" />
        <Explain id="coverage/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'coverage',
    topic: 'metrics',
    order: 6,
    title: () => i18n.t('Coverage'),
    summary: () => i18n.t('How often the reported value landed inside the 80% or 50% band, and why it is a check, not a way to pick a model.'),
    keywords: () => [i18n.t('Coverage 10-90'), i18n.t('Coverage 25-75'), i18n.t('calibration'), i18n.t('overconfident'), i18n.t('prediction interval')],
    related: ['forecasts-and-bands', 'winkler-score', 'crps', 'sample-bias'],
    Content,
};
