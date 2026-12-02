import { useCallback, type ComponentProps } from 'react';
import i18n from '@dhis2/d2-i18n';
import { useSearchParams } from 'react-router-dom';
import { EvaluationCompare } from '../../features/evaluation-compare';
import { BenchmarkTable } from '../BenchmarksPage/BenchmarkTable';

const scrollToComparison = (element: HTMLElement | null) => element?.scrollIntoView({ block: 'start' });

export const GuidedBenchmarkTable = (props: ComponentProps<typeof BenchmarkTable>) => {
    const [params, setParams] = useSearchParams();
    const { backtests, baselines } = props.specification;
    const compare = useCallback((baseId?: number, referenceId?: number) => {
        setParams((previous) => {
            const next = new URLSearchParams(previous);
            for (const key of ['baseEvaluation', 'comparisonEvaluation', 'orgUnit', 'splitPeriod']) next.delete(key);
            if (baseId != null) {
                next.set('baseEvaluation', String(baseId));
                const other = referenceId ?? backtests.find(run => run.id !== baseId)?.id
                    ?? baselines?.find(run => run.status === 'done' && run.backtestId != null && run.backtestId !== baseId)?.backtestId;
                if (other != null) next.set('comparisonEvaluation', String(other));
            }
            return next;
        }, { replace: true });
    }, [backtests, baselines, setParams]);

    return (
        <>
            <BenchmarkTable {...props} onCompare={compare} />
            {backtests.some(run => String(run.id) === params.get('baseEvaluation')) && (
                <section key={params.get('baseEvaluation')} ref={scrollToComparison} aria-label={i18n.t('Forecast comparison')}>
                    <EvaluationCompare runs={backtests} onClose={() => compare()} />
                </section>
            )}
        </>
    );
};
