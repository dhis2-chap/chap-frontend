import { describe, expect, it } from 'vitest';
import { aggregateMetricCells, getMetricCellOptions, parseMetricCells } from './metricSubset';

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
});
