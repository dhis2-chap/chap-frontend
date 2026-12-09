import { useEffect } from 'react';
import i18n from '@dhis2/d2-i18n';
import { Button, CircularLoader, IconError24 } from '@dhis2/ui';
import { useNavigate } from 'react-router-dom';
import styles from './ChapValidator.module.css';
import { useChapStatus, useRoute } from '@dhis2-chap/ui';
import { LearnLink } from '@/components/Learn';

type Props = {
    children: React.ReactNode;
};

export const ChapValidator = ({ children }: Props) => {
    const { route } = useRoute();
    const { status, error, isLoading } = useChapStatus({ route });
    const navigate = useNavigate();

    useEffect(() => {
        if (error) {
            console.error('Chap connection error:', error);
        }
    }, [error]);

    if (isLoading) {
        return (
            <div className={styles.loadingContainer}>
                <CircularLoader />
            </div>
        );
    }

    if (error || !status) {
        return (
            <div className={styles.noChapContainer}>
                <div className={styles.noChapContent}>
                    <div className={styles.noChapIcon}>
                        <IconError24 />
                    </div>

                    <h1 className={styles.noChapTitle}>{i18n.t('Could not connect to Chap')}</h1>

                    <div className={styles.noChapText}>
                        <p>{i18n.t('The app is not able to connect to the Chap server.')}</p>
                        <p>{i18n.t('Please check your route configuration and make sure the Chap server is running.')}</p>
                        <LearnLink
                            article="chap-connection"
                            section="chap-connection/cannot-connect"
                            label={i18n.t('Why the app cannot connect')}
                        />
                    </div>

                    <Button onClick={() => navigate('/settings')}>
                        {i18n.t('Configure settings')}
                    </Button>
                </div>
            </div>
        );
    }

    return children;
};
