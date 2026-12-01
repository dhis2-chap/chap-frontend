import { useCallback, useEffect, useMemo, useRef } from 'react';
import i18n from '@dhis2/d2-i18n';
import type { BacktestRead, DataSetInfo } from '@dhis2-chap/ui';
import { useQueryClient } from '@tanstack/react-query';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import type { BacktestParameters } from '../../components/NewEvaluationForm/hooks/backtestParameters';
import { useDatasets } from '../../hooks/useDatasets';
import { Features, useIsFeatureAvailable } from '../../hooks/useIsFeatureAvailable';
import { getConfiguredModelName, isTunedConfiguration } from '../../utils/configuredModelName';
import { isImportedDataset } from '../../utils/isImportedDataset';
import { sortByCreatedDesc } from '../../utils/sortByCreated';
import { getJobModelName, requestMatchesSpecification } from '../BenchmarksPage/benchmarkUtils';
import { formatPeriodRange } from '../BenchmarksPage/SpecificationParameters';
import { useBacktestSpecification, useBacktestSpecifications } from '../BenchmarksPage/useBacktestSpecification';
import { useFailedBenchmarkJobs, useRunningBenchmarkJobs } from '../BenchmarksPage/useRunningBenchmarkJobs';
import { pickParameters } from './guidedStatus';

export const GUIDED_STEPS = ['data', 'evaluate', 'model'] as const;
export type GuidedStep = typeof GUIDED_STEPS[number];

/** The configured model of a run: its modeling package and, unless it runs the defaults, its configuration. */
export const getRunModelName = (run: BacktestRead) => (
    run.configuredModel ? getConfiguredModelName(run.configuredModel, run.configuredModel.modelTemplate?.displayName) : run.modelId
);

const isSaved = (dataset: DataSetInfo): dataset is DataSetInfo & { id: number } => dataset.id != null;

/** The period range and the number of locations of a setup's data. */
export const describeDataset = (dataset: DataSetInfo & { id: number }) => [
    formatPeriodRange(dataset),
    i18n.t('{{count}} locations', { count: dataset.orgUnits?.length ?? 0, defaultValue: '{{count}} location', defaultValue_plural: '{{count}} locations' }),
].join(' · ');

/**
 * Where a decision support setup is on the way to a prediction setup. A setup is one set of data with
 * the backtest parameters its models are evaluated with: a backtest specification in Chap Core, which
 * saves it with its first evaluation. Nothing is stored here: the steps are read from what exists in
 * Chap, so a setup picks up where anyone left off.
 */
export const useGuidedProgress = () => {
    const queryClient = useQueryClient();
    const [searchParams, setSearchParams] = useSearchParams();
    const datasetId = searchParams.get('datasetId');
    const { isAvailable, isLoading: isVersionLoading } = useIsFeatureAvailable(Features.BENCHMARKS);
    const datasets = useDatasets();
    const specifications = useBacktestSpecifications(isAvailable);

    const savedDatasets = sortByCreatedDesc((datasets.data ?? []).filter(isSaved));
    const importedDatasets = savedDatasets.filter(isImportedDataset);
    // A new setup starts from nothing; otherwise the newest imported data is picked up.
    const isNewSetup = !datasetId && searchParams.get('import') === 'true';
    const dataset = datasetId
        ? savedDatasets.find(item => String(item.id) === datasetId)
        : isNewSetup ? undefined : importedDatasets[0];
    // The setup named in the address. An address without one, as right after the import, opens the newest setup of the data.
    const datasetSpecifications = (specifications.data ?? []).filter(item => item.dataset.id === dataset?.id).sort((a, b) => b.id - a.id);
    const specificationId = searchParams.get('specificationId');
    // A copy of a setup is not saved until its first evaluation, so its address names the setup it copies.
    const copyOfId = searchParams.get('copyOf');
    const copySource = datasetId && copyOfId ? datasetSpecifications.find(item => String(item.id) === copyOfId) : undefined;
    const isCopy = !!copySource;
    const latest = isCopy ? undefined : specificationId
        ? datasetSpecifications.find(item => String(item.id) === specificationId)
        : datasetSpecifications[0];
    // A setup named in the address that this data does not have, such as one that was deleted.
    const isSetupMissing = !!dataset && !isCopy && !latest && !!(specificationId || copyOfId);
    // The backtest parameters of a saved setup. Those of a new one are chosen on the Evaluate step, a copy's starting from its source.
    const parameters: BacktestParameters | undefined = latest ? pickParameters(latest) : undefined;
    const copyParameters = useMemo(() => copySource && pickParameters(copySource), [copySource]);
    const details = useBacktestSpecification(latest?.id ?? NaN);
    // The query keeps the previous evaluation while the next one loads.
    const specification = details.data?.id === latest?.id ? details.data : undefined;
    const runningJobs = useRunningBenchmarkJobs().filter(({ request }) => latest && requestMatchesSpecification(request, latest));
    const failedJobs = useFailedBenchmarkJobs(dataset?.id).filter(({ request }) => latest && requestMatchesSpecification(request, latest));

    // Results are written when a model finishes, so read them again.
    const runningCount = useRef(runningJobs.length);
    useEffect(() => {
        if (runningJobs.length < runningCount.current) {
            queryClient.invalidateQueries({ queryKey: ['backtest-specifications'] });
        }
        runningCount.current = runningJobs.length;
    }, [runningJobs.length, queryClient]);

    const runs = specification?.backtests ?? [];
    // A model that failed and has no results in the setup; trying it again and succeeding clears it.
    // Tuning makes a configured model of its own each time, so a tuned model of the package that finished later clears a failed tuning.
    const failedRuns = failedJobs.filter(({ job, request }) => !runs.some((run) => {
        if (request.modelTemplateId != null) {
            return run.configuredModel?.modelTemplate?.id === request.modelTemplateId && isTunedConfiguration(run.configuredModel) &&
                (run.created ?? '') >= (job.end_time ?? job.start_time ?? '');
        }
        return job.model_id != null ? run.configuredModel?.id === job.model_id : run.modelId === getJobModelName(job.name);
    }));
    const chosenRuns = runs.filter(run => run.predictionSetupId != null);
    const predictionSetupIds = [...new Set(chosenRuns.map(run => run.predictionSetupId!))].sort((a, b) => b - a);
    const selectedId = dataset?.id;
    // The steps of a setup name it in their address, so they stay with it when the data gets another setup.
    const selectedSetup = isCopy ? `&copyOf=${copySource.id}` : latest ? `&specificationId=${latest.id}` : '';
    const pathTo = useCallback((step: GuidedStep, id = selectedId, specificationId?: number) => {
        // A new setup has no data to name yet. Its address says it is new, or the step would open the newest setup instead.
        if (id == null) return `/guided/${step}${isNewSetup ? '?import=true' : ''}`;
        const setup = specificationId != null ? `&specificationId=${specificationId}` : id === selectedId ? selectedSetup : '';
        return `/guided/${step}?datasetId=${id}${setup}`;
    }, [selectedId, selectedSetup, isNewSetup]);
    /** Opens another setup of the data in view: a saved one, or a copy of one (which the browser's back button leaves again). */
    const selectSetup = useCallback(({ specificationId, copyOf }: { specificationId?: number; copyOf?: number }) => setSearchParams((previous) => {
        const next = new URLSearchParams(previous);
        next.delete('specificationId');
        next.delete('copyOf');
        if (specificationId != null) next.set('specificationId', String(specificationId));
        if (copyOf != null) next.set('copyOf', String(copyOf));
        return next;
    }, { replace: copyOf == null }), [setSearchParams]);
    // The furthest step that can be worked on.
    const current: GuidedStep = !dataset ? 'data' : runs.length ? 'model' : 'evaluate';

    return {
        isAvailable,
        isVersionLoading,
        isLoading: isVersionLoading || datasets.isLoading || specifications.isInitialLoading,
        // The evaluation of the data in view is still being read. The steps after the first one are not known until it is.
        isSpecificationLoading: !!latest && !specification,
        // A refetch that fails keeps what was read before, so only what could not be read at all is an error.
        error: (datasets.data ? null : datasets.error) ?? (specifications.data ? null : specifications.error) ?? (specification ? null : details.error),
        importedDatasets,
        dataset,
        isDatasetMissing: !!datasetId && !dataset,
        isSetupMissing,
        specification,
        // The saved setups of the data in view, newest first.
        setups: datasetSpecifications,
        // A copy of a setup that is not saved yet: the same data, with other backtest parameters.
        copySource,
        parameters,
        copyParameters,
        selectSetup,
        runs,
        runningJobs,
        failedRuns,
        chosenRuns,
        predictionSetupIds,
        current,
        pathTo,
    };
};

export type GuidedProgress = ReturnType<typeof useGuidedProgress>;

/** The progress the guided setup layout hands to its step pages. */
export const useGuided = () => useOutletContext<GuidedProgress>();
