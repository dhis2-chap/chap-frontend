import { useCallback, type ComponentProps } from 'react';
import i18n from '@dhis2/d2-i18n';
import { useSearchParams } from 'react-router-dom';
import { EvaluationCompare } from '../../features/evaluation-compare';
import { BenchmarkTable } from '../BenchmarksPage/BenchmarkTable';

const scrollToComparison = (element: HTMLElement | null) => element?.scrollIntoView({ block: 'start' });

export const GuidedBenchmarkTable = (props: ComponentProps<typeof BenchmarkTable>) => {
    const [params, setParams] = useSearchParams();
    const { backtests } = props.specification;
    const compare = useCallback((baseId?: number, comparisonId?: number) => {
        setParams((previous) => {
            const next = new URLSearchParams(previous);
            for (const key of ['baseEvaluation', 'comparisonEvaluation', 'orgUnit', 'splitPeriod']) next.delete(key);
            if (baseId != null) next.set('baseEvaluation', String(baseId));
            if (comparisonId != null) next.set('comparisonEvaluation', String(comparisonId));
            return next;
        }, { replace: true });
    }, [setParams]);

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
