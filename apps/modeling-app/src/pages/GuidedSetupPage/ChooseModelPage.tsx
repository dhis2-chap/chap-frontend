import { useCallback, useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import { Button, NoticeBox, Radio } from '@dhis2/ui';
import { AlertPolicyRead, Card, LeaderboardBacktestRead } from '@dhis2-chap/ui';
import { useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { getAlertLevelDisplay } from '../../components/BackendAlerts/alertLevelDisplay';
import { AlertLevelTag } from '../../components/BackendAlerts/AlertLevelTag';
import { CreateAlertPolicyModal } from '../../components/BackendAlerts/CreateAlertPolicyModal';
import { describeAlertLevel } from '../../components/BackendAlerts/describeAlertLevel';
import { ChapErrorNotice } from '../../components/ChapErrorNotice';
import { getDefaultMetricIds } from '../../components/PageContent/EvaluationDetails/EvaluationMetricsWidget/metricCatalog';
import { useCreatePredictionSetup } from '../../components/PageContent/EvaluationDetails/QuickActionsWidget/hooks/useCreatePredictionSetup';
import { ImportMappingFields, SetupNameField, SignalPolicyField, usePredictionSetupForm } from '../../components/PredictionSetup/MarkReadyForForecastingModal';
import { useAlertPolicies } from '../../hooks/useAlertPolicies';
import { BACKTESTS_LIST_QUERY_KEY } from '../../hooks/useBacktests';
import { useAlertPolicyDisplay } from '../../hooks/useAlertPolicyDisplay';
import { useWeatherProviders } from '../../hooks/useWeatherProviders';
import { buildQuantileTargetsFromForm } from '../../utils/predictionSetupImportMapping';
import { BenchmarkRunsIndicator } from '../BenchmarksPage/BenchmarkRunsIndicator';
import { BenchmarkTable } from '../BenchmarksPage/BenchmarkTable';
import { getMetricIds } from '../BenchmarksPage/benchmarkUtils';
import { ModelTrustCheck } from './ModelTrustCheck';
import { StepNav } from './StepNav';
import { getRunModelName, useGuided } from './useGuidedProgress';
import styles from './GuidedSetupPage.module.css';

/** What the chosen policy raises, so the choice is not just a name. */
const PolicyLevels = ({ policy }: { policy: AlertPolicyRead }) => {
    const display = useAlertPolicyDisplay(policy.id);
    return (
        <div className={styles.row}>
            {(policy.levels ?? []).map(level => (
                <AlertLevelTag key={level.name} display={getAlertLevelDisplay(level.name, policy, display.data)}>
                    {describeAlertLevel(level)}
                </AlertLevelTag>
            ))}
        </div>
    );
};

export const ChooseModelPage = () => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [searchParams, setSearchParams] = useSearchParams();
    const { dataset, specification, runs, runningJobs, chosenRuns, predictionSetupIds, pathTo } = useGuided();
    // The guided setup ends with a prediction setup, and predictions are run from its own page. The newest one where the setup has several.
    const predictionSetupPath = predictionSetupIds.length ? `/predictions/${predictionSetupIds[0]}` : undefined;
    const [isCreatingPolicy, setIsCreatingPolicy] = useState(false);
    const form = usePredictionSetupForm({ name: dataset?.name });
    const { createPredictionSetup, isCreating, error } = useCreatePredictionSetup();
    const { data: policies } = useAlertPolicies();
    const selectedPolicy = policies?.find(policy => String(policy.id) === form.watch('alert_policy_id'));
    // A weather provider that reads observed future weather is fine for a backtest, but Chap Core refuses to run predictions with it.
    const { data: providers } = useWeatherProviders();
    const leakingProvider = providers?.find(provider => provider.leaksFutureData && provider.id === specification?.futureWeatherProvider);

    // The checks of the chosen model read the first metric of the modeling defaults.
    const metrics = specification?.metrics;
    const [metricId] = metrics ? getDefaultMetricIds(getMetricIds(runs, metrics), metrics) : [];
    const metric = metrics?.find(item => item.id === metricId);
    const selectedRun = runs.find(run => String(run.id) === searchParams.get('evaluationId') && run.predictionSetupId == null);
    const selectedRunId = selectedRun?.id;
    // The choice is kept in the address, so it is still there after a look at an evaluation. A model in use is marked by the table and is not chosen again.
    const chooseModel = useCallback((run: LeaderboardBacktestRead) => run.predictionSetupId == null && (
        <Radio
            dense
            name="guided-choose-model"
            value={String(run.id)}
            label={i18n.t('Choose')}
            checked={selectedRunId === run.id}
            disabled={isCreating}
            onChange={() => setSearchParams((previous) => {
                const next = new URLSearchParams(previous);
                next.set('evaluationId', String(run.id));
                return next;
            }, { replace: true })}
            dataTest={`guided-choose-model-${run.id}`}
        />
    ), [selectedRunId, isCreating, setSearchParams]);

    const confirm = form.handleSubmit(async (values) => {
        if (!selectedRun) return;
        let predictionSetupId: number | undefined;
        try {
            ({ id: predictionSetupId } = await createPredictionSetup({
                data: {
                    backtestId: selectedRun.id,
                    name: values.name,
                    quantileTargets: buildQuantileTargetsFromForm(values),
                    alertPolicyId: values.alert_policy_id ? Number(values.alert_policy_id) : null,
                },
            }));
        } catch {
            // The error is shown below the form.
            return;
        }
        // The step shows the model as in use when it is opened again.
        await Promise.all([
            queryClient.invalidateQueries({ queryKey: ['backtest-specifications'] }),
            queryClient.invalidateQueries({ queryKey: [BACKTESTS_LIST_QUERY_KEY] }),
        ]);
        navigate(`/predictions/${predictionSetupId}`);
    });

    return (
        <>
            {chosenRuns.length > 0 && (
                <NoticeBox valid title={i18n.t('In use{{colon}} {{models}}', { colon: ':', models: chosenRuns.map(getRunModelName).join(', '), interpolation: { escapeValue: false } })}>
                    {predictionSetupPath && <Link className={styles.link} to={predictionSetupPath}>{i18n.t('Open the prediction setup')}</Link>}
                </NoticeBox>
            )}
            <form className={styles.form} onSubmit={confirm} noValidate>
                {specification && (
                    <Card className={styles.card}>
                        {/* The whole table, so the choice is made with every score in view. The selection bias under it is about the best model, whichever one is chosen. */}
                        <BenchmarkTable
                            specification={specification}
                            title={i18n.t('Choose the configured model to use')}
                            // Models that are still being evaluated are not in the table yet.
                            options={<BenchmarkRunsIndicator specification={specification} runningJobs={runningJobs} />}
                            // The models to choose between come from the step before.
                            actions={(
                                <Button small onClick={() => navigate(pathTo('evaluate'))} disabled={isCreating} dataTest="guided-evaluate-more">
                                    {i18n.t('Evaluate more modeling packages')}
                                </Button>
                            )}
                            rowAction={chooseModel}
                            markInUse
                            selectedRunId={selectedRunId}
                            compareByDefault
                            sortByBestByDefault
                        >
                            <p className={styles.muted}>
                                {i18n.t('The configured model you choose makes the predictions of the prediction setup. Nothing runs until you start a prediction.')}
                            </p>
                        </BenchmarkTable>
                    </Card>
                )}
                {specification && selectedRun && (
                    <Card className={styles.card}>
                        <div>
                            <h3 className={styles.title}>{i18n.t('Is {{model}} good enough?', { model: getRunModelName(selectedRun), interpolation: { escapeValue: false } })}</h3>
                            <p className={styles.description}>
                                {i18n.t('A few checks and a look at its forecasts. They describe the past; the prediction setup keeps checking the model once it is in use.')}
                            </p>
                        </div>
                        <ModelTrustCheck key={selectedRun.id} specification={specification} run={selectedRun} metric={metric} />
                    </Card>
                )}
                <Card className={styles.card}>
                    <div>
                        <h3 className={styles.title}>{i18n.t('Signals (optional)')}</h3>
                        <p className={styles.description}>
                            {i18n.t('A signal says that a prediction is high enough to act on, for example that an outbreak is likely. The signal policy sets how high that is. A person reviews every signal before it goes out.')}
                        </p>
                    </div>
                    <div className={styles.field}>
                        <SignalPolicyField form={form} onCreateSignalPolicy={() => setIsCreatingPolicy(true)} />
                    </div>
                    {selectedPolicy && <PolicyLevels policy={selectedPolicy} />}
                    <Link className={styles.link} to="/signals">{i18n.t('Manage signal policies')}</Link>
                </Card>
                <Card className={styles.card}>
                    <div>
                        <h3 className={styles.title}>{i18n.t('DHIS2 output (optional)')}</h3>
                        <p className={styles.description}>
                            {i18n.t('Predictions are imported into DHIS2 data elements after you have reviewed them. You can choose the data elements now or at the first import.')}
                        </p>
                    </div>
                    <ImportMappingFields form={form} />
                </Card>
                <Card className={styles.card}>
                    <div>
                        <h3 className={styles.title}>{i18n.t('Name')}</h3>
                        <p className={styles.description}>{i18n.t('You can change the name, the signal policy and the DHIS2 output later.')}</p>
                    </div>
                    <div className={styles.field}>
                        <SetupNameField form={form} />
                    </div>
                </Card>
                {leakingProvider && dataset && specification && (
                    <NoticeBox warning title={i18n.t('This setup cannot make predictions')}>
                        {i18n.t('Its backtest parameters use {{provider}}, which reads observed future weather. Copy the setup with a weather provider that forecasts.', { provider: leakingProvider.displayName, interpolation: { escapeValue: false } })}
                        {' '}
                        <Link className={styles.link} to={`/guided/evaluate?datasetId=${dataset.id}&copyOf=${specification.id}`}>{i18n.t('Copy setup with other backtest parameters')}</Link>
                    </NoticeBox>
                )}
                {error && <ChapErrorNotice error={error} title={i18n.t('Could not create the prediction setup')} />}
                {!selectedRun && predictionSetupPath ? (
                    // A model is in use and no other one is chosen, so there is nothing to confirm.
                    <StepNav back={pathTo('evaluate')} next={predictionSetupPath} nextLabel={i18n.t('Open the prediction setup')} />
                ) : (
                    // The button confirms everything on the step, so it sits below all of it and says so.
                    <StepNav
                        back={pathTo('evaluate')}
                        actionNote={selectedRun
                            ? i18n.t('{{model}}, with the signals, DHIS2 output and name above', { model: getRunModelName(selectedRun), interpolation: { escapeValue: false } })
                            : i18n.t('Choose a model first')}
                        action={(
                            <Button primary type="submit" loading={isCreating} disabled={!selectedRun || isCreating || !!leakingProvider} dataTest="guided-choose-submit">
                                {i18n.t('Create prediction setup')}
                            </Button>
                        )}
                    />
                )}
            </form>
            {isCreatingPolicy && (
                <CreateAlertPolicyModal
                    onClose={() => setIsCreatingPolicy(false)}
                    onCreated={policyId => form.setValue('alert_policy_id', String(policyId), { shouldDirty: true })}
                />
            )}
        </>
    );
};
