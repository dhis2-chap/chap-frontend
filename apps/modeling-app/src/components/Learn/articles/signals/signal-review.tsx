import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('Every signal Chap raises starts as pending. A person looks at the evidence and approves or declines it. The model informs; people decide.')}
        </Lead>
        <Explain id="signal-review/where-signals-come-from" />
        <Explain id="signal-review/review-page" />
        <Explain id="signal-review/what-to-look-at" />
        <Explain id="signal-review/approve-and-decline" />
        <Explain id="signal-review/in-the-app" />
        <Explain id="signal-review/check" />
        <Explain id="signal-review/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'signal-review',
    topic: 'signals',
    order: 3,
    title: () => i18n.t('Signal review'),
    summary: () => i18n.t('Every signal starts as pending until a person approves or declines it. What to look at, and what the decisions mean.'),
    keywords: () => [
        i18n.t('approve'),
        i18n.t('decline'),
        i18n.t('pending'),
        i18n.t('review signals'),
        i18n.t('alert'),
        i18n.t('dissemination'),
    ],
    related: ['signal-policies', 'thresholds', 'outbreak-metrics', 'importing-predictions'],
    Content,
};
