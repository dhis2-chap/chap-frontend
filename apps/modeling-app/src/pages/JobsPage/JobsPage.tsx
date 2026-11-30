import i18n from '@dhis2/d2-i18n';
import { Button, IconArrowLeft16 } from '@dhis2/ui';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../../features/common-features/PageHeader/PageHeader';
import { JobsContent } from '../../components/PageContent/Jobs';
import styles from './JobsPage.module.css';

export const JobsPage: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    // The guided setup sends you here to follow its evaluations, and should be one click away.
    const returnTo = searchParams.get('returnTo');
    const canReturn = returnTo?.startsWith('/guided/');

    return (
        <>
            <PageHeader
                pageTitle={i18n.t('Active jobs')}
                pageDescription={i18n.t('View and manage currently running jobs and their status.')}
            />
            {canReturn && (
                <Button
                    className={styles.backButton}
                    small
                    icon={<IconArrowLeft16 />}
                    onClick={() => navigate(returnTo!)}
                    dataTest="jobs-back-to-guided"
                >
                    {i18n.t('Back to guided setup')}
                </Button>
            )}
            <JobsContent />
        </>
    );
};
