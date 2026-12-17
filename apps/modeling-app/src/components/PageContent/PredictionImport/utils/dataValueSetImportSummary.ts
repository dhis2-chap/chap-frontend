const isRecord = (value: unknown): value is Record<string, unknown> => (
    !!value && typeof value === 'object' && !Array.isArray(value)
);

const getResponseRecord = (result: unknown): Record<string, unknown> | undefined => {
    if (!isRecord(result)) {
        return undefined;
    }

    return isRecord(result.response) ? result.response : result;
};

// Period after the latest open future period: no value can be stored there.
const isClosedFuturePeriodConflict = (conflict: unknown) => (
    isRecord(conflict) && conflict.errorCode === 'E7641'
);

const hasConflicts = (
    response: Record<string, unknown> | undefined,
    allowIgnored: boolean,
): boolean => {
    const conflicts = response?.conflicts ?? response?.importConflicts;
    return Array.isArray(conflicts) && conflicts.some(conflict => (
        !allowIgnored || !isClosedFuturePeriodConflict(conflict)
    ));
};

const hasRejectedIndexes = (response: Record<string, unknown> | undefined): boolean => (
    Array.isArray(response?.rejectedIndexes) && response.rejectedIndexes.length > 0
);

/**
 * DHIS2 answers an import with conflicts with HTTP 409, even when it only
 * ignored values, and the app runtime throws on it with the response body in
 * `details`. Returns that body when it is an import summary.
 */
export const getImportSummaryFromError = (error: unknown) => {
    if (!isRecord(error) || !isRecord(error.details)) {
        return undefined;
    }

    return getResponseRecord(error.details)?.responseType === 'ImportSummary'
        ? error.details
        : undefined;
};

export const assertDataValueSetImportAccepted = (
    result: unknown,
    { allowIgnored }: { allowIgnored: boolean },
) => {
    const response = getResponseRecord(result);
    const status = response?.status;

    if (status === 'ERROR') {
        throw new Error('DHIS2 rejected the data value import.');
    }

    if (hasConflicts(response, allowIgnored)) {
        throw new Error('DHIS2 reported conflicts while importing data values.');
    }

    if (!allowIgnored && hasRejectedIndexes(response)) {
        throw new Error('DHIS2 rejected one or more data values.');
    }
};
