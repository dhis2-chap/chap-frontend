import styles from './GeneralSettings.module.css';
import { ChapSettings, RouteSettings, useRoute } from '@dhis2-chap/ui';
import { UpdatesCard } from '../../../components/UpdateNotices';

export const GeneralSettings = () => {
    const { route } = useRoute();

    return (
        <div className={styles.container}>
            <UpdatesCard />

            <RouteSettings />

            {route && <ChapSettings route={route} />}
        </div>
    );
};
