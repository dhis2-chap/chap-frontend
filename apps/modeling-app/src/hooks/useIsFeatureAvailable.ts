import { isVersionCompatible } from '../utils/compareVersions';
import { useChapStatus, useRoute } from '@dhis2-chap/ui';

/**
 * Centralized feature toggle configuration.
 * Maps feature names to their minimum required Chap backend version.
 */
export const FEATURE_MIN_VERSIONS = {
    datasetDownload: '1.1.5',
    metricsDownload: '1.4.1',
    multiModelBacktests: '2.4.0',
    benchmarks: '2.4.0',
    backtestParameters: '2.4.0',
    backtestTargetColumn: '2.4.0',
    // Chap raises alerts when a prediction run finishes from 2.5.0.
    predictionAlerts: '2.5.0',
    // Chap records the alert policy each prediction ran with from 2.6.0.
    predictionAlertPolicy: '2.6.0',
    // Signal policies are listed from 2.4.0, but their output codes, which the Signal policies page sets and edits, come in 2.6.0.
    signalPolicies: '2.6.0',
    jobDiagnostics: '2.6.0',
    // Chap 2.7.0 still answers 409 for jobs that did not fail.
    completedJobDiagnostics: '2.8.0',
    datasetTargetColumn: '2.6.0',
    datasetMaskedRanges: '2.6.0',
    datasetObservationColumns: '2.7.0',
    outbreakMetrics: '2.6.0',
    // Chap compares prediction setups with a baseline model from 2.6.0.
    predictionMonitoring: '2.6.0',
    // Chap tunes the hyperparameters of a modeling package from 2.9.0.
    hyperparameterTuning: '2.9.0',
    // Chap estimates how much of the best model's lead is luck from 2.9.0.
    selectionBias: '2.9.0',
} as const;

/**
 * Exported feature keys for type-safe usage throughout the codebase.
 */
export const Features = {
    DATASET_DOWNLOAD: 'datasetDownload',
    METRICS_DOWNLOAD: 'metricsDownload',
    MULTI_MODEL_BACKTESTS: 'multiModelBacktests',
    BENCHMARKS: 'benchmarks',
    BACKTEST_PARAMETERS: 'backtestParameters',
    BACKTEST_TARGET_COLUMN: 'backtestTargetColumn',
    PREDICTION_ALERTS: 'predictionAlerts',
    PREDICTION_ALERT_POLICY: 'predictionAlertPolicy',
    SIGNAL_POLICIES: 'signalPolicies',
    JOB_DIAGNOSTICS: 'jobDiagnostics',
    COMPLETED_JOB_DIAGNOSTICS: 'completedJobDiagnostics',
    DATASET_TARGET_COLUMN: 'datasetTargetColumn',
    DATASET_MASKED_RANGES: 'datasetMaskedRanges',
    DATASET_OBSERVATION_COLUMNS: 'datasetObservationColumns',
    OUTBREAK_METRICS: 'outbreakMetrics',
    PREDICTION_MONITORING: 'predictionMonitoring',
    HYPERPARAMETER_TUNING: 'hyperparameterTuning',
    SELECTION_BIAS: 'selectionBias',
} as const;

export type Feature = keyof typeof FEATURE_MIN_VERSIONS;

export const useIsFeatureAvailable = (feature: Feature) => {
    const { route } = useRoute();
    const { status, isLoading } = useChapStatus({ route });

    const isAvailable = status?.chap_core_version
        ? isVersionCompatible(status.chap_core_version, FEATURE_MIN_VERSIONS[feature])
        : false;

    return { isAvailable, isLoading };
};
