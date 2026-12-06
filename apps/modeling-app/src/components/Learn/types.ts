import type { ComponentType } from 'react';

/** Every learning article, by id. The id is also the URL: /learn/<id> and ?learn=<id>. */
export const LEARN_ARTICLE_IDS = [
    'how-chap-works',
    'decision-support-setup',
    'datasets',
    'covariates',
    'models',
    'configurations-and-tuning',
    'model-status-and-health',
    'baseline-models',
    'backtests',
    'backtest-parameters',
    'reading-evaluation-results',
    'comparing-models',
    'selection-bias',
    'overfitting-and-data-leakage',
    'metrics',
    'crps',
    'mae',
    'rmse',
    'mape',
    'coverage',
    'winkler-score',
    'sample-bias',
    'org-unit-ranking',
    'outbreak-metrics',
    'forecasts-and-bands',
    'prediction-setups',
    'monitoring',
    'importing-predictions',
    'thresholds',
    'signal-policies',
    'signal-review',
    'jobs',
    'chap-connection',
] as const;

export type LearnArticleId = (typeof LEARN_ARTICLE_IDS)[number];

export const isLearnArticleId = (value: string): value is LearnArticleId =>
    (LEARN_ARTICLE_IDS as readonly string[]).includes(value);

export type LearnTopicId =
    | 'start'
    | 'data'
    | 'models'
    | 'evaluation'
    | 'metrics'
    | 'predictions'
    | 'signals'
    | 'running';

/** A short definition for the glossary. Text is returned by functions so it is translated at render time. */
export type GlossaryTerm = {
    term: () => string;
    definition: () => string;
};

export type LearnArticle = {
    id: LearnArticleId;
    topic: LearnTopicId;
    /** Position within the topic, lowest first. */
    order: number;
    title: () => string;
    /** One or two sentences: shown on the learn index, in search results and at the top of the side panel. */
    summary: () => string;
    /** Extra words people may search for, such as metric names or old screen names. Not shown. */
    keywords?: () => string[];
    /** Glossary entries this article explains. */
    terms?: GlossaryTerm[];
    related?: LearnArticleId[];
    Content: ComponentType;
};
