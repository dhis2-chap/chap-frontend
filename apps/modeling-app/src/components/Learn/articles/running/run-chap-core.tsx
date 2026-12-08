import i18n from '@dhis2/d2-i18n';
import { Callout, Lead, P } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('Chap Core is the server behind the Modeling App. It runs with Docker Compose on a server of its own, next to DHIS2 or on another machine.')}
        </Lead>

        <Callout kind="note">
            <P>
                {i18n.t('This page is for Chap administrators, the people who run the Chap server. You need a terminal on that server. Nothing here is done in the Modeling App.')}
            </P>
        </Callout>

        <Explain id="run-chap-core/what-runs" />
        <Explain id="run-chap-core/install" />
        <Explain id="run-chap-core/keep-it-private" />
        <Explain id="run-chap-core/tokens" />
        <Explain id="chap-connection/token-access" />
        <Explain id="run-chap-core/update" />
        <Explain id="run-chap-core/when-something-fails" />
        <Explain id="run-chap-core/settings" />
        <Explain id="run-chap-core/check" />
        <Explain id="run-chap-core/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'run-chap-core',
    topic: 'running',
    order: 3,
    title: () => i18n.t('Run Chap Core on a server'),
    summary: () => i18n.t('How a Chap administrator starts Chap Core with Docker Compose, checks that it runs, keeps it private and updates it.'),
    keywords: () => [
        i18n.t('install'),
        i18n.t('docker'),
        i18n.t('compose'),
        i18n.t('server'),
        i18n.t('update'),
        i18n.t('upgrade'),
        i18n.t('backup'),
        i18n.t('API token'),
        i18n.t('health'),
        i18n.t('administrator'),
    ],
    related: ['chap-connection', 'install-a-model', 'jobs'],
    Content,
};
