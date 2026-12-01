import type { DataSetInfo } from '@dhis2-chap/ui';
import { useBacktests } from '../../hooks/useBacktests';
import { requestMatchesSpecification } from '../BenchmarksPage/benchmarkUtils';
import { useBacktestSpecifications } from '../BenchmarksPage/useBacktestSpecification';
import { useRunningBenchmarkJobs } from '../BenchmarksPage/useRunningBenchmarkJobs';
import { getGuidedSetupSummary } from './guidedStatus';

/** Every setup: each set of backtest parameters the imported data is evaluated with, and data that is not evaluated yet. */
export const useGuidedOverview = (datasets: (DataSetInfo & { id: number })[]) => {
    const specifications = useBacktestSpecifications();
    const { backtests, error, isLoading } = useBacktests();
    const runningJobs = useRunningBenchmarkJobs();

    const setups = datasets.flatMap((dataset) => {
        const own = (specifications.data ?? []).filter(item => item.dataset.id === dataset.id).sort((a, b) => b.id - a.id);
        return (own.length ? own : [undefined]).map(specification => getGuidedSetupSummary(
            dataset,
            specification,
            backtests ?? [],
            specification ? runningJobs.filter(({ request }) => requestMatchesSpecification(request, specification)).length : 0,
        ));
    });

    return {
        setups,
        isLoading: isLoading || specifications.isInitialLoading,
        error: error ?? specifications.error,
    };
};
