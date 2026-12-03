import { useDataEngine } from '@dhis2/app-runtime';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { alertPolicyDisplaySchema, type AlertPolicyDisplay } from '@/components/BackendAlerts/alertLevelDisplay';
import { readModelingEntry, writeModelingEntry } from '@/utils/modelingDataStore';

// Each policy has its own key, so saving one policy never overwrites another's colours.
const getKey = (policyId: number) => `alert-policy-display-${policyId}`;
const QUERY_KEY = ['alert-policy-display'];

const fetchDisplay = async (engine: ReturnType<typeof useDataEngine>, policyId: number): Promise<AlertPolicyDisplay> =>
    alertPolicyDisplaySchema.parse(await readModelingEntry(engine, getKey(policyId)) ?? {});

export const useAlertPolicyDisplay = (policyId: number) => {
    const engine = useDataEngine();
    return useQuery({
        queryKey: [...QUERY_KEY, policyId],
        queryFn: () => fetchDisplay(engine, policyId),
    });
};

export const useAlertPolicyDisplays = (policyIds: number[]) => {
    const engine = useDataEngine();
    return useQuery({
        queryKey: [...QUERY_KEY, policyIds],
        queryFn: async () => Object.fromEntries(await Promise.all(
            policyIds.map(async policyId => [policyId, await fetchDisplay(engine, policyId)] as const),
        )),
    });
};

export const useSaveAlertPolicyDisplay = () => {
    const engine = useDataEngine();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ policyId, display }: { policyId: number; display: AlertPolicyDisplay }) => {
            const data = alertPolicyDisplaySchema.parse(display);
            await writeModelingEntry(engine, getKey(policyId), data);
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEY }),
    });
};
