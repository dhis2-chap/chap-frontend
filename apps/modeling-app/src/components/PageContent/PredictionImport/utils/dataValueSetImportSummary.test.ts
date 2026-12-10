import { describe, expect, it } from 'vitest';
import { assertDataValueSetImportAccepted, getImportSummaryFromError } from './dataValueSetImportSummary';

describe('assertDataValueSetImportAccepted', () => {
    it('accepts ignored values when DHIS2 reports no conflicts or rejected indexes', () => {
        expect(() => assertDataValueSetImportAccepted({
            response: {
                status: 'SUCCESS',
                importCount: {
                    imported: 58,
                    updated: 204,
                    ignored: 3,
                    deleted: 0,
                },
                conflicts: [],
                rejectedIndexes: [],
            },
        }, { allowIgnored: false })).not.toThrow();
    });

    it('rejects values when DHIS2 reports conflicts', () => {
        expect(() => assertDataValueSetImportAccepted({
            response: {
                status: 'WARNING',
                importCount: {
                    imported: 0,
                    updated: 0,
                    ignored: 1,
                    deleted: 0,
                },
                conflicts: [
                    {
                        object: 'notARealId12',
                        value: 'Data element not found or not accessible: `notARealId12`',
                    },
                ],
                rejectedIndexes: [0],
            },
        }, { allowIgnored: false })).toThrow(
            'DHIS2 reported conflicts while importing data values.',
        );
    });

    it('rejects values when DHIS2 reports rejected indexes without conflicts', () => {
        expect(() => assertDataValueSetImportAccepted({
            response: {
                status: 'WARNING',
                importCount: {
                    imported: 0,
                    updated: 0,
                    ignored: 1,
                    deleted: 0,
                },
                conflicts: [],
                rejectedIndexes: [0],
            },
        }, { allowIgnored: false })).toThrow(
            'DHIS2 rejected one or more data values.',
        );
    });

    it('includes the DHIS2 conflict messages in the error', () => {
        const conflicts = ['a', 'b', 'c', 'd', 'e'].map(id => ({
            object: id,
            value: `Conflict ${id}`,
        }));

        expect(() => assertDataValueSetImportAccepted({
            response: { status: 'WARNING', conflicts: [...conflicts, conflicts[0]] },
        }, { allowIgnored: false })).toThrow(
            'DHIS2 reported conflicts while importing data values. Conflict a; Conflict b; Conflict c (and 2 more)',
        );
    });

    it('accepts ignored values with conflicts when ignored values are allowed', () => {
        expect(() => assertDataValueSetImportAccepted({
            response: {
                status: 'WARNING',
                conflicts: [{ object: '2027W12', value: 'Period 2027W12 is after latest open future period 2027W11' }],
                rejectedIndexes: [0],
            },
        }, { allowIgnored: true })).not.toThrow();
    });
});

describe('getImportSummaryFromError', () => {
    it('returns the import summary of a 409 conflict response', () => {
        const details = {
            httpStatusCode: 409,
            status: 'WARNING',
            response: {
                responseType: 'ImportSummary',
                status: 'WARNING',
                importCount: { imported: 0, updated: 0, ignored: 1, deleted: 20 },
                conflicts: [],
            },
        };

        expect(getImportSummaryFromError({ type: 'unknown', details })).toBe(details);
    });

    it('ignores errors that do not carry an import summary', () => {
        expect(getImportSummaryFromError(new Error('Network error'))).toBeUndefined();
        expect(getImportSummaryFromError({
            details: { httpStatusCode: 500, status: 'ERROR', message: 'Internal error' },
        })).toBeUndefined();
    });
});
