import i18n from '@dhis2/d2-i18n';
import { PageHeader } from '../../features/common-features/PageHeader/PageHeader';
import { BackToGuidedSetup } from '../../components/BackToGuidedSetup/BackToGuidedSetup';
import { JobsContent } from '../../components/PageContent/Jobs';
import styles from './JobsPage.module.css';

export const JobsPage: React.FC = () => (
    <>
        <PageHeader
            pageTitle={i18n.t('Active jobs')}
            pageDescription={i18n.t('View and manage currently running jobs and their status.')}
            learnArticle="jobs"
        />
        {/* The guided setup sends you here to follow its evaluations, and should be one click away. */}
        <BackToGuidedSetup className={styles.backButton} />
        <JobsContent />
    </>
);
