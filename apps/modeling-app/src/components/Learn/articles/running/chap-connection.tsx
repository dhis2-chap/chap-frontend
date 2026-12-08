import i18n from '@dhis2/d2-i18n';
import { ArticleLink, Callout, Lead, P, rich } from '../../blocks';
import { Explain } from '../../Explain';
import type { LearnArticle } from '../../types';

const Content = () => (
    <>
        <Lead>
            {i18n.t('The Modeling App is what you see in DHIS2. Chap Core is the server behind it that stores the data and runs the models. They talk through a DHIS2 route, which an administrator sets up once.')}
        </Lead>

        <Callout kind="note">
            <P>
                {rich(
                    i18n.t('Most of this page is for the administrator who sets up the connection. If the app says Could not connect to Chap, read <section>When the app cannot connect</section> and send what you find to your administrator.'),
                    { section: children => <ArticleLink to="chap-connection" section="chap-connection/cannot-connect">{children}</ArticleLink> },
                )}
            </P>
        </Callout>

        <Explain id="chap-connection/what-chap-core-does" />
        <Explain id="chap-connection/cannot-connect" />
        <Explain id="chap-connection/route" />
        <Explain id="chap-connection/which-address" />
        <Explain id="chap-connection/token-access" />
        <Explain id="chap-connection/versions" />
        <Explain id="chap-connection/settings" />
        <Explain id="chap-connection/in-the-app" />
        <Explain id="chap-connection/check" />
        <Explain id="chap-connection/key-points" />
    </>
);

export const article: LearnArticle = {
    id: 'chap-connection',
    topic: 'running',
    order: 2,
    title: () => i18n.t('Chap Core and the Modeling App'),
    summary: () => i18n.t('How the Modeling App reaches Chap Core through a DHIS2 route, which features need which Chap Core version, and who changes the settings.'),
    keywords: () => [
        i18n.t('route'),
        i18n.t('settings'),
        i18n.t('server'),
        i18n.t('API token'),
        i18n.t('timeout'),
        i18n.t('version'),
        i18n.t('update'),
        i18n.t('could not connect'),
        i18n.t('modeling defaults'),
        i18n.t('experimental features'),
        i18n.t('permission'),
        i18n.t('tier'),
        i18n.t('address'),
    ],
    related: ['jobs', 'run-chap-core', 'how-chap-works', 'decision-support-setup'],
    Content,
};
