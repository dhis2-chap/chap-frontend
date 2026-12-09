import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('A signal policy turns forecasts into signals. It says how high a forecast must go, and how likely that must be, before Chap raises a signal for an organisation unit and period.')}
        </Lead>
        <Explain id="signal-policies/what-it-holds" />
        <Explain id="signal-policies/when-raised" />
        <Explain id="signal-policies/minimum-probability" />
        <Explain id="signal-policies/check-before-use" />
        <Explain id="signal-policies/in-the-app" />
        <Explain id="signal-policies/check" />
        <Explain id="signal-policies/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'signal-policies',
    topic: 'signals',
    order: 2,
    title: () => i18n.t('Signal policies'),
    summary: () => i18n.t('The rules that turn a forecast into a signal. Levels, thresholds and the minimum probability, and how to choose them.'),
    keywords: () => [
        i18n.t('alert policy'),
        i18n.t('alert'),
        i18n.t('signal level'),
        i18n.t('minimum probability'),
        i18n.t('outbreak probability'),
        i18n.t('false alarm'),
        i18n.t('import code'),
    ],
    related: ['thresholds', 'signal-review', 'outbreak-metrics', 'prediction-setups'],
    Content,
};
