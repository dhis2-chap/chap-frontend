import type { useDataEngine } from '@dhis2/app-runtime';

type Engine = ReturnType<typeof useDataEngine>;

const isNotFound = (error: unknown) => (error as { details?: { httpStatusCode?: number } })?.details?.httpStatusCode === 404;

export const readModelingEntry = async (engine: Engine, key: string) => {
    try {
        const { entry } = await engine.query({ entry: { resource: `dataStore/modeling/${key}` } });
        return entry;
    } catch (error) {
        if (isNotFound(error)) return null;
        throw error;
    }
};

export const writeModelingEntry = async (engine: Engine, key: string, data: Record<string, unknown>) => {
    try {
        await engine.mutate({ resource: 'dataStore/modeling', id: key, type: 'update', data });
    } catch (error) {
        // Older DHIS2 versions only create missing entries with POST. A create mutation takes no id, so the key goes in the path.
        if (!isNotFound(error)) throw error;
        await engine.mutate({ resource: `dataStore/modeling/${key}`, type: 'create', data });
    }
};
