import { useQuery } from '@tanstack/react-query';
import { MetricsService, VisualizationsService } from '@dhis2-chap/ui';
import { parseMetricCells } from './metricSubset';

/* The metrics Chap Core can score for an evaluation. */
export const useMetricCatalog = (evaluationId: number | undefined, enabled: boolean) => useQuery({
    queryKey: ['evaluation-metric-catalog', evaluationId],
    queryFn: () => VisualizationsService.getAvailableMetricsV1VisualizationMetricsBacktestIdGet(evaluationId!),
    enabled: enabled && evaluationId != null,
    staleTime: 5 * 60 * 1000,
    retry: 0,
    refetchOnWindowFocus: false,
});

/* Chap Core's score of every forecast, computed on request, so load it only where it is shown. */
export const useMetricCells = (evaluationId: number | undefined, enabled: boolean) => useQuery({
    queryKey: ['evaluation-metric-cells', evaluationId],
    queryFn: async () => parseMetricCells(await MetricsService.getMetricsCsvV1CrudMetricCsvGet(evaluationId!)),
    enabled: enabled && evaluationId != null,
    staleTime: Infinity,
    retry: 0,
    refetchOnWindowFocus: false,
});
