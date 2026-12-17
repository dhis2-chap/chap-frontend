import { useState } from 'react';
import cx from 'classnames';
import i18n from '@dhis2/d2-i18n';
import { useQuery } from '@tanstack/react-query';
import { MetricInfo, ReferenceModelResult, TargetBehavior, VisualizationsService, Widget } from '@dhis2-chap/ui';
import { Button } from '@dhis2/ui';
import { useBacktestSpecification } from '@/pages/BenchmarksPage/useBacktestSpecification';
import { ChapErrorNotice } from '@/components/ChapErrorNotice';
import { LearnLink } from '@/components/Learn';
import { MetricInfoIcon } from '@/components/MetricInfoIcon/MetricInfoIcon';
import { ReferenceModelSelector } from '@/components/ModelComparisons/ReferenceModelSelector';
import { MetricComparison } from '@/components/ModelComparisons/MetricComparison';
import { getComparisonValue, referenceName, useReferenceModel } from '@/components/ModelComparisons/referenceModels';
import {
    HEADLINE_METRIC_IDS,
    HIDDEN_METRIC_IDS,
    TARGET_TOLERANCE,
    formatScore,
    getDefaultMetricIds,
    prettifyMetricId,
    sortMetricIds,
} from './metricCatalog';
import { compareScores } from './metricSubset';
import { MetricSubsetFilter, useMetricSubset } from './MetricSubsetFilter';
import styles from './EvaluationMetricsWidget.module.css';

type Props = {
    evaluationId: number;
    specificationId?: number;
    metrics?: Record<string, number> | null;
};

const formatTarget = (target: number) => target.toLocaleString(undefined, { maximumFractionDigits: 2 });

/* Rounded before comparing, so floating point noise (0.8 - 0.65 = 0.15000000000000002) does not push a score exactly at the tolerance over it. */
const distanceFromTarget = (score: number, target: number) => Math.round(Math.abs(score - target) * 1e6) / 1e6;

type MetricRowProps = {
    metricId: string;
    score: number;
    info?: MetricInfo;
    reference?: ReferenceModelResult;
    comparison?: number;
    referenceScore?: number;
};

const MetricRow = ({ metricId, score, info, reference, comparison, referenceScore }: MetricRowProps) => {
    const target = info?.target;
    const label = info?.displayName?.trim() || prettifyMetricId(metricId);
    /* The tolerance is an absolute distance, so a zero target on a raw-unit metric like peak value difference would flag a miss of 0.15 cases. */
    const offTarget = Number.isFinite(score) &&
        target != null && target !== 0 &&
        (info?.targetBehavior !== TargetBehavior.AT_LEAST || score < target) &&
        distanceFromTarget(score, target) > TARGET_TOLERANCE;

    return (
        <div className={styles.row}>
            <span className={styles.label}>
                {label}
                <MetricInfoIcon metric={info} />
            </span>
            <span className={styles.valueGroup}>
                <span className={cx(styles.value, { [styles.offTarget]: offTarget })}>
                    {Number.isFinite(score) ? formatScore(score, info?.unit) : i18n.t('Not available')}
                </span>
                {target != null && (
                    <span className={styles.target}>
                        {i18n.t('target {{target}}', { target: formatTarget(target) })}
                    </span>
                )}
                <MetricComparison metric={info} reference={reference} value={comparison} referenceScore={referenceScore} />
            </span>
        </div>
    );
};

export const EvaluationMetricsWidget = ({ evaluationId, specificationId, metrics }: Props) => {
    const [expanded, setExpanded] = useState(false);
    // Include archived and comparison models so every evaluation gets its comparisons.
    const specification = useBacktestSpecification(specificationId ?? 0, true, true);
    const { references, reference, select } = useReferenceModel(specification.data);
    const subset = useMetricSubset(evaluationId, reference?.backtestId ?? undefined);
    /* A metric Chap Core does not score per org unit and period, like org unit ranking, shows as not available for a subset. */
    const shownMetrics = subset.metrics
        ? Object.fromEntries(Object.keys(metrics ?? {}).map(metricId => [metricId, subset.metrics?.[metricId] ?? NaN]))
        : metrics;
    const run = specification.data?.backtests.find(item => item.id === evaluationId);
    // Chap Core lists reference runs under baselines, not backtests, so a reference model's own evaluation has nothing to compare with.
    const isReferenceRun = references.some(item => item.backtestId === evaluationId);
    const { data: fallbackCatalog } = useQuery({
        queryKey: ['evaluation-metric-catalog', evaluationId],
        queryFn: () => VisualizationsService.getAvailableMetricsV1VisualizationMetricsBacktestIdGet(evaluationId),
        enabled: Object.keys(metrics ?? {}).length > 0 && !specification.isInitialLoading && !specification.data?.metrics,
        staleTime: 5 * 60 * 1000,
        retry: 0,
        refetchOnWindowFocus: false,
    });
    const metricCatalog = specification.data?.metrics ?? fallbackCatalog;
    const metricInfoById = new Map(metricCatalog?.map(info => [info.id, info]));

    const visibleIds = sortMetricIds(
        Object.keys(shownMetrics ?? {}).filter(metricId => !HIDDEN_METRIC_IDS.includes(metricId)),
        metricCatalog,
    );
    const defaultIds = getDefaultMetricIds(visibleIds, metricCatalog);
    /* An evaluation can report only metrics outside the defaults, and the collapsed widget must still show rows. */
    const collapsedIds = defaultIds.length > 0 ? defaultIds : visibleIds.slice(0, HEADLINE_METRIC_IDS.length);
    const shownIds = expanded ? visibleIds : collapsedIds;
    const hiddenCount = visibleIds.length - shownIds.length;
    /* Chap Core compares the whole evaluation; a subset is compared here with the same subset of the reference model's forecasts. */
    const getComparison = (metricId: string) => {
        if (!subset.metrics) {
            return { comparison: getComparisonValue(run, reference, metricId), referenceScore: reference?.aggregateMetrics?.[metricId] };
        }
        const referenceScore = subset.referenceMetrics?.[metricId];
        return { comparison: compareScores(subset.metrics[metricId], referenceScore, metricInfoById.get(metricId)), referenceScore };
    };

    return (
        <Widget
            header={(
                <span>
                    {i18n.t('Evaluation metrics')}
                    {' '}
                    <LearnLink article="metrics" variant="icon" />
                </span>
            )}
            noncollapsible
        >
            <div className={styles.content}>
                {visibleIds.length === 0 ? (
                    <p className={styles.intro}>
                        {i18n.t('No metrics available for this evaluation.')}
                    </p>
                ) : (
                    <>
                        <p className={styles.intro}>
                            {subset.metrics
                                ? i18n.t('Scores aggregated across the selected organisation units and forecast periods.')
                                : i18n.t('Scores aggregated across all evaluation splits and organisation units.')}
                        </p>
                        <Button small secondary onClick={subset.toggle} dataTest="metric-subset-toggle">
                            {subset.isOpen
                                ? i18n.t('Show all organisation units and periods')
                                : i18n.t('Filter by organisation unit or period')}
                        </Button>
                        {subset.isOpen && <MetricSubsetFilter subset={subset} />}
                        {specification.isError && (
                            <ChapErrorNotice error={specification.error} title={i18n.t('Could not load comparisons')} />
                        )}
                        {specification.data?.baselines !== undefined && !isReferenceRun && (
                            <ReferenceModelSelector
                                showLearnLink
                                references={references}
                                reference={reference}
                                onSelect={select}
                            />
                        )}
                        {subset.referenceCells.isError && reference && (
                            <ChapErrorNotice
                                error={subset.referenceCells.error as Error}
                                title={i18n.t('Could not load the scores of {{reference}} per organisation unit and period', { reference: referenceName(reference), interpolation: { escapeValue: false } })}
                            />
                        )}
                        <div className={styles.rows}>
                            {shownIds.map(metricId => (
                                <MetricRow
                                    key={metricId}
                                    metricId={metricId}
                                    info={metricInfoById.get(metricId)}
                                    score={(shownMetrics ?? {})[metricId]}
                                    reference={reference}
                                    {...getComparison(metricId)}
                                />
                            ))}
                        </div>
                        {(expanded || hiddenCount > 0) && (
                            <Button small secondary onClick={() => setExpanded(!expanded)}>
                                {expanded
                                    ? i18n.t('Show fewer metrics')
                                    : i18n.t('Show all metrics')}
                            </Button>
                        )}
                    </>
                )}
            </div>
        </Widget>
    );
};
