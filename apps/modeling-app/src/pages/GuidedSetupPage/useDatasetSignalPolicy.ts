import { useDataEngine } from '@dhis2/app-runtime';
import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { useAlertPolicies } from '../../hooks/useAlertPolicies';
import { readModelingEntry, writeModelingEntry } from '../../utils/modelingDataStore';

const key = (datasetId: number) => `guided-dataset-${datasetId}`;
const metadata = z.object({ alertPolicyId: z.number() });

export const useDatasetSignalPolicy = (datasetId?: number) => {
    const engine = useDataEngine();
    const stored = useQuery<number | null, Error>({
        queryKey: ['guided-dataset', datasetId],
        enabled: datasetId != null,
        queryFn: async () => {
            const entry = await readModelingEntry(engine, key(datasetId!));
            return entry == null ? null : metadata.parse(entry).alertPolicyId;
        },
    });
    const policies = useAlertPolicies(stored.data != null);
    const policy = policies.data?.find(item => item.id === stored.data);
    return {
        policy,
        isMissing: stored.data != null && policies.isSuccess && !policy,
        isLoading: stored.isInitialLoading || (stored.data != null && policies.isInitialLoading),
        error: stored.error ?? (stored.data != null ? policies.error : null),
    };
};

export const useSaveDatasetSignalPolicy = () => {
    const engine = useDataEngine();
    return (datasetId: number, alertPolicyId: number) => writeModelingEntry(engine, key(datasetId), { alertPolicyId });
};
