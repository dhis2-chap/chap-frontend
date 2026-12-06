import i18n from '@dhis2/d2-i18n';
import { Button, NoticeBox } from '@dhis2/ui';
import { Card } from '@dhis2-chap/ui';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { NewDatasetForm } from '../../components/NewDatasetForm';
import { DatasetDetails } from '../../components/PageContent/DatasetDetails/DatasetDetails';
import { StepNav } from './StepNav';
import { useGuided } from './useGuidedProgress';
import styles from './GuidedSetupPage.module.css';

/** A setup keeps the decision and the data it started with, so another decision or other data is another setup. */
const OtherSetups = () => {
    const navigate = useNavigate();
    return (
        <div className={styles.actions}>
            <Button small onClick={() => navigate('/guided')} dataTest="guided-other-setups">{i18n.t('Open another setup')}</Button>
            <Button small onClick={() => navigate('/guided/data?import=true')} dataTest="guided-new-setup">
                {i18n.t('Start a new setup')}
            </Button>
        </div>
    );
};

/** The first step starts a setup with the decision it supports and the data for it. */
export const DataPage = () => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { importedDatasets, dataset, isDatasetMissing, pathTo } = useGuided();
    // A link can suggest the decision, as a training workbook does with the participant's label in it.
    const [searchParams] = useSearchParams();
    const suggestedDecision = searchParams.get('name')?.trim().slice(0, 200) || undefined;
    const openEvaluation = async (datasetId: number) => {
        // The next step only opens for data the setup knows about.
        await queryClient.invalidateQueries({ queryKey: ['datasets'] });
        // In place of the import form, so going back does not open an empty one.
        navigate(pathTo('evaluate', datasetId), { replace: true });
    };

    if (isDatasetMissing) {
        return (
            <Card className={styles.card}>
                <NoticeBox warning title={i18n.t('This data no longer exists')}>
                    {i18n.t('Open another setup, or start a new one.')}
                </NoticeBox>
                <OtherSetups />
            </Card>
        );
    }

    // A setup starts with the decision it supports and the data for it.
    if (!dataset) {
        return (
            <>
                <div className={styles.sectionHeader}>
                    <div>
                        <h3 className={styles.title}>{i18n.t('What should the predictions help decide?')}</h3>
                        <p className={styles.description}>
                            {i18n.t('Choose what to predict, then the locations, periods and covariates to import from DHIS2.')}
                        </p>
                    </div>
                    {importedDatasets.length > 0 && (
                        <span className={styles.nowrap}>
                            <Button small onClick={() => navigate('/guided')}>{i18n.t('Open another setup')}</Button>
                        </span>
                    )}
                </div>
                <NewDatasetForm
                    onCreated={openEvaluation}
                    guidedSetup
                    nameLabel={i18n.t('Decision to support')}
                    namePlaceholder={i18n.t('Alert signals for suspected malaria')}
                    defaultName={suggestedDecision}
                    submitLabel={i18n.t('Import data')}
                />
            </>
        );
    }

    return (
        <>
            <Card className={styles.card}>
                <div className={styles.sectionHeader}>
                    <div>
                        <h3 className={styles.title}>{i18n.t('Decision and data of this setup')}</h3>
                        <p className={styles.description}>
                            {i18n.t('Another decision or other data has a setup of its own.')}
                        </p>
                    </div>
                    <OtherSetups />
                </div>
            </Card>
            <div data-test="guided-dataset">
                <DatasetDetails datasetId={dataset.id} />
            </div>
            <StepNav next={pathTo('evaluate')} nextLabel={i18n.t('Continue to evaluation')} />
        </>
    );
};
