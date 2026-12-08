import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('Outbreak detection metrics replay a signal policy on a backtest. They count how many real outbreaks would have raised a signal, and how many signals would have been false alarms.')}
        </Lead>
        <Explain id="outbreak-metrics/forecasts-to-signals" />
        <Explain id="outbreak-metrics/outcomes" />
        <Explain id="outbreak-metrics/scores" />
        <Explain id="outbreak-metrics/accuracy-flatters" />
        <Explain id="outbreak-metrics/policy-overall" />
        <Explain id="outbreak-metrics/trade-off" />
        <Explain id="outbreak-metrics/in-the-app" />
        <Explain id="outbreak-metrics/check-accuracy" />
        <Explain id="outbreak-metrics/check-min-probability" />
        <Explain id="outbreak-metrics/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'outbreak-metrics',
    topic: 'metrics',
    order: 10,
    title: () => i18n.t('Outbreak detection metrics'),
    summary: () => i18n.t('How well a signal policy would have caught real outbreaks in a backtest, and how many false alarms it would have raised.'),
    keywords: () => [
        i18n.t('Outbreak detection'),
        i18n.t('sensitivity'),
        i18n.t('specificity'),
        i18n.t('PPV'),
        i18n.t('NPV'),
        i18n.t('F1'),
        i18n.t('MCC'),
        i18n.t('kappa'),
        i18n.t('confusion matrix'),
        i18n.t('false alarm'),
        i18n.t('missed outbreak'),
    ],
    related: ['signal-policies', 'thresholds', 'signal-review', 'baseline-models'],
    Content,
};
