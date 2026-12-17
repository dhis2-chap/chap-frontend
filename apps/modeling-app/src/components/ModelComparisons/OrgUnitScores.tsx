import { useMemo } from 'react';
import i18n from '@dhis2/d2-i18n';
import {
    CircularLoader,
    DataTable,
    DataTableBody,
    DataTableCell,
    DataTableColumnHeader,
    DataTableHead,
    DataTableRow,
} from '@dhis2/ui';
import { DEFAULT_DHIS2_CALENDAR, getNextPeriodIds } from '@dhis2-chap/core';
import { getPeriodNameFromId } from '@dhis2-chap/ui';
import type { BacktestRead, MetricInfo } from '@dhis2-chap/ui';
import { MetricInfoIcon } from '@/components/MetricInfoIcon/MetricInfoIcon';
import {
    formatScore,
    getDefaultMetricIds,
    HIDDEN_METRIC_IDS,
    prettifyMetricId,
    sortMetricIds,
} from '@/components/PageContent/EvaluationDetails/EvaluationMetricsWidget/metricCatalog';
import { aggregateSameForecasts, compareScores, getSplitCells, groupByOrgUnit } from '@/components/PageContent/EvaluationDetails/EvaluationMetricsWidget/metricSubset';
import type { MetricCell } from '@/components/PageContent/EvaluationDetails/EvaluationMetricsWidget/metricSubset';
import { useMetricCatalog, useMetricCells } from '@/components/PageContent/EvaluationDetails/EvaluationMetricsWidget/useMetricData';
import benchmarkStyles from '@/pages/BenchmarksPage/BenchmarksPage.module.css';
import styles from './ModelComparisons.module.css';

type ComparedCells = { base: MetricCell[]; comparison: MetricCell[] };

/* The periods forecast at a split, the split period first. Undefined when the period engine cannot read the period. */
const getForecastPeriods = (splitPeriod: string, maxHorizon: number) => {
    if (maxHorizon === 0) return undefined;
    try {
        return [splitPeriod, ...getNextPeriodIds({ periodId: splitPeriod, count: maxHorizon - 1, calendar: DEFAULT_DHIS2_CALENDAR })];
    } catch {
        return undefined;
    }
};

/* Chap Core's scores per forecast for two evaluations, grouped by org unit, and the default metrics to show from them. */
export const useComparedScores = (base?: BacktestRead, comparison?: BacktestRead, splitPeriod?: string) => {
    const enabled = !!base && !!comparison;
    const baseCells = useMetricCells(base?.id, enabled);
    const comparisonCells = useMetricCells(comparison?.id, enabled);
    const { data: catalog } = useMetricCatalog(base?.id, enabled);

    const byOrgUnit = useMemo(
        () => (baseCells.data && comparisonCells.data
            ? { base: groupByOrgUnit(baseCells.data), comparison: groupByOrgUnit(comparisonCells.data) }
            : undefined),
        [baseCells.data, comparisonCells.data],
    );
    const maxHorizon = useMemo(
        () => baseCells.data?.reduce((max, cell) => Math.max(max, cell.horizon ?? 0), 0) ?? 0,
        [baseCells.data],
    );
    const metricIds = useMemo(() => {
        const ids = [...new Set(baseCells.data?.map(cell => cell.metricId))]
            .filter(metricId => !HIDDEN_METRIC_IDS.includes(metricId));
        return getDefaultMetricIds(sortMetricIds(ids, catalog), catalog);
    }, [baseCells.data, catalog]);
    const metricInfoById = useMemo(() => new Map(catalog?.map(info => [info.id, info])), [catalog]);

    return useMemo(() => ({
        error: (baseCells.error ?? comparisonCells.error) as Error | null,
        byOrgUnit,
        splitPeriod,
        forecastPeriods: splitPeriod ? getForecastPeriods(splitPeriod, maxHorizon) : undefined,
        metricIds,
        metricInfoById,
    }), [baseCells.error, comparisonCells.error, byOrgUnit, splitPeriod, maxHorizon, metricIds, metricInfoById]);
};

type ScoresTableProps = {
    title: string;
    cells: ComparedCells;
    metricIds: string[];
    metricInfoById: Map<string, MetricInfo>;
};

/* The better score gets the benchmark table's best-score box, ties included. */
const ScoresTable = ({ title, cells, metricIds, metricInfoById }: ScoresTableProps) => {
    const [baseScores, comparisonScores] = useMemo(() => aggregateSameForecasts(cells.base, cells.comparison), [cells]);

    return (
        <DataTable>
            <DataTableHead>
                <DataTableRow>
                    <DataTableColumnHeader>{title}</DataTableColumnHeader>
                    <DataTableColumnHeader>{i18n.t('Left')}</DataTableColumnHeader>
                    <DataTableColumnHeader>{i18n.t('Right')}</DataTableColumnHeader>
                </DataTableRow>
            </DataTableHead>
            <DataTableBody>
                {metricIds.map((metricId) => {
                    const info = metricInfoById.get(metricId);
                    const base = baseScores[metricId];
                    const comparison = comparisonScores[metricId];
                    const difference = compareScores(base, comparison, info);
                    const score = (value: number | undefined, best: boolean) => (value === undefined ? '–' : (
                        <span className={best ? benchmarkStyles.best : undefined} title={best ? i18n.t('Better score of the two') : undefined}>
                            {formatScore(value, info?.unit)}
                        </span>
                    ));
                    return (
                        <DataTableRow key={metricId}>
                            <DataTableCell>
                                <span className={styles.metricName}>
                                    {info?.displayName?.trim() || prettifyMetricId(metricId)}
                                    <MetricInfoIcon metric={info} />
                                </span>
                            </DataTableCell>
                            <DataTableCell className={benchmarkStyles.number}>{score(base, difference !== undefined && difference >= 0)}</DataTableCell>
                            <DataTableCell className={benchmarkStyles.number}>{score(comparison, difference !== undefined && difference <= 0)}</DataTableCell>
                        </DataTableRow>
                    );
                })}
            </DataTableBody>
        </DataTable>
    );
};

type Props = {
    scores: ReturnType<typeof useComparedScores>;
    orgUnitId: string;
};

/* One org unit's scores for the left and right plot: for the split the plots show, and over every split. */
export const OrgUnitScores = ({ scores, orgUnitId }: Props) => {
    const { error, byOrgUnit, splitPeriod, forecastPeriods, metricIds, metricInfoById } = scores;
    const all = useMemo<ComparedCells | undefined>(
        () => byOrgUnit && { base: byOrgUnit.base.get(orgUnitId) ?? [], comparison: byOrgUnit.comparison.get(orgUnitId) ?? [] },
        [byOrgUnit, orgUnitId],
    );
    const split = useMemo<ComparedCells | undefined>(
        () => all && forecastPeriods && { base: getSplitCells(all.base, forecastPeriods), comparison: getSplitCells(all.comparison, forecastPeriods) },
        [all, forecastPeriods],
    );

    /* The page shows the error once, above the plots. */
    if (error) return null;
    if (!all) return <CircularLoader small />;
    if (metricIds.length === 0) return null;

    return (
        <div className={styles.orgUnitScores}>
            {split && splitPeriod && <ScoresTable title={getPeriodNameFromId(splitPeriod)} cells={split} metricIds={metricIds} metricInfoById={metricInfoById} />}
            <ScoresTable title={i18n.t('All splits')} cells={all} metricIds={metricIds} metricInfoById={metricInfoById} />
        </div>
    );
};
