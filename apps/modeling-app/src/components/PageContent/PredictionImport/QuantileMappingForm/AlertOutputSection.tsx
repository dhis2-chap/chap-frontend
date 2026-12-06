import i18n from '@dhis2/d2-i18n';
import {
    DataTable,
    DataTableBody,
    DataTableCell,
    DataTableColumnHeader,
    DataTableHead,
    DataTableRow,
    NoticeBox,
    Switch,
} from '@dhis2/ui';
import type { AlertPolicyRead, ApiError, OutbreakProbability } from '@dhis2-chap/ui';
import type { KeyboardEvent, MouseEvent } from 'react';
import { ThresholdCalculationStatus } from '../../../ThresholdTilesExplorer';
import { LearnLink } from '@/components/Learn';
import { DataItemSelect } from './DataItemSelect';
import styles from './QuantileMappingForm.module.css';
import type { usePolicyOutbreakIndicators } from '@/hooks/usePolicyOutbreakIndicators';

type Props = {
    policy?: AlertPolicyRead | null;
    policyOutputs: ReturnType<typeof usePolicyOutbreakIndicators>;
    useAlertOutputs: boolean;
    selectedProbability: OutbreakProbability;
    thresholdStrategyName?: string;
    thresholdParamsSummary: string;
    unavailableThresholdCount: number;
    isThresholdsLoading: boolean;
    areThresholdsPaused: boolean;
    thresholdsError: ApiError | null;
    outbreakIndicator?: string;
    outbreakIndicatorError?: string;
    endemicThreshold?: string;
    onToggleAlertOutputs: () => void;
    onAdjustAlertProbability: () => void;
    onChangeOutbreakIndicator: (id: string | null) => void;
    onChangeEndemicThreshold: (id: string | null) => void;
    onRetryThresholds?: () => void;
};

const SummaryItem = ({ label, value }: { label: string; value: string }) => (
    <div>
        <span className={styles.summaryLabel}>
            {label}
        </span>
        <span className={styles.summaryValue}>
            {value}
        </span>
    </div>
);

export const AlertOutputSection = ({
    policy,
    policyOutputs,
    useAlertOutputs,
    selectedProbability,
    thresholdStrategyName,
    thresholdParamsSummary,
    unavailableThresholdCount,
    isThresholdsLoading,
    areThresholdsPaused,
    thresholdsError,
    outbreakIndicator,
    outbreakIndicatorError,
    endemicThreshold,
    onToggleAlertOutputs,
    onAdjustAlertProbability,
    onChangeOutbreakIndicator,
    onChangeEndemicThreshold,
    onRetryThresholds,
}: Props) => {
    const handleAlertOutputKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onToggleAlertOutputs();
        }
    };

    const handleSwitchClick = (event: MouseEvent) => {
        event.stopPropagation();
    };

    return (
        <div className={styles.alertOutput}>
            <h3>
                {i18n.t('Signal output')}
                {' '}
                {/* With a policy the imported values are its level codes; without one they come from the thresholds set here. */}
                <LearnLink article={policy ? 'signal-policies' : 'thresholds'} variant="icon" />
            </h3>
            <div
                className={styles.alertOutputToggle}
                onClick={onToggleAlertOutputs}
                onKeyDown={handleAlertOutputKeyDown}
                role="button"
                tabIndex={0}
            >
                <div className={styles.alertOutputToggleText}>
                    <span className={styles.alertOutputToggleTitle}>
                        {i18n.t('Use signal outputs')}
                    </span>
                    <span className={styles.alertOutputToggleDescription}>
                        {policy
                            ? i18n.t('Import the signal level code from {{policy}}.', { policy: policy.name })
                            : i18n.t('Import 1 when an outbreak is likely, otherwise 0.')}
                    </span>
                </div>
                <span onClick={handleSwitchClick}>
                    <Switch
                        checked={useAlertOutputs}
                        onChange={onToggleAlertOutputs}
                    />
                </span>
            </div>
            {useAlertOutputs && (
                <>
                    <ThresholdCalculationStatus
                        isLoading={policy ? policyOutputs.isLoading : isThresholdsLoading}
                        isPaused={policy ? policyOutputs.isPaused : areThresholdsPaused}
                        error={policy ? policyOutputs.error : thresholdsError}
                        onRetry={policy ? policyOutputs.retry : onRetryThresholds}
                    />
                    {policy ? (
                        <>
                            <DataTable>
                                <DataTableHead>
                                    <DataTableRow>
                                        <DataTableColumnHeader>{i18n.t('Signal level')}</DataTableColumnHeader>
                                        <DataTableColumnHeader>{i18n.t('Imported value')}</DataTableColumnHeader>
                                    </DataTableRow>
                                </DataTableHead>
                                <DataTableBody>
                                    <DataTableRow>
                                        <DataTableCell>{i18n.t('No signal')}</DataTableCell>
                                        <DataTableCell>{policy.noAlertOutputCode ?? '0'}</DataTableCell>
                                    </DataTableRow>
                                    {(policy.levels ?? []).map(level => (
                                        <DataTableRow key={level.name}>
                                            <DataTableCell>{level.name}</DataTableCell>
                                            <DataTableCell>{level.outputCode}</DataTableCell>
                                        </DataTableRow>
                                    ))}
                                </DataTableBody>
                            </DataTable>
                            {policyOutputs.isReady && policyOutputs.skippedCount > 0 && (
                                <NoticeBox warning>
                                    {i18n.t('One region-period result is missing and will be skipped.', {
                                        count: policyOutputs.skippedCount,
                                        defaultValue_plural: '{{count}} region-period results are missing and will be skipped.',
                                    })}
                                </NoticeBox>
                            )}
                        </>
                    ) : (
                        <>
                            {!isThresholdsLoading && !thresholdsError && unavailableThresholdCount > 0 && (
                                <NoticeBox warning title={i18n.t('Some outbreak indicators will be skipped')}>
                                    {i18n.t('One region has forecast periods without thresholds. Only outbreak indicators for those periods will be skipped; indicators for periods with thresholds will still be imported.', {
                                        count: unavailableThresholdCount,
                                        defaultValue_plural: '{{count}} regions have forecast periods without thresholds. Only outbreak indicators for those periods will be skipped; indicators for periods with thresholds will still be imported.',
                                    })}
                                </NoticeBox>
                            )}
                            <div className={styles.alertSummary}>
                                <SummaryItem
                                    label={i18n.t('Minimum outbreak probability')}
                                    value={`${selectedProbability}%`}
                                />
                                {thresholdStrategyName && (
                                    <SummaryItem
                                        label={i18n.t('Threshold strategy')}
                                        value={thresholdStrategyName}
                                    />
                                )}
                                <SummaryItem
                                    label={i18n.t('Threshold parameters')}
                                    value={thresholdParamsSummary}
                                />
                                <button
                                    type="button"
                                    className={styles.tertiaryActionButton}
                                    onClick={onAdjustAlertProbability}
                                >
                                    {i18n.t('Adjust')}
                                </button>
                            </div>
                        </>
                    )}
                    <div className={styles.outbreakIndicatorField}>
                        <DataItemSelect
                            label={i18n.t('Outbreak indicator')}
                            value={outbreakIndicator}
                            dataElementsOnly
                            onChange={onChangeOutbreakIndicator}
                            error={outbreakIndicatorError}
                        />
                    </div>
                    {!policy && (
                        <div className={styles.outbreakIndicatorField}>
                            <DataItemSelect
                                label={i18n.t('Endemic threshold (optional)')}
                                value={endemicThreshold}
                                dataElementsOnly
                                onChange={onChangeEndemicThreshold}
                            />
                        </div>
                    )}
                </>
            )}
        </div>
    );
};
