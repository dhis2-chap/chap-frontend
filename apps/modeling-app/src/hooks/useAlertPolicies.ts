import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertPoliciesService, type AlertPolicyCodesUpdate, type AlertPolicyCreate, type AlertPolicyRead, type ApiError, type DataBaseResponse } from '@dhis2-chap/ui';
import { PREDICTION_SETUPS_QUERY_KEY } from './usePredictionSetups';

export const ALERT_POLICIES_QUERY_KEY = ['alert-policies'];

export const useAlertPolicies = (enabled = true) => useQuery<AlertPolicyRead[], ApiError>({
    queryKey: ALERT_POLICIES_QUERY_KEY,
    enabled,
    queryFn: () => AlertPoliciesService.listAlertPoliciesV1CrudAlertPoliciesGet(),
    retry: false,
});

/** Chap Core without signal policies answers 404; signals are optional, so there is then nothing to offer. */
export const isAlertPoliciesUnavailable = (error: ApiError | null | undefined) => error?.status === 404;

export const useCreateAlertPolicy = () => {
    const queryClient = useQueryClient();
    return useMutation<DataBaseResponse, ApiError, AlertPolicyCreate>({
        mutationFn: (policy: AlertPolicyCreate) => AlertPoliciesService.createAlertPolicyV1CrudAlertPoliciesPost(policy),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ALERT_POLICIES_QUERY_KEY }),
    });
};

export const useDeleteAlertPolicy = () => {
    const queryClient = useQueryClient();
    return useMutation<unknown, ApiError, number>({
        mutationFn: (id: number) => AlertPoliciesService.deleteAlertPolicyV1CrudAlertPoliciesAlertPolicyIdDelete(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ALERT_POLICIES_QUERY_KEY }),
    });
};

export const useUpdateAlertPolicyCodes = () => {
    const queryClient = useQueryClient();
    return useMutation<AlertPolicyRead, ApiError, { policyId: number; codes: AlertPolicyCodesUpdate }>({
        mutationFn: ({ policyId, codes }) => AlertPoliciesService.updateAlertPolicyCodesV1CrudAlertPoliciesAlertPolicyIdPatch(policyId, codes),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ALERT_POLICIES_QUERY_KEY });
            // Prediction setups embed their policy, so imports must see the new codes.
            queryClient.invalidateQueries({ queryKey: [PREDICTION_SETUPS_QUERY_KEY] });
        },
    });
};
