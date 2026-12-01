import i18n from '@dhis2/d2-i18n';
import type { BacktestRead, BacktestSpecificationSummary, DataSetInfo } from '@dhis2-chap/ui';
import type { BacktestParameters } from '../../components/NewEvaluationForm/hooks/backtestParameters';
import type { GuidedStep } from './useGuidedProgress';

/** How far below the expected share a model's range may catch the actual values and still pass. */
const COVERAGE_PASS_MARGIN = 0.05;
/** Below the expected share by more than this, the model is too sure of itself to trust. */
const COVERAGE_FAIL_MARGIN = 0.2;

export type Status = 'good' | 'caution' | 'bad';

export const getCoverageStatus = (coverage: number, target: number): Status => {
    // Rounded, so a share right on a boundary is not pushed below it by floating point.
    const shortfall = Math.round((target - coverage) * 1000) / 1000;
    return shortfall <= COVERAGE_PASS_MARGIN ? 'good' : shortfall <= COVERAGE_FAIL_MARGIN ? 'caution' : 'bad';
};

export type GuidedStage = 'notEvaluated' | 'evaluating' | 'readyToChoose' | 'inUse';

const PARAMETER_KEYS = ['nPeriods', 'nSplits', 'stride', 'nRetrain', 'futureWeatherProvider'] as const;

/** The backtest parameters of a setup, without the rest of what Chap Core keeps with them. */
export const pickParameters = (parameters: Partial<BacktestParameters>) => (
    Object.fromEntries(PARAMETER_KEYS.map(key => [key, parameters[key]])) as BacktestParameters
);

export const isSameParameters = (a: Partial<BacktestParameters>, b: Partial<BacktestParameters>) => (
    PARAMETER_KEYS.every(key => a[key] === b[key])
);

/** Tells the setups of the same data apart by their main backtest parameters. */
export const describeBacktestParameters = (parameters: Pick<Partial<BacktestSpecificationSummary>, 'nPeriods' | 'nSplits'>) => [
    i18n.t('{{count}} forecast periods', { count: parameters.nPeriods, defaultValue: '{{count}} forecast period', defaultValue_plural: '{{count}} forecast periods' }),
    i18n.t('{{count}} splits', { count: parameters.nSplits, defaultValue: '{{count}} split', defaultValue_plural: '{{count}} splits' }),
].join(' · ');

export type GuidedSetupSummary = {
    dataset: DataSetInfo & { id: number };
    /** The backtest parameters of the setup. Data whose first model is still to be evaluated has none yet. */
    specification?: BacktestSpecificationSummary;
    stage: GuidedStage;
    /** The step Continue opens. */
    step: GuidedStep;
    runs: BacktestRead[];
    chosenRuns: BacktestRead[];
    runningCount: number;
};

/**
 * Where a setup is on the way to a prediction setup. It reads the same things as the steps do:
 * the models evaluated with its backtest parameters and which of them is in use.
 */
export const getGuidedSetupSummary = (
    dataset: DataSetInfo & { id: number },
    specification: BacktestSpecificationSummary | undefined,
    backtests: BacktestRead[],
    runningCount: number,
): GuidedSetupSummary => {
    const runs = specification ? backtests.filter(run => run.specificationId === specification.id) : [];
    const chosenRuns = runs.filter(run => run.predictionSetupId != null);
    const stage: GuidedStage = chosenRuns.length
        ? 'inUse'
        : runs.length ? 'readyToChoose' : runningCount ? 'evaluating' : 'notEvaluated';
    const step: GuidedStep = runs.length ? 'model' : 'evaluate';
    return { dataset, specification, stage, step, runs, chosenRuns, runningCount };
};
