import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useMutation } from '@tanstack/react-query';
import i18n from '@dhis2/d2-i18n';
import { FormProvider, useFieldArray, useWatch } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { Card } from '@dhis2-chap/ui';
import {
    Button,
    ButtonStrip,
    Help,
    NoticeBox,
    SingleSelectField,
    SingleSelectOption,
} from '@dhis2/ui';
import { NameInput } from '../ModelExecutionForm/Sections/NameInput';
import { PeriodSelector } from '../ModelExecutionForm/Sections/PeriodSelector';
import { LocationSelector } from '../ModelExecutionForm/Sections/LocationSelector';
import { ColumnDataItem, DatasetColumns } from './Sections/DatasetColumns';
import { MaskedRanges } from './Sections/MaskedRanges';
import { ModelSupport } from './Sections/ModelSupport';
import { type DatasetFormValues, EMPTY_COLUMN, resolveTargetColumn, useDatasetFormState } from './hooks/useDatasetFormState';
import { useCovariateSuggestions } from './hooks/useCovariateSuggestions';
import { getBacktestColumns, getModelSupport, getPrefillColumns } from './utils/datasetModels';
import { type DatasetImportSummary, useCreateDataset } from './hooks/useCreateDataset';
import { useInspectDataset } from './hooks/useInspectDataset';
import { SummaryModal } from '../ModelExecutionForm/SummaryModal';
import { NavigationConfirmModal } from '../NavigationConfirmModal';
import { ChapErrorNotice } from '../ChapErrorNotice';
import { InputCompletenessView } from '../InputCompleteness/InputCompletenessView';
import { ViewJobLogsModal } from '../JobsTable/JobActionsMenu/ViewJobLogsModal';
import { useNavigationBlocker } from '@/hooks/useNavigationBlocker';
import { useDhis2PeriodSettings } from '@/hooks/useDhis2PeriodSettings';
import { useModels } from '@/hooks/useModels';
import { useDatasets } from '@/hooks/useDatasets';
import { getPreviousDataItems } from './utils/previousDataItems';
import { getLegacyBacktestParameters, getMinimumEvaluationPeriods, toBacktestDefaults } from '../NewEvaluationForm/hooks/backtestDefaults';
import { useBacktestParameters } from '@/hooks/useBacktestParameters';
import { Features, useIsFeatureAvailable } from '@/hooks/useIsFeatureAvailable';
import { countPeriods } from '@/utils/periods';
import styles from './NewDatasetForm.module.css';

type Props = {
    /** Called with the new dataset, instead of offering where to go next. */
    onCreated?: (datasetId: number) => void;
    guidedSetup?: {
        signalField: ReactNode;
        saveMetadata?: (datasetId: number) => Promise<void>;
    };
    /** What the name stands for, where the page asks for something more specific than a dataset name. */
    nameLabel?: string;
    namePlaceholder?: string;
    submitLabel?: string;
};

export const NewDatasetForm = ({ onCreated, guidedSetup, nameLabel, namePlaceholder, submitLabel }: Props) => {
    const { settings, isLoading: isSettingsLoading, error: settingsError } = useDhis2PeriodSettings();
    const methods = useDatasetFormState(settings, !!guidedSetup);
    const [progress, setProgress] = useState('');
    const {
        createDataset,
        isSubmitting,
        error,
        isImporting,
        hasFailed,
        hasSucceeded,
        retry,
        summary,
        jobId,
        jobStatus,
        datasetId,
    } = useCreateDataset(settings, setProgress);
    const inspection = useInspectDataset(settings, setProgress);
    const navigate = useNavigate();
    const [shownSummary, setShownSummary] = useState<{ title: string; summary: DatasetImportSummary }>();
    const [shownLogsJobId, setShownLogsJobId] = useState<string>();
    const leftOutCount = new Set(summary?.rejected.map(item => item.orgUnit)).size;
    const allLeftOut = !!summary && leftOutCount > 0 && !summary.importedCount;
    const isBusy = isSubmitting || isImporting || hasSucceeded || inspection.isLoading;

    const { models, isLoading: isModelsLoading, error: modelsError } = useModels();
    const { suggestions } = useCovariateSuggestions(models);
    const { data: datasets } = useDatasets();
    const previousDataItems = useMemo(() => getPreviousDataItems(datasets ?? []), [datasets]);
    const columns = useFieldArray({ control: methods.control, name: 'columns' });
    const [columnValues, periodType, fromPeriodId, toPeriodId, chosenTarget] = useWatch({
        control: methods.control,
        name: ['columns', 'periodType', 'fromPeriodId', 'toPeriodId', 'targetColumn'],
    });
    const { isAvailable: isTargetColumnAvailable } = useIsFeatureAvailable(Features.DATASET_TARGET_COLUMN);
    const { isAvailable: isMaskingAvailable } = useIsFeatureAvailable(Features.DATASET_MASKED_RANGES);
    const backtestParameters = useBacktestParameters(periodType);
    const covariateNames = columnValues.map(column => column.covariateName.trim());
    const columnNames = [...new Set(covariateNames.filter(Boolean))];
    const targetColumn = resolveTargetColumn(columnNames, chosenTarget);
    const support = getModelSupport(targetColumn ? getBacktestColumns(columnNames, targetColumn) : columnNames, periodType, models ?? []);
    const isMissingTarget = isTargetColumnAvailable && columnNames.length > 0 && !targetColumn;
    // Chap masks only `disease_cases`, so it must be the target.
    const canMask = isMaskingAvailable && targetColumn === 'disease_cases';
    // Chap Core < 2.6.0 cannot save a target on the dataset.
    const toRequestValues = (data: DatasetFormValues) => ({
        ...data,
        targetColumn: isTargetColumnAvailable ? targetColumn : '',
        maskedRanges: canMask ? data.maskedRanges : [],
    });
    // Ranges use the dataset's period type and are disabled for other targets, so clear them then.
    useEffect(() => methods.setValue('maskedRanges', []), [periodType, canMask, methods]);
    // A check describes the inputs it ran on, so clear it once they change.
    useEffect(() => {
        const subscription = methods.watch(() => inspection.reset());
        return () => subscription.unsubscribe();
    }, [methods, inspection.reset]);
    const checkData = methods.handleSubmit(data => inspection.mutate(toRequestValues(data), {
        onSuccess: result => setShownSummary({ title: i18n.t('Data check'), summary: result }),
    }));
    const { saveMetadata } = guidedSetup ?? {};
    const metadata = useMutation({ mutationFn: saveMetadata });
    const savingFor = useRef<number>();
    useEffect(() => {
        if (datasetId == null || !saveMetadata || savingFor.current === datasetId) return;
        savingFor.current = datasetId;
        metadata.mutate(datasetId);
    }, [datasetId, saveMetadata, metadata.mutate]);
    const metadataReady = !saveMetadata || metadata.isSuccess;
    const reportedDatasetId = useRef<number>();
    useEffect(() => {
        // Once for each dataset, whatever the page passes as onCreated from one render to the next.
        // Locations that were left out are shown first; the notice about them has the button that moves on.
        if (!hasSucceeded || !metadataReady || datasetId == null || leftOutCount > 0 || reportedDatasetId.current === datasetId) return;
        reportedDatasetId.current = datasetId;
        onCreated?.(datasetId);
    }, [hasSucceeded, metadataReady, datasetId, leftOutCount, onCreated]);
    const hasPrefilled = useRef(false);
    useEffect(() => {
        if (!guidedSetup || hasPrefilled.current || !models?.length || columnValues.length !== 1) return;
        hasPrefilled.current = true;
        const covariates = getPrefillColumns(getModelSupport([], periodType, models)).filter(name => name !== 'disease_cases');
        const values = methods.getValues();
        methods.reset({
            ...values,
            columns: [...values.columns, ...covariates.map(covariateName => ({ ...EMPTY_COLUMN, covariateName }))],
        }, { keepDirty: true });
    }, [guidedSetup, models, periodType, columnValues.length, methods]);
    const periodCount = countPeriods(fromPeriodId, toPeriodId, settings.calendar);
    const minimumEvaluationPeriods = getMinimumEvaluationPeriods(
        periodType,
        backtestParameters.data ? toBacktestDefaults(backtestParameters.data) : getLegacyBacktestParameters(periodType),
    );
    const isTooShortToEvaluate = !!periodCount && !!minimumEvaluationPeriods && periodCount < minimumEvaluationPeriods;

    // Fill unnamed columns before adding new ones, so a suggestion names a row added with "Add column".
    const addColumns = (names: string[]) => {
        const emptyIndexes = covariateNames.flatMap((name, index) => (name ? [] : [index]));
        const toAdd = names.filter(name => !covariateNames.includes(name));
        toAdd.slice(0, emptyIndexes.length).forEach((name, i) => {
            methods.setValue(`columns.${emptyIndexes[i]}.covariateName`, name, { shouldDirty: true, shouldValidate: true });
        });
        columns.append(toAdd.slice(emptyIndexes.length).map(covariateName => ({ ...EMPTY_COLUMN, covariateName })));
    };

    const {
        showConfirmModal,
        handleConfirmNavigation,
        handleCancelNavigation,
    } = useNavigationBlocker({
        shouldBlock: !isSubmitting && !isImporting && !hasSucceeded && (methods.formState.isDirty || !!saveMetadata),
    });

    return (
        <>
            <FormProvider {...methods}>
                <div className={styles.container}>
                    <Card className={styles.formCard}>
                        <div className={styles.formWrapper}>
                            <form onSubmit={methods.handleSubmit(data => createDataset(toRequestValues(data)))}>
                                <fieldset className={styles.fields} disabled={isBusy}>
                                    <NameInput
                                        label={nameLabel ?? i18n.t('Dataset name')}
                                        placeholder={namePlaceholder ?? i18n.t('EWARS data 22-24')}
                                    />

                                    {guidedSetup && (
                                        <div className={styles.decisionFields}>
                                            <ColumnDataItem
                                                index={0}
                                                field={columns.fields[0]}
                                                label={i18n.t('Target data to predict')}
                                                suggestedItemIds={previousDataItems.get('disease_cases')}
                                            />
                                            {guidedSetup.signalField}
                                        </div>
                                    )}

                                    <PeriodSelector
                                        periodSettings={settings}
                                        periodSettingsError={settingsError}
                                        periodSettingsLoading={isSettingsLoading}
                                    />

                                    <LocationSelector />

                                    <DatasetColumns
                                        separateTarget={!!guidedSetup}
                                        columns={columns}
                                        suggestions={suggestions}
                                        onAddColumn={name => addColumns([name])}
                                        previousDataItems={previousDataItems}
                                    />

                                    {!guidedSetup && isTargetColumnAvailable && columnNames.length > 0 && (
                                        <SingleSelectField
                                            className={styles.targetColumn}
                                            label={i18n.t('Target column')}
                                            helpText={i18n.t('The column models predict. Evaluations of this dataset use it.')}
                                            selected={targetColumn}
                                            error={isMissingTarget}
                                            validationText={isMissingTarget ? i18n.t('Choose the column to predict') : undefined}
                                            onChange={({ selected }) => methods.setValue('targetColumn', selected, { shouldDirty: true })}
                                            dataTest="dataset-target-column-select"
                                        >
                                            {columnNames.map(name => (
                                                <SingleSelectOption key={name} value={name} label={name} />
                                            ))}
                                        </SingleSelectField>
                                    )}
                                    {isMaskingAvailable && (
                                        <MaskedRanges periodSettings={settings} isTargetSupported={canMask} />
                                    )}
                                </fieldset>

                                {isTooShortToEvaluate && (
                                    <NoticeBox warning title={i18n.t('Too short to evaluate')} className={styles.notice}>
                                        {i18n.t('This range has {{periodCount}} periods, but an evaluation with the default backtest parameters needs at least {{minimumEvaluationPeriods}}. You can still create the dataset.', {
                                            periodCount,
                                            minimumEvaluationPeriods,
                                        })}
                                    </NoticeBox>
                                )}

                                <div className={styles.buttons}>
                                    <ButtonStrip end>
                                        <Button
                                            secondary
                                            loading={inspection.isLoading}
                                            disabled={isBusy || isSettingsLoading || !!settingsError || isMissingTarget}
                                            onClick={() => checkData()}
                                            dataTest="dataset-check-button"
                                        >
                                            {i18n.t('Check data')}
                                        </Button>
                                        <Button
                                            primary
                                            type="submit"
                                            loading={isSubmitting}
                                            disabled={isBusy || isSettingsLoading || !!settingsError || isMissingTarget}
                                            dataTest="dataset-create-button"
                                        >
                                            {submitLabel ?? i18n.t('Create dataset')}
                                        </Button>
                                    </ButtonStrip>
                                </div>
                            </form>

                            <div role="status">
                                {(isSubmitting || inspection.isLoading) && <Help>{progress}</Help>}
                            </div>

                            {!!inspection.error && (
                                <ChapErrorNotice
                                    error={inspection.error}
                                    title={i18n.t('Could not check the data')}
                                    className={styles.notice}
                                />
                            )}

                            {inspection.data && (
                                <section className={styles.completeness}>
                                    <InputCompletenessView {...inspection.data.completeness} />
                                </section>
                            )}

                            {!!error && !allLeftOut && (
                                <ChapErrorNotice
                                    error={error}
                                    title={i18n.t('Could not create dataset')}
                                    className={styles.notice}
                                />
                            )}

                            {metadata.isError && datasetId != null && (
                                <NoticeBox error title={i18n.t('Data imported, but the signal policy could not be saved')}>
                                    <Button small onClick={() => metadata.mutate(datasetId)}>{i18n.t('Retry saving signal policy')}</Button>
                                </NoticeBox>
                            )}

                            {!!summary && leftOutCount > 0 && (
                                <NoticeBox
                                    warning={!allLeftOut}
                                    error={allLeftOut}
                                    title={allLeftOut ? i18n.t('Could not create dataset') : i18n.t('Some locations were left out')}
                                    className={styles.notice}
                                >
                                    {allLeftOut
                                        ? i18n.t('Every location is missing data or a shape, so nothing was imported.')
                                        : i18n.t('Chap left out {{count}} locations because of missing data or shapes.', {
                                                count: leftOutCount,
                                                defaultValue: 'Chap left out {{count}} location because of missing data or shapes.',
                                                defaultValue_plural: 'Chap left out {{count}} locations because of missing data or shapes.',
                                            })}
                                    <ButtonStrip className={styles.noticeActions}>
                                        <Button small onClick={() => setShownSummary({ title: i18n.t('Import summary'), summary })}>{i18n.t('View details')}</Button>
                                        {onCreated && hasSucceeded && metadataReady && datasetId != null && (
                                            <Button small primary onClick={() => onCreated(datasetId)} dataTest="dataset-continue-button">
                                                {i18n.t('Continue')}
                                            </Button>
                                        )}
                                    </ButtonStrip>
                                </NoticeBox>
                            )}

                            {isImporting && (
                                <NoticeBox title={i18n.t('Creating dataset')} className={styles.notice}>
                                    {i18n.t('The import is running in the background.')}
                                    {jobId && (
                                        <ButtonStrip className={styles.noticeActions}>
                                            <Button small onClick={() => setShownLogsJobId(jobId)}>{i18n.t('View logs')}</Button>
                                        </ButtonStrip>
                                    )}
                                </NoticeBox>
                            )}

                            {hasFailed && (
                                <NoticeBox error title={i18n.t('Dataset creation failed')} className={styles.notice}>
                                    <ButtonStrip>
                                        {jobId && (
                                            <Button small onClick={() => setShownLogsJobId(jobId)}>{i18n.t('View logs')}</Button>
                                        )}
                                        <Button small onClick={retry}>{i18n.t('Edit and retry')}</Button>
                                    </ButtonStrip>
                                </NoticeBox>
                            )}

                            {hasSucceeded && !onCreated && (
                                <NoticeBox valid title={i18n.t('Dataset created')} className={styles.notice}>
                                    <ButtonStrip>
                                        {datasetId != null && (
                                            <Button
                                                small
                                                primary
                                                onClick={() => navigate(`/evaluate/from-dataset?datasetId=${datasetId}`)}
                                                dataTest="dataset-new-evaluation-button"
                                            >
                                                {i18n.t('New evaluation')}
                                            </Button>
                                        )}
                                        <Button small onClick={() => navigate('/datasets')}>{i18n.t('View datasets')}</Button>
                                    </ButtonStrip>
                                </NoticeBox>
                            )}
                        </div>
                    </Card>

                    <aside className={styles.sidePanel}>
                        <Card>
                            <ModelSupport
                                support={support}
                                isLoading={isModelsLoading}
                                error={modelsError}
                                onAddColumns={addColumns}
                            />
                        </Card>
                    </aside>
                </div>
            </FormProvider>

            {jobId && shownLogsJobId === jobId && (
                <ViewJobLogsModal
                    jobId={jobId}
                    status={jobStatus}
                    onClose={() => setShownLogsJobId(undefined)}
                />
            )}

            {shownSummary && (
                <SummaryModal
                    title={shownSummary.title}
                    importSummary={shownSummary.summary}
                    orgUnitNames={shownSummary.summary.orgUnitNames}
                    onClose={() => setShownSummary(undefined)}
                />
            )}

            {showConfirmModal && (
                <NavigationConfirmModal
                    onConfirm={handleConfirmNavigation}
                    onCancel={handleCancelNavigation}
                />
            )}
        </>
    );
};
