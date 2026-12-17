import type { MetricInfo } from '@dhis2-chap/ui';

/* One row of Chap Core's metric export: a metric's score for one forecast of one org unit and period. */
export type MetricCell = {
    metricId: string;
    orgUnit: string;
    period: string;
    value: number;
};

/* Chap Core averages a metric over its forecasts, except RMSE, which takes the root mean square of the errors. */
const ROOT_MEAN_SQUARE_METRIC_IDS = ['rmse'];

const comparePeriods = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true });

/* Reads the CSV from GET /v1/crud/metric/csv. Cells without a score are left out, as Chap Core leaves them out of its averages. */
export const parseMetricCells = (csv: string): MetricCell[] => {
    const [header = '', ...lines] = csv.trim().split(/\r?\n/);
    const columns = header.split(',');
    const [metricIndex, orgUnitIndex, periodIndex, valueIndex] = ['metric_id', 'location', 'time_period', 'metric']
        .map(name => columns.indexOf(name));
    if ([metricIndex, orgUnitIndex, periodIndex, valueIndex].includes(-1)) {
        throw new Error(`Unexpected metric export columns: ${header}`);
    }

    return lines.flatMap((line) => {
        const fields = line.split(',');
        const value = fields[valueIndex] ? Number(fields[valueIndex]) : NaN;
        if (!Number.isFinite(value)) return [];
        return [{ metricId: fields[metricIndex], orgUnit: fields[orgUnitIndex], period: fields[periodIndex], value }];
    });
};

export const getMetricCellOptions = (cells: MetricCell[]) => ({
    orgUnitIds: [...new Set(cells.map(cell => cell.orgUnit))],
    periodIds: [...new Set(cells.map(cell => cell.period))].sort(comparePeriods),
});

/* Scores over the selected org units and periods, aggregated as Chap Core does. An empty selection means all of them. */
export const aggregateMetricCells = (cells: MetricCell[], orgUnitIds: string[], periodIds: string[]) => {
    const orgUnits = new Set(orgUnitIds);
    const periods = new Set(periodIds);
    const totals = new Map<string, { sum: number; count: number }>();

    cells.forEach((cell) => {
        if (orgUnits.size > 0 && !orgUnits.has(cell.orgUnit)) return;
        if (periods.size > 0 && !periods.has(cell.period)) return;
        const total = totals.get(cell.metricId) ?? { sum: 0, count: 0 };
        total.sum += ROOT_MEAN_SQUARE_METRIC_IDS.includes(cell.metricId) ? cell.value ** 2 : cell.value;
        total.count += 1;
        totals.set(cell.metricId, total);
    });

    return Object.fromEntries([...totals].map(([metricId, { sum, count }]) => {
        const mean = sum / count;
        return [metricId, ROOT_MEAN_SQUARE_METRIC_IDS.includes(metricId) ? Math.sqrt(mean) : mean];
    }));
};

const distanceToTarget = (score: number, target: number, behavior: MetricInfo['targetBehavior']) => (
    behavior === 'at_least' ? Math.max(target - score, 0) : Math.abs(score - target)
);

/* A score compared with a reference model's score, with the metric's comparison operator as Chap Core defines it. Positive is better; undefined without a comparison. */
export const compareScores = (score: number | undefined, referenceScore: number | undefined, metric?: MetricInfo) => {
    if (score === undefined || referenceScore === undefined || !Number.isFinite(score) || !Number.isFinite(referenceScore) || !metric) return undefined;
    const minimize = metric.optimizationDirection === 'minimize';
    const maximize = metric.optimizationDirection === 'maximize';
    let value: number | undefined;
    if (metric.comparisonOp === 'skill_ratio' && referenceScore !== 0) {
        value = minimize ? 1 - score / referenceScore : maximize ? score / referenceScore - 1 : undefined;
    } else if (metric.comparisonOp === 'difference') {
        value = minimize ? referenceScore - score : maximize ? score - referenceScore : undefined;
    } else if (metric.comparisonOp === 'target_distance' && metric.target != null) {
        value = distanceToTarget(referenceScore, metric.target, metric.targetBehavior) - distanceToTarget(score, metric.target, metric.targetBehavior);
    }
    return value !== undefined && Number.isFinite(value) ? value : undefined;
};
