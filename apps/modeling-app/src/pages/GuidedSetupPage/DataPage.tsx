import i18n from '@dhis2/d2-i18n';
import { Button, NoticeBox } from '@dhis2/ui';
import { Card } from '@dhis2-chap/ui';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { NewDatasetForm } from '../../components/NewDatasetForm';
import { DatasetMaskedRanges } from '../../components/DatasetMaskedRanges';
import { StepNav } from './StepNav';
import { describeDataset, useGuided } from './useGuidedProgress';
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
                            {i18n.t('Start with the decision, such as when to send alert signals for suspected malaria. Then import the disease cases to predict from DHIS2, with the climate and population data the models use.')}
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
                    prefillColumns
                    nameLabel={i18n.t('Decision to support')}
                    namePlaceholder={i18n.t('Alert signals for suspected malaria')}
                    submitLabel={i18n.t('Import data')}
                />
            </>
        );
    }

    const columns = dataset.covariates ?? [];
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
                <div className={styles.list} data-test="guided-dataset">
                    <div className={styles.listItem}>
                        <span className={styles.itemLabel}>
                            <span className={styles.itemName}>{dataset.name}</span>
                            <span className={styles.muted}>{describeDataset(dataset)}</span>
                            {columns.length > 0 && (
                                <span className={styles.muted}>
                                    {i18n.t('Columns{{colon}} {{columns}}', { colon: ':', columns: columns.join(', '), interpolation: { escapeValue: false } })}
                                </span>
                            )}
                        </span>
                    </div>
                </div>
                <DatasetMaskedRanges maskedRanges={dataset.maskedRanges} />
            </Card>
            <StepNav next={pathTo('evaluate')} nextLabel={i18n.t('Continue to evaluation')} />
        </>
    );
};
