import { expect, it, vi } from 'vitest';
import type { useDataEngine } from '@dhis2/app-runtime';
import { fetchAnalytics, fetchOrgUnits } from './queryUtils';
import { queryWithAliasFallback } from '@/utils/queryAlias';

vi.mock('@/utils/queryAlias', () => ({ queryWithAliasFallback: vi.fn() }));

const dataEngine = {} as ReturnType<typeof useDataEngine>;
const unitIds = Array.from({ length: 401 }, (_, index) => `U${String(index).padStart(10, '0')}`);

it('has DHIS2 resolve the selection, then fetches data and geometry in sequential batches of at most 200', async () => {
    let active = 0;
    let maxActive = 0;
    const batchSizes: number[] = [];
    vi.mocked(queryWithAliasFallback).mockImplementation(async (_, { resource, params }) => {
        maxActive = Math.max(maxActive, ++active);
        await Promise.resolve();
        active--;
        if (params.skipData) {
            return { metaData: { dimensions: { ou: unitIds } }, rows: [] };
        }
        const ids = resource === 'analytics'
            ? String(params.dimension).split(',')[1].slice('ou:'.length).split(';')
            : String(params.filter).slice('id:in:['.length, -1).split(',');
        batchSizes.push(ids.length);
        return resource === 'analytics'
            ? { metaData: { dimensions: { ou: ids } }, rows: ids.map(id => ['cases', id, '202401', '1']) }
            : { organisationUnits: ids.map(id => ({ id })) };
    });
    const onProgress = vi.fn();

    const { response } = await fetchAnalytics(['cases'], ['202401'], ['boundary', 'LEVEL-4'], dataEngine, onProgress);
    const { geojson } = await fetchOrgUnits(response.metaData.dimensions.ou, dataEngine, onProgress);

    expect(vi.mocked(queryWithAliasFallback).mock.calls[0][1].params).toMatchObject({
        dimension: 'dx:cases,ou:boundary;LEVEL-4,pe:202401',
        skipData: true,
    });
    expect(batchSizes).toEqual([200, 200, 1, 200, 200, 1]);
    expect(maxActive).toBe(1);
    expect(response.rows).toEqual(unitIds.map(id => ['cases', id, '202401', '1']));
    expect(geojson.organisationUnits.map(unit => unit.id)).toEqual(unitIds);
    expect(onProgress).toHaveBeenCalledWith(expect.stringContaining('201–400 of 401'));
});
