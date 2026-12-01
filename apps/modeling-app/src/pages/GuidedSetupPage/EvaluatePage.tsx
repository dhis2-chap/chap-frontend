import { useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import { Button, ButtonStrip, CircularLoader, NoticeBox } from '@dhis2/ui';
import { ApiError, BacktestsService, Card, MakeBacktestsRequest, ModelSpecRead } from '@dhis2-chap/ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useGuidedReturnQuery } from '../../components/BackToGuidedSetup/BackToGuidedSetup';
import { ChapErrorNotice } from '../../components/ChapErrorNotice';
import { ModelHealthNotice } from '../../components/ModelHealth/ModelHealth';
import { sortByReadiness } from '../../components/ModelExecutionForm/Sections/ModelSelector/ModelSelectionModal/ModelSelectionModal';
import { datasetSupportsModel, getBacktestColumns } from '../../components/NewDatasetForm/utils/datasetModels';
import { BacktestParameterFields } from '../../components/NewEvaluationForm/BacktestParameterFields';
import { ForecastHorizonNotice } from '../../components/NewEvaluationForm/ForecastHorizonNotice';
import { getMinimumEvaluationPeriods } from '../../components/NewEvaluationForm/hooks/backtestDefaults';
import { type BacktestParameters, backtestParametersSchema } from '../../components/NewEvaluationForm/hooks/backtestParameters';
import { useForecastHorizonValidation } from '../../components/NewEvaluationForm/hooks/useForecastHorizonValidation';
import { ModelsSelector } from '../../components/NewEvaluationForm/DatasetEvaluationForm/ModelsSelector/ModelsSelector';
import { fetchRunnableModel } from '../../hooks/modelsQuery';
import { Features, useIsFeatureAvailable } from '../../hooks/useIsFeatureAvailable';
import { useModelsToEvaluate } from '../../hooks/useModelsToEvaluate';
import { useModelTemplates } from '../../hooks/useModelTemplates';
import { getConfigurationName, getTemplateName } from '../../utils/configuredModelName';
import { hasRevisionMismatch } from '../../utils/modelHealth';
import { countPeriods } from '../../utils/periods';
import { BenchmarkRunsIndicator } from '../BenchmarksPage/BenchmarkRunsIndicator';
import { BenchmarkTable } from '../BenchmarksPage/BenchmarkTable';
import { getModelsWithRun, makeBenchmarkRequest } from '../BenchmarksPage/benchmarkUtils';
import { backtestSpecificationQuery } from '../BenchmarksPage/useBacktestSpecification';
import { CustomConfigurationModal } from './CustomConfigurationModal';
import { FailedRunsNotice } from './FailedRunsNotice';
import { type ConfigurationChoice, DEFAULT_TRIALS, getTrials, type ModelChoice, ModelConfigurations, TUNE } from './ModelConfigurations';
import { StepNav } from './StepNav';
import { isSameParameters, pickParameters } from './guidedStatus';
import { useGuided } from './useGuidedProgress';
import styles from './GuidedSetupPage.module.css';

/** The configured models of each modeling package, in the order of their first one. */
const groupByTemplate = (models: ModelSpecRead[]) => {
    const groups = new Map<string, ModelSpecRead[]>();
    models.forEach(model => groups.set(getTemplateName(model), [...(groups.get(getTemplateName(model)) ?? []), model]));
    return groups;
};

/** The configured model that runs a modeling package as it comes, or the first one where it has none. */
const getDefaultModel = (models: ModelSpecRead[]): ModelSpecRead | undefined => models.find(model => !model.name.includes(':')) ?? models[0];

const parametersSchema = z.object({ backtestParameters: backtestParametersSchema });

export const EvaluatePage = () => {
    const navigate = useNavigate();
    // The pages this step links to are outside the guided setup, so they get a way back to it.
    const returnQuery = useGuidedReturnQuery();
    const queryClient = useQueryClient();
    const { dataset, specification, setups, copySource, parameters: savedParameters, copyParameters, selectSetup, runs, runningJobs, failedRuns, pathTo } = useGuided();
    // A setup's backtest parameters are chosen here and saved with its first evaluation; after that they stay the same for every model in it.
    const parametersForm = useForm<z.infer<typeof parametersSchema>>({ resolver: zodResolver(parametersSchema), mode: 'onTouched' });
    const draftParameters = useWatch({ control: parametersForm.control, name: 'backtestParameters' });
    const parameters = savedParameters ?? draftParameters;
    const { models: allModels = [], isLoading, error } = useModelsToEvaluate();
    const { modelTemplates } = useModelTemplates();
    const { isAvailable: canTune } = useIsFeatureAvailable(Features.HYPERPARAMETER_TUNING);
    // What to evaluate for each chosen modeling package, by its name: one of its configured models, or tuning.
    const [choices, setChoices] = useState<Record<string, ConfigurationChoice>>({});
    // How many configurations to try for the modeling packages that are tuned.
    const [trials, setTrials] = useState<Record<string, number>>({});
    const [customising, setCustomising] = useState<ModelChoice>();
    // A configuration the user just made that reads columns this data does not have.
    const [unusable, setUnusable] = useState<{ name: string; missingColumns: string[] }>();

    const columns = dataset?.covariates ?? [];
    const source = specification ?? copySource;
    const targetColumn = source?.targetColumn ?? dataset?.targetColumn ?? (columns.includes('disease_cases') ? 'disease_cases' : undefined);
    // Chap Core runs a dataset's backtests against its saved target, so a setup made for another target, before Chap Core 2.6.0, cannot get new runs.
    const hasTargetMismatch = !!dataset?.targetColumn && !!source && (source.targetColumn ?? 'disease_cases') !== dataset.targetColumn;
    // Chap Core files an evaluation with the same parameters and target under the setup that has them, so a copy needs other ones.
    const sameSetup = savedParameters || !draftParameters ? undefined : setups.find(setup => (
        (setup.targetColumn ?? 'disease_cases') === targetColumn && isSameParameters(pickParameters(setup), draftParameters)
    ));
    const compatibleModels = sortByReadiness(allModels.filter(model => (
        targetColumn && datasetSupportsModel(getBacktestColumns(columns, targetColumn), dataset?.periodType ?? '', model)
    )));
    const evaluatedModels = getModelsWithRun(runs, compatibleModels);
    // The picker offers each model once, with its default configuration where it has one; the configuration is chosen below it.
    const configurations = groupByTemplate(compatibleModels);
    const pickerModels = [...configurations.values()].flatMap(items => getDefaultModel(items) ?? []);
    // A model that is running has no result yet, but does not need to be started again.
    const runningModelIds = runningJobs.map(({ job }) => job.model_id);
    const modelChoices: ModelChoice[] = Object.entries(choices).map(([templateName, selected]) => {
        const template = modelTemplates?.find(item => item.name === templateName);
        const items = configurations.get(templateName) ?? [];
        const defaultModel = getDefaultModel(items);
        const canTuneTemplate = Object.keys(template?.hpoSearchSpace ?? {}).length > 0;
        return {
            templateName,
            selected,
            configurations: items,
            evaluatedIds: items.filter(item => evaluatedModels.includes(item)).map(item => item.id),
            templateId: template?.id,
            displayName: template?.displayName || items[0]?.displayName || templateName,
            tuningUnavailable: !canTune
                ? i18n.t('needs Chap Core 2.9.0 or newer')
                : !canTuneTemplate ? i18n.t('not supported by this modeling package') : undefined,
            tunedOptions: Object.keys(template?.hpoSearchSpace ?? {}),
            trials: trials[templateName] ?? DEFAULT_TRIALS,
            comparesWithDefault: !!defaultModel && !evaluatedModels.includes(defaultModel) && !runningModelIds.includes(defaultModel.id),
        };
    });
    const tunedChoices = modelChoices.filter(choice => choice.selected === TUNE);
    // Tuning is compared with the default configuration. Evaluating it also makes the setup the tuned model is filed under.
    const selectedModels = modelChoices.flatMap((choice) => {
        if (choice.selected !== TUNE) return choice.configurations.filter(model => model.id === choice.selected);
        const defaultModel = getDefaultModel(choice.configurations);
        return defaultModel && choice.comparesWithDefault ? [defaultModel] : [];
    });
    const evaluationCount = selectedModels.length + tunedChoices.length;
    const forecastHorizon = useForecastHorizonValidation(selectedModels, parameters?.nPeriods);

    const periodCount = countPeriods(dataset?.firstPeriod, dataset?.lastPeriod);
    const { nPeriods, nSplits, stride } = parameters ?? {};
    const requiredPeriodCount = nPeriods && nSplits && stride
        ? getMinimumEvaluationPeriods(dataset?.periodType, { nPeriods, nSplits, stride })
        : undefined;
    const isTooShort = periodCount != null && !!requiredPeriodCount && periodCount < requiredPeriodCount;
    const jobsPath = `/jobs${returnQuery}`;
    const settingsPath = `/evaluate/benchmarks/new?datasetId=${dataset?.id}`;

    const start = useMutation<unknown, ApiError | Error, BacktestParameters | undefined>({
        mutationFn: async (newParameters) => {
            const runnable = await Promise.all(selectedModels.map(model => fetchRunnableModel(queryClient, model.id)));
            let specificationId = specification?.id;
            if (runnable.length) {
                const modelIds = runnable.map(model => model.id);
                // The first evaluation of a setup is what saves it in Chap Core, with the parameters chosen above.
                const request: MakeBacktestsRequest = specification
                    ? makeBenchmarkRequest(specification, modelIds, dataset!.name)
                    : {
                            ...newParameters,
                            name: dataset!.name,
                            datasetId: dataset!.id,
                            modelIds,
                            // Chap Core 2.6.0+ reads the target from the dataset.
                            ...(!dataset!.targetColumn && { targetColumn }),
                        };
                ({ specificationId } = await BacktestsService.createBacktestsV1AnalyticsCreateBacktestsPost(request));
            }
            // Tuning adds to a setup that Chap Core has, which the request above makes when there was none.
            const tuning = await Promise.allSettled(tunedChoices.map(async (choice) => {
                if (specificationId == null || choice.templateId == null) throw new Error(i18n.t('Tuning adds to the results of a setup. Evaluate a model first.'));
                const defaultModel = getDefaultModel(choice.configurations);
                return BacktestsService.createHpoBacktestV1AnalyticsCreateHpoBacktestPost({
                    name: `${dataset!.name}/${i18n.t('{{model}} (tuned)', { model: choice.displayName, interpolation: { escapeValue: false } })}`,
                    modelTemplateId: choice.templateId,
                    backtestSpecificationId: specificationId,
                    // Tuned with the covariates the default configuration comes with.
                    additionalContinuousCovariates: defaultModel?.additionalContinuousCovariates ?? [],
                    nTrials: getTrials(choice),
                });
            }));
            const failed = tunedChoices.filter((_, index) => tuning[index].status === 'rejected');
            if (runnable.length || failed.length < tunedChoices.length) {
                // What could not start stays chosen, so it can be tried again without starting the rest twice.
                setChoices(Object.fromEntries(failed.map(choice => [choice.templateName, TUNE])));
                // Read the setup the models were filed under before following it: this one, now saved, or an earlier one with the
                // same parameters. The layout shows a loader in place of the step for a setup it has not read, which would drop what is kept here.
                if (specificationId != null && specificationId !== specification?.id) {
                    await queryClient.prefetchQuery(backtestSpecificationQuery(specificationId));
                }
                await Promise.all([
                    queryClient.invalidateQueries({ queryKey: ['jobs'] }),
                    queryClient.invalidateQueries({ queryKey: ['backtest-specifications'] }),
                ]);
                selectSetup({ specificationId });
            }
            const failure = tuning.find((result): result is PromiseRejectedResult => result.status === 'rejected');
            if (failure) throw failure.reason;
        },
    });

    if (!dataset) return null;

    return (
        <>
            <Card className={styles.card}>
                <div className={styles.sectionHeader}>
                    <div>
                        <h3 className={styles.title}>{i18n.t('Backtest parameters')}</h3>
                        <p className={styles.description}>
                            {savedParameters
                                ? i18n.t('A setup keeps its backtest parameters, so its results can be compared. To try other ones, copy the setup. The copy keeps the decision and the data and gets results of its own.')
                                : i18n.t('A backtest hides recent periods of the data and scores how well each model predicts them. The parameters are saved with the first evaluation and then stay the same for every model in this setup.')}
                        </p>
                    </div>
                    {savedParameters ? (
                        <span className={styles.nowrap}>
                            <Button small secondary disabled={start.isLoading} onClick={() => selectSetup({ copyOf: specification!.id })} dataTest="guided-copy-setup">
                                {i18n.t('Copy setup with other backtest parameters')}
                            </Button>
                        </span>
                    ) : copySource && (
                        <Button small disabled={start.isLoading} onClick={() => selectSetup({ specificationId: copySource.id })} dataTest="guided-cancel-copy">
                            {i18n.t('Cancel the copy')}
                        </Button>
                    )}
                </div>
                {!savedParameters && (
                    <FormProvider {...parametersForm}>
                        <BacktestParameterFields periodType={dataset.periodType} initialValues={copyParameters} disabled={start.isLoading} hideLegend />
                    </FormProvider>
                )}
                {sameSetup && (
                    <NoticeBox warning title={i18n.t('Another setup of this data has these backtest parameters')}>
                        {i18n.t('Change a parameter to make a setup of its own, or add the models to that setup.')}
                        {' '}
                        <Button small onClick={() => selectSetup({ specificationId: sameSetup.id })} dataTest="guided-open-same-setup">
                            {i18n.t('Open that setup')}
                        </Button>
                    </NoticeBox>
                )}
                {isTooShort && (
                    <NoticeBox warning title={i18n.t('Not enough history')}>
                        {i18n.t('This data has {{periodCount}} periods, but an evaluation needs at least {{requiredPeriodCount}}.', {
                            periodCount,
                            requiredPeriodCount,
                        })}
                    </NoticeBox>
                )}
            </Card>
            <Card className={styles.card}>
                <div>
                    <h3 className={styles.title}>{i18n.t('Choose modeling packages to evaluate')}</h3>
                    <p className={styles.description}>
                        {i18n.t('A modeling package with its configuration chosen is a configured model, which is what gets evaluated. Simple baseline models are evaluated as well, so you can see whether a model beats them.')}
                    </p>
                </div>
                {isLoading ? <CircularLoader small /> : error ? (
                    <ChapErrorNotice error={error} title={i18n.t('Could not load models')} />
                ) : !targetColumn ? (
                    <NoticeBox warning title={i18n.t('This data has no target column')}>
                        {i18n.t('Choose what to predict when you start the evaluation.')}
                        {' '}
                        <Link className={styles.link} to={settingsPath}>{i18n.t('Open evaluation settings')}</Link>
                    </NoticeBox>
                ) : (
                    <>
                        {compatibleModels.length ? (
                            <>
                                <ModelsSelector
                                    models={pickerModels}
                                    selectedModels={pickerModels.filter(model => getTemplateName(model) in choices)}
                                    evaluatedIds={pickerModels
                                        .filter(model => configurations.get(getTemplateName(model))?.some(item => evaluatedModels.includes(item)))
                                        .map(model => model.id)}
                                    disabled={start.isLoading}
                                    hideSelection={modelChoices.length > 0}
                                    packages
                                    onChange={selected => setChoices(previous => Object.fromEntries(selected.map(model => (
                                        [getTemplateName(model), previous[getTemplateName(model)] ?? model.id]
                                    ))))}
                                />
                                <ModelConfigurations
                                    choices={modelChoices}
                                    disabled={start.isLoading}
                                    onCustomise={(choice) => {
                                        setUnusable(undefined);
                                        setCustomising(choice);
                                    }}
                                    onChange={(templateName, selected) => setChoices(previous => ({ ...previous, [templateName]: selected }))}
                                    onTrialsChange={(templateName, count) => setTrials(previous => ({ ...previous, [templateName]: count }))}
                                    onRemove={templateName => setChoices(previous => Object.fromEntries(Object.entries(previous).filter(([name]) => name !== templateName)))}
                                />
                            </>
                        ) : (
                            <NoticeBox warning title={i18n.t('No modeling package can use this data')}>
                                {i18n.t('No modeling package matches the columns and period type of this data. Import data with the columns the modeling packages need.')}
                            </NoticeBox>
                        )}
                        {allModels.length > compatibleModels.length && compatibleModels.length > 0 && (
                            <p className={styles.muted}>
                                {i18n.t('{{count}} other models need columns or a period type this data does not have.', {
                                    count: allModels.length - compatibleModels.length,
                                    defaultValue: '{{count}} other model needs columns or a period type this data does not have.',
                                    defaultValue_plural: '{{count}} other models need columns or a period type this data does not have.',
                                })}
                            </p>
                        )}
                        {unusable && (
                            <NoticeBox warning title={i18n.t('The configuration {{name}} is saved, but cannot be used with this data', { name: unusable.name, interpolation: { escapeValue: false } })}>
                                {i18n.t('This data has no columns named {{columns}}. The configuration is kept for data that has them.', {
                                    count: unusable.missingColumns.length,
                                    columns: unusable.missingColumns.join(', '),
                                    defaultValue: 'This data has no column named {{columns}}. The configuration is kept for data that has it.',
                                    defaultValue_plural: 'This data has no columns named {{columns}}. The configuration is kept for data that has them.',
                                    interpolation: { escapeValue: false },
                                })}
                            </NoticeBox>
                        )}
                        {hasTargetMismatch && (
                            <NoticeBox warning title={i18n.t('This setup predicts another column than its data')}>
                                {i18n.t('The setup predicts {{setupTarget}}, but new evaluations of this data predict {{datasetTarget}}. Import the data again with {{setupTarget}} as what to predict.', {
                                    setupTarget: source?.targetColumn ?? 'disease_cases',
                                    datasetTarget: dataset.targetColumn,
                                    interpolation: { escapeValue: false },
                                })}
                            </NoticeBox>
                        )}
                        {selectedModels.map(model => <ModelHealthNotice key={model.id} model={model} />)}
                        <ForecastHorizonNotice validation={forecastHorizon} />
                        {start.error && (
                            <ChapErrorNotice
                                error={start.error}
                                // Tuning starts after the configured models, so it is what is left when the start fails part-way.
                                title={tunedChoices.length && !selectedModels.length ? i18n.t('Could not start tuning') : i18n.t('Could not start the evaluation')}
                            />
                        )}
                        <ButtonStrip end>
                            <Button
                                primary
                                loading={start.isLoading}
                                disabled={start.isLoading || !parameters || !!sameSetup || hasTargetMismatch || !evaluationCount || isTooShort || selectedModels.some(hasRevisionMismatch) || forecastHorizon.isBlocked}
                                // A new setup's parameters are checked before its first evaluation saves them.
                                onClick={() => (specification ? start.mutate(undefined) : parametersForm.handleSubmit(values => start.mutate(values.backtestParameters))())}
                                dataTest="guided-start-evaluation"
                            >
                                {evaluationCount
                                    ? i18n.t('Evaluate {{count}} configured models', { count: evaluationCount, defaultValue: 'Evaluate {{count}} configured model', defaultValue_plural: 'Evaluate {{count}} configured models' })
                                    : i18n.t('Evaluate configured models')}
                            </Button>
                        </ButtonStrip>
                    </>
                )}
            </Card>
            {copySource ? (
                <Card className={styles.card}>
                    <h2 className={styles.title}>{i18n.t('Evaluation table')}</h2>
                    <NoticeBox title={i18n.t('The copy has no results yet')}>
                        {i18n.t('Choose modeling packages above and evaluate them. The copy is saved as a setup of its own with its first evaluation.')}
                    </NoticeBox>
                </Card>
            ) : specification && (
                <Card className={styles.card}>
                    {runningJobs.length > 0 && (
                        <div className={styles.row}>
                            <BenchmarkRunsIndicator specification={specification} runningJobs={runningJobs} />
                            <span className={styles.muted}>
                                {i18n.t('This can take a while. You can leave this page; the results will be here when you come back.')}
                            </span>
                            <Link className={styles.link} to={jobsPath}>{i18n.t('View progress on the jobs page')}</Link>
                        </div>
                    )}
                    {runs.length > 0 ? (
                        // The results are for comparing; which model to use is chosen on the next step, so a row only says when it is in use.
                        <BenchmarkTable
                            specification={specification}
                            title={i18n.t('Evaluation table')}
                            actions={(
                                <Button small onClick={() => navigate(`/evaluate/benchmarks/${specification.id}${returnQuery}`)} dataTest="guided-open-benchmark">
                                    {i18n.t('Open in benchmarks')}
                                </Button>
                            )}
                            markInUse
                            compareByDefault
                        />
                    ) : !runningJobs.length && !failedRuns.length && (
                        <NoticeBox warning title={i18n.t('No results yet')}>
                            {i18n.t('No model has finished. See what happened, then evaluate the models again.')}
                            {' '}
                            <Link className={styles.link} to={jobsPath}>{i18n.t('Open the jobs page')}</Link>
                        </NoticeBox>
                    )}
                    <FailedRunsNotice failedRuns={failedRuns} />
                </Card>
            )}
            <StepNav
                back={pathTo('data')}
                next={pathTo('model')}
                nextLabel={i18n.t('Continue to create a prediction setup')}
                blockedReason={runs.length ? undefined : runningJobs.length ? i18n.t('Waiting for a model to finish') : i18n.t('Evaluate a model first')}
            />
            {customising?.templateId != null && modelTemplates && (
                <CustomConfigurationModal
                    modelTemplates={modelTemplates}
                    templateId={customising.templateId}
                    modelingPackageName={customising.displayName}
                    onCreated={(model) => {
                        // A configuration is only offered for data with every column it reads, so one that reads more leaves the choice as it was and says why.
                        const dataColumns = targetColumn ? getBacktestColumns(columns, targetColumn) : columns;
                        const missingColumns = (model.additionalContinuousCovariates ?? []).filter(column => !dataColumns.includes(column));
                        if (missingColumns.length) setUnusable({ name: getConfigurationName(model), missingColumns });
                        else if (model.id != null) setChoices(previous => ({ ...previous, [customising.templateName]: model.id! }));
                    }}
                    onClose={() => setCustomising(undefined)}
                />
            )}
        </>
    );
};
