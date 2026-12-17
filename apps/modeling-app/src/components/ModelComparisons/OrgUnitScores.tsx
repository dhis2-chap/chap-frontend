import { useMemo } from 'react';
import cx from 'classnames';
import i18n from '@dhis2/d2-i18n';
import { useQuery } from '@tanstack/react-query';
import { CircularLoader } from '@dhis2/ui';
import { DEFAULT_DHIS2_CALENDAR, getNextPeriodIds } from '@dhis2-chap/core';
import { VisualizationsService } from '@dhis2-chap/ui';
import type { BacktestRead, MetricInfo } from '@dhis2-chap/ui';
import { ChapErrorNotice } from '@/components/ChapErrorNotice';
import { MetricInfoIcon } from '@/components/MetricInfoIcon/MetricInfoIcon';
import {
    formatScore,
    getDefaultMetricIds,
    HIDDEN_METRIC_IDS,
    prettifyMetricId,
    sortMetricIds,
} from '@/components/PageContent/EvaluationDetails/EvaluationMetricsWidget/metricCatalog';
import { aggregateSameForecasts, compareScores, getSplitCells } from '@/components/PageContent/EvaluationDetails/EvaluationMetricsWidget/metricSubset';
import type { MetricCell } from '@/components/PageContent/EvaluationDetails/EvaluationMetricsWidget/metricSubset';
import { useMetricCells } from '@/components/PageContent/EvaluationDetails/EvaluationMetricsWidget/MetricSubsetFilter';
import benchmarkStyles from '@/pages/BenchmarksPage/BenchmarksPage.module.css';
import styles from './ModelComparisons.module.css';

type ComparedCells = { base: MetricCell[]; comparison: MetricCell[] };

/* The periods forecast at a split, the split period first. Undefined when the period engine cannot read the period. */
const getForecastPeriods = (splitPeriod: string, cells: MetricCell[]) => {
    const maxHorizon = cells.reduce((max, cell) => Math.max(max, cell.horizon ?? 0), 0);
    if (maxHorizon === 0) return undefined;
    try {
        return [splitPeriod, ...getNextPeriodIds({ periodId: splitPeriod, count: maxHorizon - 1, calendar: DEFAULT_DHIS2_CALENDAR })];
    } catch {
        return undefined;
    }
};

/* Chap Core's scores per forecast for two evaluations, for every split and for the split shown, and the default metrics to show from them. */
export const useComparedScores = (base?: BacktestRead, comparison?: BacktestRead, splitPeriod?: string) => {
    const enabled = !!base && !!comparison;
    const baseCells = useMetricCells(base?.id, enabled);
    const comparisonCells = useMetricCells(comparison?.id, enabled);
    const { data: catalog } = useQuery({
        queryKey: ['evaluation-metric-catalog', base?.id],
        queryFn: () => VisualizationsService.getAvailableMetricsV1VisualizationMetricsBacktestIdGet(base!.id),
        enabled,
        staleTime: 5 * 60 * 1000,
        retry: 0,
        refetchOnWindowFocus: false,
    });

    const all = useMemo<ComparedCells | undefined>(
        () => (baseCells.data && comparisonCells.data ? { base: baseCells.data, comparison: comparisonCells.data } : undefined),
        [baseCells.data, comparisonCells.data],
    );
    const split = useMemo<ComparedCells | undefined>(() => {
        const forecastPeriods = all && splitPeriod ? getForecastPeriods(splitPeriod, all.base) : undefined;
        if (!all || !forecastPeriods) return undefined;
        return { base: getSplitCells(all.base, forecastPeriods), comparison: getSplitCells(all.comparison, forecastPeriods) };
    }, [all, splitPeriod]);

    return useMemo(() => {
        const metricIds = [...new Set(all?.base.map(cell => cell.metricId))]
            .filter(metricId => !HIDDEN_METRIC_IDS.includes(metricId));
        return {
            error: (baseCells.error ?? comparisonCells.error) as Error | null,
            all,
            split,
            metricIds: getDefaultMetricIds(sortMetricIds(metricIds, catalog), catalog),
            metricInfoById: new Map(catalog?.map(info => [info.id, info])),
        };
    }, [all, split, baseCells.error, comparisonCells.error, catalog]);
};

type ScoresTableProps = {
    title: string;
    cells: ComparedCells;
    orgUnitId: string;
    metricIds: string[];
    metricInfoById: Map<string, MetricInfo>;
};

/* The better score gets the benchmark table's best-score box, ties included; green and red stay for comparisons with a baseline. */
const ScoresTable = ({ title, cells, orgUnitId, metricIds, metricInfoById }: ScoresTableProps) => {
    const [baseScores, comparisonScores] = useMemo(
        () => aggregateSameForecasts(cells.base, cells.comparison, [orgUnitId]),
        [cells, orgUnitId],
    );

    return (
        <table className={styles.orgUnitScores}>
            <thead>
                <tr>
                    <th>{title}</th>
                    <th>{i18n.t('Left')}</th>
                    <th>{i18n.t('Right')}</th>
                </tr>
            </thead>
            <tbody>
                {metricIds.map((metricId) => {
                    const info = metricInfoById.get(metricId);
                    const base = baseScores[metricId];
                    const comparison = comparisonScores[metricId];
                    const difference = compareScores(base, comparison, info);
                    const score = (value: number | undefined, best: boolean) => (value === undefined ? '–' : (
                        <span
                            className={cx({ [benchmarkStyles.best]: best, [styles.bestScore]: best })}
                            title={best ? i18n.t('Better score of the two') : undefined}
                        >
                            {formatScore(value, info?.unit)}
                        </span>
                    ));
                    return (
                        <tr key={metricId}>
                            <td>
                                <span className={styles.metricName}>
                                    {info?.displayName?.trim() || prettifyMetricId(metricId)}
                                    <MetricInfoIcon metric={info} />
                                </span>
                            </td>
                            <td>{score(base, difference !== undefined && difference >= 0)}</td>
                            <td>{score(comparison, difference !== undefined && difference <= 0)}</td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    );
};

type Props = {
    scores: ReturnType<typeof useComparedScores>;
    orgUnitId: string;
};

/* One org unit's scores for the left and right plot: for the split the plots show, and over every split. */
export const OrgUnitScores = ({ scores, orgUnitId }: Props) => {
    const { error, all, split, metricIds, metricInfoById } = scores;

    if (error) return <ChapErrorNotice error={error} title={i18n.t('Could not load the scores per organisation unit and period')} />;
    if (!all) return <CircularLoader small />;
    if (metricIds.length === 0) return null;

    return (
        <div className={styles.orgUnitScoresPanel}>
            {split && <ScoresTable title={i18n.t('Split shown')} cells={split} orgUnitId={orgUnitId} metricIds={metricIds} metricInfoById={metricInfoById} />}
            <ScoresTable title={i18n.t('All splits')} cells={all} orgUnitId={orgUnitId} metricIds={metricIds} metricInfoById={metricInfoById} />
        </div>
    );
};
