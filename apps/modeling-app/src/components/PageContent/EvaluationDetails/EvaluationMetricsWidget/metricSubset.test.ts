import { describe, expect, it } from 'vitest';
import type { MetricInfo } from '@dhis2-chap/ui';
import { aggregateMetricCells, aggregateSameForecasts, compareScores, getSplitCells, getMetricCellOptions, groupByOrgUnit, parseMetricCells } from './metricSubset';

/* The shape of GET /v1/crud/metric/csv, with one cell Chap Core could not score. */
const CSV = `metric_id,location,time_period,horizon_distance,metric
mae,ouA,202301,1,2.0
mae,ouA,202302,1,4.0
mae,ouB,202301,1,6.0
mae,ouB,202310,1,
rmse,ouA,202301,1,3.0
rmse,ouB,202301,1,4.0
`;

describe('metric subsets', () => {
    const cells = parseMetricCells(CSV);

    it('averages every forecast of the whole evaluation like Chap Core, with the root mean square for RMSE', () => {
        const all = aggregateMetricCells(cells, [], []);
        expect(all.mae).toBe(4);
        expect(all.rmse).toBeCloseTo(Math.sqrt((9 + 16) / 2));
    });

    it('scores only the selected org units and periods', () => {
        expect(aggregateMetricCells(cells, ['ouA'], [])).toEqual({ mae: 3, rmse: 3 });
        expect(aggregateMetricCells(cells, ['ouA', 'ouB'], ['202301'])).toEqual({ mae: 4, rmse: Math.sqrt(12.5) });
        expect(aggregateMetricCells(cells, ['ouB'], ['202302'])).toEqual({});
    });

    it('offers the org units and periods in chronological order, leaving out unscored cells', () => {
        expect(getMetricCellOptions(cells)).toEqual({ orgUnitIds: ['ouA', 'ouB'], periodIds: ['202301', '202302'] });
        expect(getMetricCellOptions(parseMetricCells('metric_id,location,time_period,metric\nmae,ou,2023W10,1\nmae,ou,2023W9,1')).periodIds)
            .toEqual(['2023W9', '2023W10']);
    });

    it('compares with a reference model the way Chap Core does, positive meaning better', () => {
        const metric = (comparisonOp: string, optimizationDirection?: string, target?: number, targetBehavior?: string) =>
            ({ id: 'm', displayName: 'M', sortOrder: 0, isSelected: true, comparisonOp, optimizationDirection, target, targetBehavior }) as MetricInfo;
        expect(compareScores(30, 40, metric('skill_ratio', 'minimize'))).toBeCloseTo(0.25);
        expect(compareScores(30, 20, metric('skill_ratio', 'maximize'))).toBeCloseTo(0.5);
        expect(compareScores(30, 0, metric('skill_ratio', 'minimize'))).toBeUndefined();
        expect(compareScores(30, 40, metric('difference', 'minimize'))).toBe(10);
        expect(compareScores(0.6, 0.5, metric('target_distance', undefined, 0.8, 'closest'))).toBeCloseTo(0.1);
        expect(compareScores(0.9, 0.7, metric('target_distance', undefined, 0.8, 'at_least'))).toBeCloseTo(0.1);
        expect(compareScores(30, undefined, metric('skill_ratio', 'minimize'))).toBeUndefined();
    });

    it('scores two evaluations of an org unit on only the periods both forecast', () => {
        const other = parseMetricCells('metric_id,location,time_period,metric\nmae,ouA,202301,10\nmae,ouA,202303,20\nmae,ouB,202301,30');
        expect(aggregateSameForecasts(groupByOrgUnit(cells).get('ouA')!, groupByOrgUnit(other).get('ouA')!)).toEqual([{ mae: 2, rmse: 3 }, { mae: 10 }]);
        expect(aggregateSameForecasts(cells, other)).toEqual([{ mae: 4, rmse: Math.sqrt(12.5) }, { mae: 20 }]);
        expect(aggregateSameForecasts(cells, parseMetricCells('metric_id,location,time_period,metric\nmae,ouA,202305,1'))).toEqual([{}, {}]);
    });

    it('keeps the forecasts made at one split, matching each horizon to its period', () => {
        const splitCells = parseMetricCells('metric_id,location,time_period,horizon_distance,metric\nmae,ou,202301,1,1\nmae,ou,202302,1,2\nmae,ou,202302,2,3\nmae,ou,202303,2,4\nmae,ou,202303,3,5');
        expect(getSplitCells(splitCells, ['202301', '202302', '202303']).map(cell => cell.value)).toEqual([1, 3, 5]);
        expect(getSplitCells(parseMetricCells('metric_id,location,time_period,metric\nmae,ou,202301,1'), ['202301'])).toEqual([]);
    });
});
