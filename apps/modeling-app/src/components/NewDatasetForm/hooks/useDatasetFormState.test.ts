import { describe, expect, it } from 'vitest';
import { createDatasetFormSchema, resolveTargetColumn, type DatasetFormValues } from './useDatasetFormState';

const dataItem = { id: 'data1', displayName: 'Cases', dimensionItemType: 'DATA_ELEMENT' as const };

const formData: DatasetFormValues = {
    name: 'Reusable data',
    periodType: 'MONTH',
    fromPeriodId: '202401',
    toPeriodId: '202402',
    orgUnits: [{ id: 'LEVEL-2' }],
    columns: [{ covariateName: 'disease_cases', dataItem }],
    targetColumn: '',
    maskedRanges: [],
};

const schema = createDatasetFormSchema({ calendar: 'gregory', locale: 'en', timeZone: 'UTC' });

describe('datasetFormSchema', () => {
    it('accepts a complete dataset', () => {
        expect(schema.safeParse(formData).success).toBe(true);
    });

    it('accepts program data elements offered by the data item picker', () => {
        const programDataElement = { ...dataItem, dimensionItemType: 'PROGRAM_DATA_ELEMENT' as const };
        expect(schema.safeParse({
            ...formData,
            columns: [{ covariateName: 'disease_cases', dataItem: programDataElement }],
        }).success).toBe(true);
    });

    it('requires a data item and at least one column', () => {
        expect(schema.safeParse({ ...formData, columns: [{ covariateName: 'cases' }] }).success).toBe(false);
        expect(schema.safeParse({ ...formData, columns: [] }).success).toBe(false);
    });

    it('rejects duplicate covariate names, ignoring surrounding whitespace', () => {
        expect(schema.safeParse({
            ...formData,
            columns: [
                { covariateName: 'disease_cases', dataItem },
                { covariateName: ' disease_cases ', dataItem },
            ],
        }).success).toBe(false);
    });

    it('rejects a reversed period range', () => {
        expect(schema.safeParse({ ...formData, fromPeriodId: '202402', toPeriodId: '202401' }).success).toBe(false);
        expect(schema.safeParse({ ...formData, maskedRanges: [{ start: '202402', end: '202401', name: '' }] }).success).toBe(false);
    });
});

describe('resolveTargetColumn', () => {
    it('keeps a chosen column and otherwise falls back to disease_cases', () => {
        expect(resolveTargetColumn(['disease_cases', 'malaria'], 'malaria')).toBe('malaria');
        expect(resolveTargetColumn(['disease_cases', 'malaria'], 'removed')).toBe('disease_cases');
        expect(resolveTargetColumn(['malaria'], '')).toBe('');
    });
});
