import { Card, CircularLoader, NoticeBox } from '@dhis2/ui';
import i18n from '@dhis2/d2-i18n';
import { useAuthority } from '@/hooks/useAuthority';
import { CHAP_MODELING_APP_AUTHORITY } from '@/utils/global-authorities';
import { useExperimentalSettings, FEATURES } from './hooks/useExperimentalSettings';
import { LearnLink } from '@/components/Learn';
import { ChoiceCard } from './ChoiceCard';
import styles from './ExperimentalSettings.module.css';

export const ExperimentalSettings = () => {
    const {
        settings,
        isLoading,
        isSaving,
        toggleEnabled,
        toggleFeature,
    } = useExperimentalSettings();
    const { hasAuthority, isLoading: isAuthorityLoading } = useAuthority({
        authority: CHAP_MODELING_APP_AUTHORITY,
    });

    const canEdit = hasAuthority === true;

    if (isLoading || isAuthorityLoading) {
        return (
            <div className={styles.container}>
                <Card>
                    <div className={styles.loaderContainer}>
                        <CircularLoader />
                    </div>
                </Card>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <Card>
                <div className={styles.formContainer}>
                    <div className={styles.header}>
                        <h2>{i18n.t('Experimental features')}</h2>
                    </div>

                    <div className={styles.warningNotice}>
                        <NoticeBox warning title={i18n.t('Warning')}>
                            {i18n.t('These features are experimental and may be unstable or change without notice.')}
                        </NoticeBox>

                        {!canEdit && (
                            <NoticeBox title={i18n.t('Missing authority')}>
                                {i18n.t(
                                    'You need the {{authority}} authority to change these settings. Contact your system administrator to get access.',
                                    { authority: CHAP_MODELING_APP_AUTHORITY },
                                )}
                            </NoticeBox>
                        )}
                    </div>

                    <div className={styles.toggleList}>
                        <ChoiceCard
                            title={i18n.t('Enable experimental features')}
                            description={i18n.t('Turn on to access experimental features in the app')}
                            checked={settings.enabled}
                            onChange={toggleEnabled}
                            disabled={isSaving || !canEdit}
                        />
                    </div>

                    {settings.enabled && (
                        <div className={styles.featureTogglesSection}>
                            <div className={styles.featureTogglesHeader}>
                                <h3>{i18n.t('Available features')}</h3>
                            </div>
                            <div className={styles.toggleList}>
                                {/* The cards toggle on click and key press, so the learning links sit below them. */}
                                <div className={styles.choiceWithLearn}>
                                    <ChoiceCard
                                        title={i18n.t('Scheduling')}
                                        description={i18n.t('Show scheduling information in the prediction setup dashboard')}
                                        checked={settings.features[FEATURES.SCHEDULING] ?? false}
                                        onChange={() => toggleFeature(FEATURES.SCHEDULING)}
                                        disabled={isSaving || !canEdit}
                                    />
                                    <LearnLink
                                        article="prediction-setups"
                                        section="prediction-setups/dashboard"
                                        label={i18n.t('What scheduling does')}
                                    />
                                </div>
                                <div className={styles.choiceWithLearn}>
                                    <ChoiceCard
                                        title={i18n.t('Decision support setup')}
                                        description={i18n.t('Show the decision support setup in the menu')}
                                        checked={settings.features[FEATURES.GUIDED_SETUP] ?? false}
                                        onChange={() => toggleFeature(FEATURES.GUIDED_SETUP)}
                                        disabled={isSaving || !canEdit}
                                    />
                                    <LearnLink
                                        article="decision-support-setup"
                                        label={i18n.t('What the decision support setup does')}
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </Card>
        </div>
    );
};
