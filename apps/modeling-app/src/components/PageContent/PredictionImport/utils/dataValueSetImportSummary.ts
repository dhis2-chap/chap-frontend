import i18n from '@dhis2/d2-i18n';

const MAX_REPORTED_CONFLICTS = 3;

const isRecord = (value: unknown): value is Record<string, unknown> => (
    !!value && typeof value === 'object' && !Array.isArray(value)
);

const getResponseRecord = (result: unknown) => {
    if (!isRecord(result)) {
        return undefined;
    }

    return isRecord(result.response) ? result.response : result;
};

const getConflicts = (response: Record<string, unknown> | undefined): unknown[] => {
    const conflicts = response?.conflicts ?? response?.importConflicts;
    return Array.isArray(conflicts) ? conflicts : [];
};

const hasRejectedIndexes = (response: Record<string, unknown> | undefined) => (
    Array.isArray(response?.rejectedIndexes) && response.rejectedIndexes.length > 0
);

const describeConflicts = (conflicts: unknown[]): string => {
    const messages = Array.from(new Set(
        conflicts
            .map(conflict => (isRecord(conflict) && typeof conflict.value === 'string' ? conflict.value : null))
            .filter((message): message is string => !!message),
    ));

    if (!messages.length) {
        return '';
    }

    const reported = messages.slice(0, MAX_REPORTED_CONFLICTS).join('; ');
    const remaining = messages.length - MAX_REPORTED_CONFLICTS;

    return remaining > 0
        ? i18n.t('{{conflicts}} (and {{count}} more)', { conflicts: reported, count: remaining })
        : reported;
};

const withDetails = (message: string, details: string) => (
    details ? `${message} ${details}` : message
);

/**
 * DHIS2 answers a data value import that has conflicts with HTTP 409, even
 * when the import summary only reports ignored values. The app runtime turns
 * that into a FetchError whose `details` hold the parsed response body.
 * Returns that body when it is an import summary, so callers can judge the
 * summary themselves, and undefined for any other error.
 */
export const getImportSummaryFromError = (error: unknown): Record<string, unknown> | undefined => {
    if (!isRecord(error) || !isRecord(error.details)) {
        return undefined;
    }

    const response = getResponseRecord(error.details);
    const isImportSummary = response?.responseType === 'ImportSummary'
        || (typeof response?.status === 'string' && isRecord(response?.importCount));

    return isImportSummary ? error.details : undefined;
};

export const assertDataValueSetImportAccepted = (
    result: unknown,
    { allowIgnored }: { allowIgnored: boolean },
) => {
    const response = getResponseRecord(result);
    const conflicts = getConflicts(response);

    if (response?.status === 'ERROR') {
        throw new Error(withDetails(
            i18n.t('DHIS2 rejected the data value import.'),
            describeConflicts(conflicts),
        ));
    }

    if (!allowIgnored && conflicts.length > 0) {
        throw new Error(withDetails(
            i18n.t('DHIS2 reported conflicts while importing data values.'),
            describeConflicts(conflicts),
        ));
    }

    if (!allowIgnored && hasRejectedIndexes(response)) {
        throw new Error(i18n.t('DHIS2 rejected one or more data values.'));
    }
};
