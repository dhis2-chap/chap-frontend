import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('A baseline model is a simple rule that forecasts from past cases alone. Chap scores the baselines next to your models, so every score has something to be measured against.')}
        </Lead>
        <Explain id="baseline-models/why" />
        <Explain id="baseline-models/what-makes-a-baseline" />
        <Explain id="baseline-models/the-four-baselines" />
        <Explain id="baseline-models/how-chap-runs-them" />
        <Explain id="baseline-models/in-the-app" />
        <Explain id="baseline-models/check" />
        <Explain id="baseline-models/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'baseline-models',
    topic: 'models',
    order: 4,
    title: () => i18n.t('Baseline models'),
    summary: () => i18n.t('The simple rules Chap scores next to every model, and why a score means little without them.'),
    keywords: () => [
        i18n.t('baseline'),
        i18n.t('reference model'),
        i18n.t('comparison model'),
        i18n.t('seasonal shift persistence'),
        i18n.t('persistence'),
        i18n.t('seasonal median'),
        i18n.t('global median'),
        i18n.t('naive forecast'),
    ],
    related: ['comparing-models', 'metrics', 'models', 'selection-bias'],
    Content,
};
