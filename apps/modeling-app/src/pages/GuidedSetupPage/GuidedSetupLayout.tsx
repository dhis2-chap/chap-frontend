import { useEffect, useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import { Button, CircularLoader, IconArrowLeft16, NoticeBox, Tag } from '@dhis2/ui';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ChapErrorNotice } from '../../components/ChapErrorNotice';
import { ID_MAIN_LAYOUT } from '../../components/layout/Layout';
import { PageHeader } from '../../features/common-features/PageHeader/PageHeader';
import { ReportBugDialog } from '../../features/common-features/ReportBugDialog/ReportBugDialog';
import { FEATURES, useExperimentalFeature } from '../../features/settings/Experimental';
import { SpecificationParameters } from '../BenchmarksPage/SpecificationParameters';
import { OverviewPage } from './OverviewPage';
import { Stepper } from './Stepper';
import { GUIDED_STEPS, useGuidedProgress } from './useGuidedProgress';
import styles from './GuidedSetupPage.module.css';

export const GuidedSetupLayout = () => {
    const progress = useGuidedProgress();
    const { pathname, search } = useLocation();
    const navigate = useNavigate();
    const [isReportingBug, setIsReportingBug] = useState(false);
    const experimental = useExperimentalFeature(FEATURES.GUIDED_SETUP);
    const step = GUIDED_STEPS.find(item => pathname.endsWith(`/${item}`));
    const isOverview = /^\/guided\/?$/.test(pathname);
    // Each step is a page of its own, so it opens at the top.
    useEffect(() => {
        document.getElementById(ID_MAIN_LAYOUT)?.scrollTo(0, 0);
    }, [pathname]);

    // Chap Core before 2.4.0 has no evaluations to follow, and the setup is off unless turned on under experimental features.
    if ((!progress.isVersionLoading && !progress.isAvailable) || (!experimental.isLoading && !experimental.enabled)) {
        return <Navigate to="/dashboard" replace />;
    }

    return (
        <>
            <PageHeader
                pageTitle={i18n.t('Decision support setup')}
                pageDescription={i18n.t('Three steps from your DHIS2 data to a prediction setup.')}
                learnArticle="decision-support-setup"
            />
            <div className={styles.experimental} data-test="guided-experimental">
                <Tag neutral>{i18n.t('Experimental')}</Tag>
                <span className={styles.muted}>
                    {i18n.t('Decision support setup is new and will change. Everything it makes is also in the menu. Tell us what works and what does not.')}
                </span>
                <Button small secondary onClick={() => setIsReportingBug(true)} dataTest="guided-report-bug">{i18n.t('Report a bug')}</Button>
            </div>
            {isReportingBug && <ReportBugDialog onClose={() => setIsReportingBug(false)} />}
            {progress.error ? (
                <ChapErrorNotice error={progress.error} title={i18n.t('Could not load your setup')} />
            ) : progress.isLoading ? (
                <CircularLoader />
            ) : isOverview ? (
                // The overview shows how a setup goes and lists the ones that have been started; with none there is only the first step.
                // With no setups yet, the import is opened as a new setup, so the refreshed dataset list does not replace the form while it shows the result.
                progress.importedDatasets.length ? <OverviewPage progress={progress} /> : <Navigate to="/guided/data?import=true" replace />
            ) : progress.isSetupMissing ? (
                <NoticeBox warning title={i18n.t('This setup no longer exists')}>
                    <Button small onClick={() => navigate('/guided')} dataTest="guided-all-setups">{i18n.t('All setups')}</Button>
                </NoticeBox>
            ) : !step ? (
                // Open on the step that is waiting.
                progress.isSpecificationLoading ? <CircularLoader /> : <Navigate to={progress.pathTo(progress.current)} replace />
            ) : !progress.isSpecificationLoading && GUIDED_STEPS.indexOf(step) > GUIDED_STEPS.indexOf(progress.current) ? (
                // Never open a step whose earlier steps are not done. Data that is gone keeps its id, so the first step can say so.
                <Navigate to={progress.isDatasetMissing ? `/guided/data${search}` : progress.pathTo(progress.current)} replace />
            ) : (
                <>
                    {progress.importedDatasets.length > 0 && (
                        <div className={styles.back}>
                            <Button small icon={<IconArrowLeft16 />} onClick={() => navigate('/guided')} dataTest="guided-all-setups">
                                {i18n.t('All setups')}
                            </Button>
                        </div>
                    )}
                    {progress.dataset && (
                        // The decision the setup supports names it; the backtest parameters tell it from a copy with the same data.
                        <div className={styles.setupHeader} data-test="guided-setup-header">
                            <h3 className={styles.title}>{progress.dataset.name}</h3>
                            {progress.copySource && <Tag neutral>{i18n.t('Copy, saved with its first evaluation')}</Tag>}
                            {progress.parameters && <SpecificationParameters specification={progress.parameters} />}
                        </div>
                    )}
                    <Stepper progress={progress} active={step} />
                    <div className={styles.page}>
                        {/* The data of a setup does not wait for its evaluation; the later steps do, with the steps staying in place. */}
                        {progress.isSpecificationLoading && step !== 'data' ? <CircularLoader /> : <Outlet context={progress} />}
                    </div>
                </>
            )}
        </>
    );
};
