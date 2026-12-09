import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('A threshold says how many cases count as unusually many for a place at a time of year. Chap draws it from the cases reported in the same month or week of earlier years, so it follows the season.')}
        </Lead>
        <Explain id="thresholds/seasonal" />
        <Explain id="thresholds/strategies" />
        <Explain id="thresholds/probability" />
        <Explain id="thresholds/no-threshold" />
        <Explain id="thresholds/in-the-app" />
        <Explain id="thresholds/check-strategies" />
        <Explain id="thresholds/check-probability" />
        <Explain id="thresholds/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'thresholds',
    topic: 'signals',
    order: 1,
    title: () => i18n.t('Thresholds'),
    summary: () => i18n.t('How Chap decides what counts as unusually many cases, and how likely a forecast is to cross that line.'),
    keywords: () => [
        i18n.t('endemic channel'),
        i18n.t('endemic threshold'),
        i18n.t('percentile'),
        i18n.t('standard deviation'),
        i18n.t('exceedance'),
        i18n.t('outbreak threshold'),
        i18n.t('baseline years'),
    ],
    related: ['signal-policies', 'forecasts-and-bands', 'outbreak-metrics', 'datasets'],
    Content,
};
