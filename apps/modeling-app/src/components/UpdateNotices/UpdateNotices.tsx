import i18n from '@dhis2/d2-i18n';
import { NoticeBox } from '@dhis2/ui';
import { useAuthority } from '../../hooks/useAuthority';
import { useNewReleases } from '../../hooks/useNewReleases';
import styles from './UpdateNotices.module.css';

const CHAP_CORE_UPDATE_GUIDE_URL = 'https://chap.dhis2.org/chap-modeling-platform/modeling-app/upgrading-installation/';

const ExternalLink = ({ href, children }: { href: string; children: string }) => (
    <a className={styles.link} href={href} target="_blank" rel="noopener noreferrer">{children}</a>
);

export const UpdateNotices = () => {
    const { modelingApp, chapCore } = useNewReleases();
    const { isSuperUser } = useAuthority();
    const askAnAdmin = i18n.t('Ask an administrator to update it.');

    if (isSuperUser === undefined) {
        return null;
    }

    return (
        <>
            {modelingApp && (
                <NoticeBox title={i18n.t('Modeling App {{version}} is available', { version: modelingApp.version })}>
                    {isSuperUser ? (
                        <ExternalLink href={modelingApp.url}>{i18n.t('Update in App Management')}</ExternalLink>
                    ) : askAnAdmin}
                </NoticeBox>
            )}
            {chapCore && (
                <NoticeBox title={i18n.t('Chap Core {{version}} is available', { version: chapCore.version })}>
                    {isSuperUser ? (
                        <span className={styles.links}>
                            <ExternalLink href={CHAP_CORE_UPDATE_GUIDE_URL}>{i18n.t('Update guide')}</ExternalLink>
                            <ExternalLink href={chapCore.url}>{i18n.t('Release notes')}</ExternalLink>
                        </span>
                    ) : askAnAdmin}
                </NoticeBox>
            )}
        </>
    );
};
