import { ReactNode, useCallback, useMemo, useState } from 'react';
import cx from 'classnames';
import i18n from '@dhis2/d2-i18n';
import { Button, Checkbox, DataTable, DataTableBody, DataTableCell, DataTableColumnHeader, DataTableHead, DataTableRow, MenuItem, NoticeBox, SingleSelect, Tag, Tooltip, colors } from '@dhis2/ui';
import { LeaderboardBacktestRead, BacktestSpecificationRead, VisualizationsService } from '@dhis2-chap/ui';
import { createColumnHelper, flexRender, getCoreRowModel, getSortedRowModel, SortingState, useReactTable } from '@tanstack/react-table';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { saveAs } from 'file-saver';
import { LearnLink } from '@/components/Learn';
import { TableActionButton } from '../../components/TableActionButton';
import { useModels } from '../../hooks/useModels';
import { getConfiguredModelName, isTunedConfiguration } from '../../utils/configuredModelName';
import { benchmarkCsv, getBestRunIds, getMetricIds, metricSortKey } from './benchmarkUtils';
import { formatComparison, getDefaultMetricIds, prettifyMetricId } from '../../components/PageContent/EvaluationDetails/EvaluationMetricsWidget/metricCatalog';
import { MetricInfoIcon } from '../../components/MetricInfoIcon/MetricInfoIcon';
import { getComparison, referenceLabel, referenceName, useReferenceModel } from '../../components/ModelComparisons/referenceModels';
import { SelectionBiasSummary } from '../../components/SelectionBias/SelectionBiasSummary';
import comparisonStyles from '../../components/ModelComparisons/ModelComparisons.module.css';
import styles from './BenchmarksPage.module.css';

/* The display name and the comparison with the selected reference are resolved into the row, because the table caches row values until the data changes. */
type BenchmarkRun = LeaderboardBacktestRead & { modelName: string; comparison?: Record<string, number | null> };

const columnHelper = createColumnHelper<BenchmarkRun>();

type Props = {
    specification: BacktestSpecificationRead;
    /* Filters and status, shown with the comparison controls. */
    options?: ReactNode;
    /* Buttons, shown on the right. */
    actions?: ReactNode;
    /* Replaces the Benchmarks heading. */
    title?: string;
    /* Shown in each row before View evaluation. Keep it stable between renders. */
    rowAction?: (run: LeaderboardBacktestRead) => ReactNode;
    /* Opens the comparison of a run with the reference model or another run, where the table is shown, next to View evaluation. */
    onCompare?: (evaluationId: number, comparisonId?: number) => void;
    /* Marks the runs a prediction setup uses: a tag by the model name and a coloured row. */
    markInUse?: boolean;
    /* Highlights the row of this run, the one the user has chosen. */
    selectedRunId?: number;
    /* Starts with the scores compared with the default baseline. */
    compareByDefault?: boolean;
    /* Starts sorted by the first score column, best first, instead of newest first. */
    sortByBestByDefault?: boolean;
    /* Says below the table what to expect of the best model on new data. */
    children?: ReactNode;
};

const isMetricColumn = (id: string) => id.startsWith('metric:');

const finite = (value: number | null | undefined) => typeof value === 'number' && Number.isFinite(value) ? value : undefined;

const ViewEvaluationButton = ({ evaluationId }: { evaluationId: number }) => {
    const navigate = useNavigate();
    return (
        <TableActionButton dataTest={`view-evaluation-${evaluationId}`} onClick={() => navigate(`/evaluate/${evaluationId}`)}>
            {i18n.t('View evaluation')}
        </TableActionButton>
    );
};

export const BenchmarkTable = ({ specification, options, actions, title, rowAction, onCompare, markInUse = false, selectedRunId, compareByDefault = false, sortByBestByDefault = false, children }: Props) => {
    const { backtests } = specification;
    const evaluationId = backtests[0]?.id;
    // Chap Core 2.6 lists the configured metrics with the specification; older versions need the catalog.
    const catalog = useQuery({
        queryKey: ['evaluation-metric-catalog', evaluationId],
        queryFn: () => VisualizationsService.getAvailableMetricsV1VisualizationMetricsBacktestIdGet(evaluationId!),
        enabled: evaluationId != null && !specification.metrics,
        staleTime: 5 * 60 * 1000,
    });
    const metrics = specification.metrics ?? catalog.data;
    const [showAllMetrics, setShowAllMetrics] = useState(false);
    const allMetricIds = useMemo(() => getMetricIds(backtests, metrics), [backtests, metrics]);
    // Older Chap Core versions have no selected metrics, so keep showing every column there.
    const defaultMetricIds = useMemo(() => specification.metrics ? getDefaultMetricIds(allMetricIds, specification.metrics) : allMetricIds, [allMetricIds, specification.metrics]);
    const metricIds = showAllMetrics || !defaultMetricIds.length ? allMetricIds : defaultMetricIds;
    // Runs keep pointing at archived models, so resolve names against all of them.
    const { models } = useModels({ includeArchived: true });
    const [comparing, setComparing] = useState(compareByDefault);
    const { references, reference: selectedReference, select } = useReferenceModel(specification);
    const reference = comparing ? selectedReference : undefined;
    // Newest runs first until the user sorts by a column. Baselines are only shown as the reference to compare with.
    const runs = useMemo<BenchmarkRun[]>(() => backtests
        .map(run => ({
            ...run,
            // Chap Core names a tuned configuration by an id; say that it is tuned instead.
            modelName: run.configuredModel && isTunedConfiguration(run.configuredModel)
                ? getConfiguredModelName(run.configuredModel, run.configuredModel.modelTemplate?.displayName)
                : models?.find(model => model.id === run.configuredModel?.id)?.displayName || run.configuredModel?.name || run.modelId,
            comparison: getComparison(run, reference),
        }))
        .sort((a, b) => (b.created ?? '').localeCompare(a.created ?? '')), [backtests, models, reference]);
    // Compare with the reference model where it has results, otherwise with another run.
    const getComparisonId = useCallback((runId: number) => (
        selectedReference?.status === 'done' && selectedReference.backtestId != null && selectedReference.backtestId !== runId
            ? selectedReference.backtestId
            : backtests.find(run => run.id !== runId)?.id
    ), [selectedReference, backtests]);
    const columns = useMemo(() => [
        columnHelper.accessor('modelName', {
            id: 'model',
            header: i18n.t('Model'),
            cell: info => (
                <span className={styles.modelName}>
                    <span className={styles.strong}>{info.getValue()}</span>
                    {markInUse && info.row.original.predictionSetupId != null && <Tag positive>{i18n.t('In use')}</Tag>}
                </span>
            ),
        }),
        ...metricIds.map((metricId) => {
            const metric = metrics?.find(item => item.id === metricId);
            const bestRunIds = getBestRunIds(runs, metric);
            const label = metric?.displayName || prettifyMetricId(metricId);
            const score = (run: BenchmarkRun) => finite(run.aggregateMetrics[metricId]);
            // Comparison values are oriented so positive is better, whatever the metric's own direction.
            return columnHelper.accessor(run => reference ? finite(run.comparison?.[metricId]) : score(run), {
                id: `metric:${metricId}`,
                header: () => (
                    <span className={styles.metricHeader}>
                        {metric?.unit && !reference ? `${label} (${metric.unit})` : label}
                        <MetricInfoIcon metric={metric} comparedWith={reference && referenceName(reference)} />
                    </span>
                ),
                sortUndefined: 'last',
                sortingFn: reference
                    ? (a, b, id) => b.getValue<number>(id) - a.getValue<number>(id)
                    : (a, b, id) => metricSortKey(a.getValue<number>(id), metric) - metricSortKey(b.getValue<number>(id), metric),
                cell: (info) => {
                    const run = info.row.original;
                    const best = bestRunIds.has(run.id);
                    // A comparison model run is not compared with itself, so its row keeps the score the others are compared with.
                    if (reference && run.id === reference.backtestId) {
                        const referenceScore = score(run);
                        return referenceScore === undefined ? '—' : (
                            <span className={cx(styles.referenceScore, { [styles.best]: best })} title={i18n.t('Score of {{reference}}, which the other rows are compared with', { reference: referenceName(reference) })}>
                                {referenceScore.toLocaleString(undefined, { maximumSignificantDigits: 6 })}
                            </span>
                        );
                    }
                    const value = info.getValue();
                    if (value === undefined) return '—';
                    return (
                        <span
                            className={cx({
                                [comparisonStyles.better]: reference && value > 0,
                                [comparisonStyles.worse]: reference && value < 0,
                                [styles.best]: best,
                                // The best run can still be worse than the baseline, so the highlight keeps the comparison colour.
                                [styles.bestBetter]: best && reference && value > 0,
                                [styles.bestWorse]: best && reference && value < 0,
                            })}
                            title={best ? i18n.t('Best score among these runs') : undefined}
                        >
                            {reference ? formatComparison(value, metric) : value.toLocaleString(undefined, { maximumSignificantDigits: 6 })}
                        </span>
                    );
                },
            });
        }),
        columnHelper.accessor(run => run.modelTemplateVersion ?? undefined, {
            id: 'version',
            header: i18n.t('Version'),
            cell: info => info.getValue() ?? '—',
            sortUndefined: 'last',
        }),
        columnHelper.display({
            id: 'actions',
            header: i18n.t('Actions'),
            cell: ({ row }) => (
                <div className={styles.actions}>
                    {rowAction?.(row.original)}
                    {onCompare && (
                        <TableActionButton onClick={() => onCompare(row.original.id, getComparisonId(row.original.id))}>
                            {i18n.t('Compare forecasts')}
                        </TableActionButton>
                    )}
                    <ViewEvaluationButton evaluationId={row.original.id} />
                </div>
            ),
        }),
    ], [runs, metricIds, metrics, reference, rowAction, onCompare, getComparisonId, markInUse]);
    // The default sort follows the first score column until the user sorts, since the metrics can load after the first render.
    const [userSorting, setUserSorting] = useState<SortingState>();
    const defaultSortColumn = sortByBestByDefault && metricIds.length ? `metric:${metricIds[0]}` : undefined;
    // The same array from one render to the next. The table takes a new array as a change of sorting, updates its own state and renders again, without end.
    const defaultSorting = useMemo<SortingState>(() => (defaultSortColumn ? [{ id: defaultSortColumn, desc: false }] : []), [defaultSortColumn]);
    const sorting = userSorting ?? defaultSorting;
    const table = useReactTable({
        data: runs,
        columns,
        state: { sorting },
        onSortingChange: updater => setUserSorting(typeof updater === 'function' ? updater(sorting) : updater),
        enableSortingRemoval: false,
        getRowId: run => String(run.id),
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
    });

    const referenceSelect = selectedReference && (
        <SingleSelect dense disabled={!comparing} selected={String(selectedReference.configuredModel.id)} onChange={({ selected }) => select(selected)}>
            {references.map(item => (
                <MenuItem key={item.configuredModel.id} value={String(item.configuredModel.id)} label={referenceLabel(item)} />
            ))}
        </SingleSelect>
    );

    return (
        <>
            <div>
                <h2 className={styles.cardTitle}>{title ?? i18n.t('Benchmarks')}</h2>
                <p className={styles.caption}>
                    {reference
                        ? i18n.t('Scores compared with {{reference}}, aggregated across all splits and organisation units. Positive means better than {{reference}}, negative means worse. The best score in each column is highlighted, including ties.', { reference: referenceName(reference) })
                        : i18n.t('Aggregate scores across all splits and organisation units. The best score in each column is highlighted, including ties. Best only means best among these runs, not necessarily a good score.')}
                </p>
            </div>
            <div className={styles.toolbar}>
                <div className={styles.actions}>
                    {referenceSelect && (
                        <>
                            <Checkbox
                                dense
                                label={i18n.t('Compare with baseline')}
                                checked={comparing}
                                onChange={({ checked }) => setComparing(checked)}
                            />
                            {comparing ? referenceSelect : (
                                <Tooltip content={i18n.t('Tick Compare with baseline to choose the reference.')}>
                                    {referenceSelect}
                                </Tooltip>
                            )}
                            <LearnLink article="baseline-models" variant="icon" />
                        </>
                    )}
                    {options}
                </div>
                <div className={styles.actions}>
                    {actions}
                    {defaultMetricIds.length > 0 && defaultMetricIds.length < allMetricIds.length && (
                        <Button small onClick={() => setShowAllMetrics(!showAllMetrics)}>
                            {showAllMetrics ? i18n.t('Show default metrics') : i18n.t('Show all metrics')}
                        </Button>
                    )}
                    <Button
                        small
                        disabled={!backtests.length}
                        onClick={() => saveAs(
                            new Blob([benchmarkCsv(specification, table.getRowModel().rows.map(row => row.original))], { type: 'text/csv;charset=utf-8' }),
                            `benchmark-${specification.id}.csv`,
                        )}
                    >
                        {i18n.t('Download CSV')}
                    </Button>
                </div>
            </div>
            {children}
            {catalog.isError && (
                <NoticeBox warning title={i18n.t('Metric descriptions unavailable')}>
                    {i18n.t('Scores are still available, but best values cannot be highlighted without metric definitions.')}
                </NoticeBox>
            )}
            {!backtests.length ? (
                <NoticeBox title={i18n.t('No model runs yet')}>
                    {i18n.t('Add models to run them against this benchmark. Completed runs will appear here.')}
                </NoticeBox>
            ) : (
                <div className={styles.table}>
                    <DataTable>
                        <DataTableHead>
                            {table.getHeaderGroups().map(group => (
                                <DataTableRow key={group.id}>
                                    {group.headers.map(header => (
                                        <DataTableColumnHeader
                                            key={header.id}
                                            className={header.column.id === 'model' ? styles.sticky : undefined}
                                            {...(header.column.getCanSort() ? {
                                                sortDirection: header.column.getIsSorted() || 'default',
                                                sortIconTitle: i18n.t('Sort by {{column}}', { column: header.column.id }),
                                                onSortIconClick: () => header.column.toggleSorting(),
                                            } : {})}
                                        >
                                            {flexRender(header.column.columnDef.header, header.getContext())}
                                        </DataTableColumnHeader>
                                    ))}
                                </DataTableRow>
                            ))}
                        </DataTableHead>
                        <DataTableBody>
                            {table.getRowModel().rows.map(row => (
                                <DataTableRow key={row.id}>
                                    {row.getVisibleCells().map(cell => (
                                        <DataTableCell
                                            key={cell.id}
                                            className={isMetricColumn(cell.column.id) ? styles.number : cell.column.id === 'model' ? styles.sticky : undefined}
                                            // Green, as the tag by the name. The chosen row is a light teal, so it is seen but does not stand out more than the scores.
                                            backgroundColor={markInUse && row.original.predictionSetupId != null
                                                ? colors.green050
                                                : row.original.id === selectedRunId ? colors.teal050 : undefined}
                                        >
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </DataTableCell>
                                    ))}
                                </DataTableRow>
                            ))}
                        </DataTableBody>
                    </DataTable>
                </div>
            )}
            {/* By the first metric of the table, which is the one the models are ranked by elsewhere. */}
            <SelectionBiasSummary
                specification={specification}
                metric={metrics?.find(item => item.id === defaultMetricIds[0])}
                getModelName={backtestId => runs.find(run => run.id === backtestId)?.modelName}
            />
        </>
    );
};
