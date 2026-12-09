import i18n from '@dhis2/d2-i18n';
import styles from './GeneralSettings.module.css';
import { ChapSettings, RouteSettings, useRoute } from '@dhis2-chap/ui';
import { UpdateNotices } from '../../../components/UpdateNotices';
import { LearnLink } from '@/components/Learn';

export const GeneralSettings = () => {
    const { route } = useRoute();

    return (
        <div className={styles.container}>
            <UpdateNotices />

            {/* The route and server cards come from the shared UI package, so the link sits above them. */}
            <p className={styles.learnLine}>
                <LearnLink
                    article="chap-connection"
                    label={i18n.t('How the Modeling App connects to Chap Core')}
                />
            </p>

            <RouteSettings />

            {route && <ChapSettings route={route} />}
        </div>
    );
};
