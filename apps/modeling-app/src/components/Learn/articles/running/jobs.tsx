import i18n from '@dhis2/d2-i18n';
import { Lead } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('Evaluations, prediction runs and dataset imports run as jobs, in the background on the Chap server. The Jobs page shows what is waiting, running, finished or failed.')}
        </Lead>
        <Explain id="jobs/what-a-job-is" />
        <Explain id="jobs/what-happens" />
        <Explain id="jobs/statuses" />
        <Explain id="jobs/why-evaluations-take-time" />
        <Explain id="jobs/when-a-job-fails" />
        <Explain id="jobs/cancel-and-delete" />
        <Explain id="jobs/in-the-app" />
        <Explain id="jobs/check" />
        <Explain id="jobs/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'jobs',
    topic: 'running',
    order: 1,
    title: () => i18n.t('Jobs'),
    summary: () => i18n.t('What the Jobs page shows, what each status means, why evaluations take time and what to do when a job fails.'),
    keywords: () => [
        i18n.t('active jobs'),
        i18n.t('pending'),
        i18n.t('failed'),
        i18n.t('logs'),
        i18n.t('debug info'),
        i18n.t('cancel'),
        i18n.t('queue'),
        i18n.t('worker'),
    ],
    related: ['chap-connection', 'run-chap-core', 'backtest-parameters', 'how-chap-works'],
    Content,
};
