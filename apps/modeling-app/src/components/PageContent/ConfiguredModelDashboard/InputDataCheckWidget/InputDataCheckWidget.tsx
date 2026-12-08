import { useMemo } from 'react';
import i18n from '@dhis2/d2-i18n';
import { Button, CircularLoader } from '@dhis2/ui';
import { Widget } from '@dhis2-chap/ui';
import type { PredictionSetupReadWithPredictions } from '@dhis2-chap/ui';
import { useNavigate } from 'react-router-dom';
import { useDataset } from '../../../../hooks/useDataset';
import { getChapErrorLabel } from '../../../../utils/chapErrors';
import { calculateInputCompleteness, getInputVariables, indexObservations } from '../../../InputCompleteness/inputCompleteness';
import { LearnLink } from '@/components/Learn';
import styles from './InputDataCheckWidget.module.css';

type Props = {
    predictionSetup?: PredictionSetupReadWithPredictions;
    latestDatasetId?: number;
};

export const InputDataCheckWidget = ({ predictionSetup, latestDatasetId }: Props) => {
    const navigate = useNavigate();
    const { data: dataset, error, isLoading } = useDataset(latestDatasetId);

    // Expected locations follow the setup, not the dataset, so locations absent from the saved data still count as gaps.
    const latest = useMemo(() => {
        if (!dataset?.lastPeriod || !predictionSetup) return undefined;
        return calculateInputCompleteness(
            indexObservations(dataset.observations),
            [dataset.lastPeriod],
            predictionSetup.orgUnits,
            getInputVariables(dataset.targetColumn ?? 'disease_cases', dataset.covariates),
        )[0];
    }, [dataset, predictionSetup]);

    const renderContent = () => {
        if (latestDatasetId == null) {
            return <span className={styles.muted}>{i18n.t('Run a prediction to check its input data.')}</span>;
        }
        if (isLoading) return <CircularLoader small />;
        if (error || !dataset) {
            return <span className={styles.muted}>{getChapErrorLabel(error, i18n.t('Unable to load input data.'))}</span>;
        }
        if (!latest?.expected) {
            return <span className={styles.muted}>{i18n.t('Completeness unavailable for this dataset.')}</span>;
        }
        return (
            <>
                <span className={styles.muted}>
                    {i18n.t('Latest period ({{period}})', { period: latest.period })}
                </span>
                <span className={styles.value} data-test="input-data-check-latest">
                    {i18n.t('{{percent}}% complete', { percent: ((latest.completeness ?? 0) * 100).toFixed(0) })}
                    {latest.missing.length > 0 && (
                        <span className={styles.muted}>
                            {' · '}
                            {i18n.t('{{count}} locations with gaps', {
                                count: latest.missing.length,
                                defaultValue: '{{count}} location with gaps',
                                defaultValue_plural: '{{count}} locations with gaps',
                            })}
                        </span>
                    )}
                </span>
            </>
        );
    };

    return (
        <Widget
            header={(
                <span className={styles.headerTitle}>
                    {i18n.t('Latest input data')}
                    <LearnLink article="datasets" section="datasets/check-the-data" variant="icon" />
                </span>
            )}
            noncollapsible
        >
            <div className={styles.content}>
                {renderContent()}
                {latestDatasetId != null && (
                    <Button small secondary onClick={() => navigate(`/datasets/${latestDatasetId}`)}>
                        {i18n.t('View dataset')}
                    </Button>
                )}
            </div>
        </Widget>
    );
};
