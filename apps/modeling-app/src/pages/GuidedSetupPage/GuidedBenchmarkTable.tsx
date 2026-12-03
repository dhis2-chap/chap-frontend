import { useCallback, useRef, useState, type ComponentProps } from 'react';
import i18n from '@dhis2/d2-i18n';
import { Widget } from '@dhis2-chap/ui';
import { useSearchParams } from 'react-router-dom';
import { EvaluationCompare } from '../../features/evaluation-compare';
import { BenchmarkTable } from '../BenchmarksPage/BenchmarkTable';
import styles from './GuidedSetupPage.module.css';

/** The evaluation table with a forecast comparison under it, collapsed until a comparison is opened. */
export const GuidedBenchmarkTable = (props: ComponentProps<typeof BenchmarkTable>) => {
    const [params, setParams] = useSearchParams();
    const sectionRef = useRef<HTMLElement>(null);
    const { backtests } = props.specification;
    const isOpen = backtests.some(run => String(run.id) === params.get('baseEvaluation'));
    // Remounts the comparison for each opened row, so its locations fall back to the defaults.
    const [openCount, setOpenCount] = useState(0);

    const compare = useCallback((baseId?: number, comparisonId?: number) => {
        setOpenCount(count => count + 1);
        setParams((previous) => {
            const next = new URLSearchParams(previous);
            for (const key of ['baseEvaluation', 'comparisonEvaluation', 'orgUnit', 'splitPeriod']) next.delete(key);
            if (baseId != null) next.set('baseEvaluation', String(baseId));
            if (comparisonId != null) next.set('comparisonEvaluation', String(comparisonId));
            return next;
        }, { replace: true });
    }, [setParams]);

    const compareFromRow = useCallback((baseId: number, comparisonId?: number) => {
        compare(baseId, comparisonId);
        sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, [compare]);

    // Opened from its header, the comparison starts with the chosen run, or the newest one.
    const openDefault = () => {
        const baseId = props.selectedRunId ?? backtests[0]?.id;
        compare(baseId, backtests.find(run => run.id !== baseId)?.id);
    };

    return (
        <>
            <BenchmarkTable {...props} onCompare={compareFromRow} />
            <section ref={sectionRef} className={styles.comparison} aria-label={i18n.t('Forecast comparison')}>
                <Widget header={i18n.t('Compare forecasts')} open={isOpen} onOpen={openDefault} onClose={() => compare()}>
                    <div className={styles.comparisonContent}>
                        <EvaluationCompare key={openCount} runs={backtests} inline />
                    </div>
                </Widget>
            </section>
        </>
    );
};
