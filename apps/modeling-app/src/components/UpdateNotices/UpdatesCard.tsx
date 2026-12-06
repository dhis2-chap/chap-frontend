import i18n from '@dhis2/d2-i18n';
import { Button, Card } from '@dhis2/ui';
import { IconLaunch16 } from '@dhis2/ui-icons';
import { useNewReleases } from '../../hooks/useNewReleases';
import { UpdateBadge } from './UpdateBadge';
import styles from './UpdatesCard.module.css';

const CHAP_CORE_UPDATE_GUIDE_URL = 'https://chap.dhis2.org/chap-modeling-platform/modeling-app/upgrading-installation/';

const openInNewTab = (url: string) => window.open(url, '_blank', 'noopener');

export const UpdatesCard = () => {
    const { modelingApp, chapCore } = useNewReleases();

    if (!modelingApp && !chapCore) {
        return null;
    }

    return (
        <Card>
            <div className={styles.container}>
                <h2 className={styles.title}>{i18n.t('Updates')}</h2>

                {modelingApp && (
                    <section className={styles.update} data-test="settings-modeling-app-update">
                        <div className={styles.heading}>
                            <h3 className={styles.subtitle}>{i18n.t('Modeling App')}</h3>
                            <UpdateBadge label={i18n.t('Update available')} />
                        </div>
                        <p className={styles.text}>
                            {i18n.t('Modeling App {{version}} is available. This DHIS2 instance runs {{currentVersion}}.', {
                                version: modelingApp.version,
                                currentVersion: modelingApp.currentVersion,
                            })}
                        </p>
                        <p className={styles.text}>
                            {i18n.t('A DHIS2 administrator with access to App Management can install it there.')}
                        </p>
                        <div>
                            <Button small icon={<IconLaunch16 />} onClick={() => openInNewTab(modelingApp.url)}>
                                {i18n.t('Update in App Management')}
                            </Button>
                        </div>
                    </section>
                )}

                {chapCore && (
                    <section className={styles.update} data-test="settings-chap-core-update">
                        <div className={styles.heading}>
                            <h3 className={styles.subtitle}>{i18n.t('Chap Core')}</h3>
                            <UpdateBadge label={i18n.t('Update available')} />
                        </div>
                        <p className={styles.text}>
                            {i18n.t('Chap Core {{version}} is available. The connected server runs {{currentVersion}}.', {
                                version: chapCore.version,
                                currentVersion: chapCore.currentVersion,
                            })}
                        </p>
                        <p className={styles.text}>
                            {i18n.t('Chap Core is updated on the server that runs it, not in DHIS2. Back up the database first, then run this in the chap-core folder with the compose files Chap Core was started with{{colon}}', { colon: ':' })}
                        </p>
                        <pre className={styles.commands}>
                            {[
                                'git fetch --tags',
                                `git checkout v${chapCore.version}`,
                                'docker compose -f compose.yml -f compose.marketplace.yml up --build -d',
                            ].join('\n')}
                        </pre>
                        <div className={styles.actions}>
                            <Button small icon={<IconLaunch16 />} onClick={() => openInNewTab(CHAP_CORE_UPDATE_GUIDE_URL)}>
                                {i18n.t('Update guide')}
                            </Button>
                            <Button small secondary icon={<IconLaunch16 />} onClick={() => openInNewTab(chapCore.url)}>
                                {i18n.t('Release notes')}
                            </Button>
                        </div>
                    </section>
                )}
            </div>
        </Card>
    );
};
