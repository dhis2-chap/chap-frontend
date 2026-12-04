import { useMutation, useQueryClient } from '@tanstack/react-query';
import i18n from '@dhis2/d2-i18n';
import { useAlert } from '@dhis2/app-runtime';
import {
    ApiError,
    ModelConfigurationCreate,
    ConfiguredModelDB,
    ModelsService,
} from '@dhis2-chap/ui';

type UseCreateModelOptions = {
    onSuccess?: (model: ConfiguredModelDB) => void;
    onError?: (error: ApiError) => void;
};

export const useCreateModel = ({ onSuccess, onError }: UseCreateModelOptions = {}) => {
    const queryClient = useQueryClient();

    const { show: showSuccessAlert } = useAlert(
        i18n.t('Configuration saved'),
        { success: true },
    );

    const { show: showErrorAlert } = useAlert(
        i18n.t('Failed to create model'),
        { critical: true },
    );

    const mutation = useMutation<ConfiguredModelDB, ApiError, ModelConfigurationCreate>({
        mutationFn: payload => ModelsService.addConfiguredModelV1CrudConfiguredModelsPost(payload),
        onSuccess: async (model) => {
            await queryClient.invalidateQueries({ queryKey: ['models'] });
            showSuccessAlert();
            onSuccess?.(model);
        },
        onError: (error) => {
            showErrorAlert();
            onError?.(error);
        },
    });

    return {
        createModel: mutation.mutateAsync,
        isCreating: mutation.isPending,
        error: mutation.error,
        reset: mutation.reset,
    };
};
