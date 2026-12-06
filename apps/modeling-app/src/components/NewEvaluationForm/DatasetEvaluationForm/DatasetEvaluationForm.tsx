import i18n from '@dhis2/d2-i18n';
import {
    Button,
    ButtonStrip,
    CircularLoader,
    NoticeBox,
    SingleSelectField,
    SingleSelectOption,
} from '@dhis2/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { ApiError, BacktestsService, Card, type JobResponse, type ModelSpecRead } from '@dhis2-chap/ui';
import { useNavigationBlocker } from '@/hooks/useNavigationBlocker';
import { Features, useIsFeatureAvailable } from '@/hooks/useIsFeatureAvailable';
import { NavigationConfirmModal } from '../../NavigationConfirmModal';
import { NameInput } from '../../ModelExecutionForm/Sections/NameInput';
import { ChapErrorNotice } from '../../ChapErrorNotice';
import { TUNE } from '../ModelConfigurationSelect';
import { getPackageModels, type ModelChoice, ModelConfigurations } from '../ModelConfigurations/ModelConfigurations';
import { getAuthorLine } from '../../ModelExecutionForm/Sections/ModelSelector/ModelSelectionModal/ModelSelectionModal';
import { getDefaultModel, getTemplateName, groupByTemplate } from '@/utils/configuredModelName';
import { DEFAULT_TRIALS, findModelTemplate, getTunedOptions, startTuning } from '@/utils/modelTuning';
import { useDatasets } from '@/hooks/useDatasets';
import { useModelsToEvaluate } from '@/hooks/useModelsToEvaluate';
import { datasetSupportsModel, getBacktestColumns } from '../../NewDatasetForm/utils/datasetModels';
import { BacktestParameterFields } from '../BacktestParameterFields';
import { ForecastHorizonNotice } from '../ForecastHorizonNotice';
import { useForecastHorizonValidation } from '../hooks/useForecastHorizonValidation';
import { backtestParametersSchema } from '../hooks/backtestParameters';
import { getLegacyBacktestParameters, getMinimumEvaluationPeriods } from '../hooks/backtestDefaults';
import { countPeriods } from '@/utils/periods';
import { isImportedDataset } from '@/utils/isImportedDataset';
import { ModelsSelector } from './ModelsSelector';
import { fetchRunnableModel } from '@/hooks/modelsQuery';
import { hasRevisionMismatch } from '@/utils/modelHealth';
import { ModelHealthNotice } from '../../ModelHealth/ModelHealth';
import styles from './DatasetEvaluationForm.module.css';

const schema = z.object({
    name: z.string().trim().min(1, { message: i18n.t('Name is required') }),
    datasetId: z.string(),
    targetColumn: z.string(),
    backtestParameters: backtestParametersSchema.optional(),
    // One row per configuration to evaluate; a modeling package can have several.
    models: z.array(z.object({
        templateName: z.string(),
        // The configured model to evaluate; none while the row tunes, or before a configuration is chosen.
        name: z.string().optional(),
        // Set when the row tunes the modeling package; an empty count uses the backend default.
        tuningTrials: z.number().or(z.nan()).optional(),
    })).min(1),
});

type FormValues = z.infer<typeof schema>;

type Props = {
    initialDatasetId?: string;
    initialValues?: { name?: string; modelNames?: string[] };
    benchmarkContext?: boolean;
};

export const DatasetEvaluationForm = ({ initialDatasetId = '', initialValues, benchmarkContext = false }: Props) => {
    const datasets = useDatasets();
    const { models, modelTemplates, isLoading: isModelsLoading, error: modelsError } = useModelsToEvaluate();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { isAvailable: isMultiModelAvailable, isLoading: isVersionLoading } = useIsFeatureAvailable(Features.MULTI_MODEL_BACKTESTS);
    const { isAvailable: isTargetColumnAvailable } = useIsFeatureAvailable(Features.BACKTEST_TARGET_COLUMN);
    const { isAvailable: canTune } = useIsFeatureAvailable(Features.HYPERPARAMETER_TUNING);

    const methods = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            name: initialValues?.name ?? '',
            datasetId: initialDatasetId,
            targetColumn: '',
            models: initialValues?.modelNames?.map(name => ({ templateName: getTemplateName({ name }), name })) ?? [],
        },
    });
    const [datasetId, targetColumn, chosenRows, backtestParameters] = useWatch({
        control: methods.control,
        name: ['datasetId', 'targetColumn', 'models', 'backtestParameters'],
    });

    const dataset = datasets.data?.find(item => String(item.id) === datasetId);
    const savedDatasets = datasets.data?.filter(item => item.id != null) ?? [];
    // The datasets people imported, and the one the form was opened with.
    const datasetOptions = savedDatasets.filter(item => isImportedDataset(item) || item === dataset);
    const periodCount = countPeriods(dataset?.firstPeriod, dataset?.lastPeriod);
    const effectiveParameters = backtestParameters ?? getLegacyBacktestParameters(dataset?.periodType);
    const requiredPeriodCount = getMinimumEvaluationPeriods(dataset?.periodType, effectiveParameters);
    const isTooShort = periodCount != null && !!requiredPeriodCount && periodCount < requiredPeriodCount;
    const columns = dataset?.covariates ?? [];
    const defaultTargetColumn = columns.includes('disease_cases') ? 'disease_cases' : '';
    // Chap Core 2.6.0+ saves the target on the dataset; older versions take it per evaluation (2.4.0+) or always use disease_cases.
    const datasetTargetColumn = dataset?.targetColumn;
    const selectedTargetColumn = datasetTargetColumn
        ?? (isTargetColumnAvailable && columns.includes(targetColumn) ? targetColumn : defaultTargetColumn);
    const backtestColumns = getBacktestColumns(columns, selectedTargetColumn);
    const compatibleModels = models?.filter(model => (
        dataset && selectedTargetColumn &&
        datasetSupportsModel(backtestColumns, dataset.periodType ?? '', model)
    )) ?? [];
    // The picker offers each modeling package once, with its default configuration; the configurations are chosen below it.
    const packages = groupByTemplate(compatibleModels);
    const pickerModels = getPackageModels(packages, modelTemplates);
    // A copied model that this data cannot run is left out, as it is from the picker.
    const rows = chosenRows.filter(row => packages.has(row.templateName));
    const choices = rows.map((row): ModelChoice & { model?: ModelSpecRead; defaultModel?: ModelSpecRead } => {
        const items = packages.get(row.templateName) ?? [];
        const defaultModel = getDefaultModel(items);
        const template = findModelTemplate(modelTemplates, defaultModel);
        const model = items.find(item => item.name === row.name);
        return {
            templateName: row.templateName,
            displayName: template?.displayName || defaultModel?.displayName || row.templateName,
            author: defaultModel ? getAuthorLine(defaultModel) : '',
            // A configuration chosen in another row is not offered again.
            configurations: items.filter(item => item === model || !rows.some(other => other.name === item.name)),
            selected: row.tuningTrials !== undefined ? TUNE : model?.id,
            template,
            trials: row.tuningTrials ?? DEFAULT_TRIALS,
            comparesWithDefault: !!defaultModel,
            model,
            defaultModel,
        };
    });
    const tunedChoices = choices.filter(choice => canTune && choice.selected === TUNE && choice.defaultModel && getTunedOptions(choice.template).length);
    // The chosen configurations, and the default of each tuned modeling package, which tuning is compared with.
    const selectedModels = [...new Set(choices.flatMap(choice => (choice.selected === TUNE ? choice.defaultModel : choice.model) ?? []))];
    const setRows = (next: FormValues['models']) => methods.setValue('models', next, { shouldDirty: true });
    const updateRow = (index: number, row: FormValues['models'][number]) => setRows(rows.map((other, at) => at === index ? row : other));
    const forecastHorizon = useForecastHorizonValidation(selectedModels, effectiveParameters?.nPeriods);
    // A configuration row added but left empty must be filled in or removed first.
    const canSubmit = selectedModels.length > 0 && choices.every(choice => choice.selected !== undefined) && !!selectedTargetColumn && !selectedModels.some(hasRevisionMismatch) &&
        !!dataset?.periodType && !isTooShort && dataset?.id != null && !forecastHorizon.isBlocked;

    const openResults = (id?: number) => navigate(benchmarkContext && id != null ? `/evaluate/benchmarks/${id}` : '/jobs');
    const tuning = useMutation<JobResponse, Error, Parameters<typeof startTuning>[0][]>({
        // After a failure the mutation retains the remaining requests, so retry never repeats a queued job.
        mutationFn: ([request]) => startTuning(request),
        onSuccess: (_, [request, ...remaining]) => {
            queryClient.invalidateQueries({ queryKey: ['jobs'] });
            if (remaining.length) tuning.mutate(remaining);
            else openResults(request.backtestSpecificationId);
        },
    });

    const createEvaluation = useMutation<number | undefined, ApiError | Error, FormValues>({
        mutationFn: async ({ name, backtestParameters }: FormValues) => {
            const runnableModels = await Promise.all(
                selectedModels.map(model => fetchRunnableModel(queryClient, model.id)),
            );
            const request = {
                name,
                datasetId: dataset!.id!,
                ...(isTargetColumnAvailable && !datasetTargetColumn && { targetColumn: selectedTargetColumn }),
                ...(backtestParameters ?? getLegacyBacktestParameters(dataset!.periodType)),
            };
            const modelIds = runnableModels.map(model => model.name);
            if (isMultiModelAvailable) {
                const { specificationId } = await BacktestsService.createBacktestsV1AnalyticsCreateBacktestsPost({ ...request, modelIds });
                return specificationId;
            }
            // Chap Core < 2.4.0 has no multi-model endpoint: queue one backtest per model,
            // named like the multi-model endpoint does, and keep failed models selected for retry.
            const results = await Promise.allSettled(modelIds.map(modelId => (
                BacktestsService.createBacktestV1AnalyticsCreateBacktestPost({ ...request, name: `${name}/${modelId}`, modelId })
            )));
            const failed = results.filter((result): result is PromiseRejectedResult => result.status === 'rejected');
            if (failed.length) {
                setRows(selectedModels.filter((_, index) => results[index].status === 'rejected').map(({ name }) => ({ templateName: getTemplateName({ name }), name })));
                throw failed[0].reason;
            }
        },
        onSettled: () => queryClient.invalidateQueries({ queryKey: ['jobs'] }),
        onSuccess: (specificationId, { name }) => {
            const requests = specificationId == null ? [] : tunedChoices.map(choice => ({
                name,
                modelName: choice.displayName,
                modelTemplateId: choice.template!.id,
                backtestSpecificationId: specificationId,
                // Tuned with the covariates the default configuration comes with.
                additionalContinuousCovariates: choice.defaultModel!.additionalContinuousCovariates ?? [],
                nTrials: choice.trials,
            }));
            if (requests.length) tuning.mutate(requests);
            else openResults(specificationId);
        },
    });

    const {
        showConfirmModal,
        handleConfirmNavigation,
        handleCancelNavigation,
    } = useNavigationBlocker({
        shouldBlock: !createEvaluation.isLoading && !createEvaluation.isSuccess && methods.formState.isDirty,
    });

    if (datasets.isLoading || isModelsLoading || isVersionLoading) {
        return (
            <div className={styles.loadingContainer}>
                <CircularLoader />
            </div>
        );
    }

    if (datasets.error || modelsError) {
        return (
            <div className={styles.container}>
                <ChapErrorNotice
                    error={datasets.error ?? modelsError}
                    title={i18n.t('Error loading datasets or models')}
                />
            </div>
        );
    }

    // The regular evaluations are already queued. Retry only the tuning request if it failed.
    if (tuning.isLoading) return <CircularLoader small />;
    if (tuning.isError && tuning.variables) {
        const remaining = tuning.variables;
        return (
            <ChapErrorNotice error={tuning.error} title={i18n.t('Evaluation queued, but tuning could not start')}>
                <ButtonStrip>
                    <Button onClick={() => tuning.mutate(remaining)}>{i18n.t('Retry tuning')}</Button>
                    <Button onClick={() => openResults(remaining[0].backtestSpecificationId)}>{i18n.t('Continue without tuning')}</Button>
                </ButtonStrip>
            </ChapErrorNotice>
        );
    }

    if (!savedDatasets.length) {
        return (
            <div className={styles.container}>
                <NoticeBox title={i18n.t('No saved datasets yet')}>
                    {benchmarkContext
                        ? i18n.t('Save a dataset first, then return here to run models in a benchmark.')
                        : i18n.t('Save a dataset first, then return here to run an evaluation.')}
                    <ButtonStrip className={styles.emptyActions}>
                        <Button small primary onClick={() => navigate('/datasets/new')}>
                            {i18n.t('New dataset')}
                        </Button>
                    </ButtonStrip>
                </NoticeBox>
            </div>
        );
    }

    return (
        <FormProvider {...methods}>
            <div className={styles.container}>
                <Card>
                    <form
                        className={styles.formWrapper}
                        noValidate
                        onSubmit={methods.handleSubmit((values) => {
                            if (canSubmit && !createEvaluation.isLoading) {
                                createEvaluation.mutate(values);
                            }
                        })}
                    >
                        {benchmarkContext && (
                            <NoticeBox title={i18n.t('How benchmarks work')}>
                                {i18n.t('Runs with the same dataset, target column and backtest parameters appear in the same benchmark. The job name labels your model runs; it does not create a separate benchmark.')}
                            </NoticeBox>
                        )}
                        <NameInput
                            disabled={createEvaluation.isLoading}
                            label={benchmarkContext ? i18n.t('Job name') : undefined}
                            placeholder={benchmarkContext ? i18n.t('Benchmark model runs') : undefined}
                        />

                        <div>
                            <SingleSelectField
                                label={i18n.t('Dataset')}
                                selected={datasetId}
                                disabled={createEvaluation.isLoading}
                                dataTest="evaluation-dataset-select"
                                helpText={datasetOptions.length ? undefined : i18n.t('No imported datasets yet')}
                                onChange={({ selected }) => {
                                    methods.setValue('datasetId', selected, { shouldDirty: true });
                                    methods.setValue('targetColumn', '', { shouldDirty: true });
                                    // Keep a copied model when choosing the first dataset.
                                    if (datasetId) setRows([]);
                                    createEvaluation.reset();
                                }}
                            >
                                {datasetOptions.map(item => (
                                    <SingleSelectOption key={item.id} value={String(item.id)} label={item.name} />
                                ))}
                            </SingleSelectField>
                        </div>

                        {(isTargetColumnAvailable || datasetTargetColumn) && (
                            <SingleSelectField
                                label={i18n.t('Target column')}
                                helpText={datasetTargetColumn
                                    ? i18n.t('Set on the dataset.')
                                    : i18n.t('The dataset column the models predict and are scored against.')}
                                selected={selectedTargetColumn}
                                disabled={!dataset || !!datasetTargetColumn || createEvaluation.isLoading}
                                dataTest="evaluation-target-column-select"
                                onChange={({ selected }) => {
                                    methods.setValue('targetColumn', selected, { shouldDirty: true });
                                    createEvaluation.reset();
                                }}
                            >
                                {columns.map(column => (
                                    <SingleSelectOption key={column} value={column} label={column} />
                                ))}
                            </SingleSelectField>
                        )}

                        <ModelsSelector
                            models={pickerModels}
                            selectedModels={pickerModels.filter(model => rows.some(row => row.templateName === getTemplateName(model)))}
                            disabled={createEvaluation.isLoading}
                            disabledReason={!dataset ? i18n.t('Pick a dataset first') : !selectedTargetColumn ? i18n.t('Pick a target column first') : undefined}
                            packages
                            onChange={selected => setRows(selected.flatMap((model) => {
                                const templateName = getTemplateName(model);
                                const kept = rows.filter(row => row.templateName === templateName);
                                return kept.length ? kept : [{ templateName, name: model.name }];
                            }))}
                        >
                            {rows.length > 0 && (
                                <ModelConfigurations
                                    choices={choices}
                                    columns={backtestColumns}
                                    disabled={createEvaluation.isLoading}
                                    onChange={(index, selected) => updateRow(index, selected === TUNE
                                        ? { templateName: rows[index].templateName, tuningTrials: DEFAULT_TRIALS }
                                        : { templateName: rows[index].templateName, name: selected.name })}
                                    onTrialsChange={(index, count) => updateRow(index, { templateName: rows[index].templateName, tuningTrials: count })}
                                    onRemove={index => setRows(rows.filter((_, at) => at !== index))}
                                    onAdd={index => setRows([...rows.slice(0, index + 1), { templateName: rows[index].templateName }, ...rows.slice(index + 1)])}
                                />
                            )}
                        </ModelsSelector>

                        {selectedModels.map(model => (
                            <ModelHealthNotice key={model.id} model={model} />
                        ))}

                        {dataset && selectedTargetColumn && !compatibleModels.length && (
                            <NoticeBox warning title={i18n.t('No compatible model')}>
                                {i18n.t('No configured model matches this dataset’s covariates and period type.')}
                            </NoticeBox>
                        )}

                        <BacktestParameterFields periodType={dataset?.periodType} periodCount={periodCount} disabled={createEvaluation.isLoading} />
                        <ForecastHorizonNotice validation={forecastHorizon} />

                        {isTooShort && (
                            <NoticeBox warning title={i18n.t('Dataset too short')}>
                                {i18n.t('This dataset has {{periodCount}} periods, but an evaluation needs at least {{requiredPeriodCount}}.', {
                                    periodCount,
                                    requiredPeriodCount,
                                })}
                            </NoticeBox>
                        )}

                        <div className={styles.buttons}>
                            <ButtonStrip end>
                                <Button
                                    primary
                                    type="submit"
                                    loading={createEvaluation.isLoading}
                                    disabled={!canSubmit || createEvaluation.isLoading}
                                >
                                    {benchmarkContext ? i18n.t('Run benchmark') : i18n.t('Start evaluation')}
                                </Button>
                            </ButtonStrip>
                        </div>

                        {createEvaluation.error && (
                            <ChapErrorNotice
                                error={createEvaluation.error}
                                title={i18n.t('Could not start evaluation')}
                            />
                        )}
                    </form>
                </Card>
            </div>

            {showConfirmModal && (
                <NavigationConfirmModal
                    onConfirm={handleConfirmNavigation}
                    onCancel={handleCancelNavigation}
                />
            )}
        </FormProvider>
    );
};
