import i18n from '@dhis2/d2-i18n';
import type { LearnTopicId } from './types';

export type LearnTopic = {
    id: LearnTopicId;
    title: () => string;
    description: () => string;
};

export const LEARN_TOPICS: LearnTopic[] = [
    {
        id: 'start',
        title: () => i18n.t('Start here'),
        description: () => i18n.t('How Chap turns DHIS2 data into forecasts and signals, and the path through the app.'),
    },
    {
        id: 'data',
        title: () => i18n.t('Data'),
        description: () => i18n.t('What a dataset holds and which data models need.'),
    },
    {
        id: 'models',
        title: () => i18n.t('Models'),
        description: () => i18n.t('Modeling packages, configured models and the simple baselines every model is measured against.'),
    },
    {
        id: 'evaluation',
        title: () => i18n.t('Evaluation'),
        description: () => i18n.t('How a backtest scores a model on past data, and how to compare models fairly.'),
    },
    {
        id: 'metrics',
        title: () => i18n.t('Metrics'),
        description: () => i18n.t('What each score measures, and which question it answers.'),
    },
    {
        id: 'predictions',
        title: () => i18n.t('Predictions'),
        description: () => i18n.t('Reading a forecast, running predictions and sending them to DHIS2.'),
    },
    {
        id: 'signals',
        title: () => i18n.t('Signals'),
        description: () => i18n.t('Thresholds, signal policies and the review before a signal goes out.'),
    },
    {
        id: 'running',
        title: () => i18n.t('Running Chap'),
        description: () => i18n.t('Jobs, the connection to Chap Core and the settings that apply to everyone.'),
    },
    {
        id: 'adding-models',
        title: () => i18n.t('Adding models'),
        description: () => i18n.t('Step-by-step guides for model developers and Chap administrators, from your own code to a model in the Modeling App.'),
    },
    {
        id: 'contributing',
        title: () => i18n.t('Contributing to Chap Core'),
        description: () => i18n.t('How Chap Core is built, and how to add a metric, an evaluation plot or a threshold strategy.'),
    },
];

export const getTopic = (id: LearnTopicId): LearnTopic =>
    LEARN_TOPICS.find(topic => topic.id === id) ?? LEARN_TOPICS[0];
