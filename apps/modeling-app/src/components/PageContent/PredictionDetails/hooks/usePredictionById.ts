import { useQuery } from '@tanstack/react-query';
import { ApiError, PredictionInfo, PredictionsService } from '@dhis2-chap/ui';

export const usePredictionById = (predictionId: string | undefined) => {
    // The id comes from the URL, so only a positive integer may reach the request path.
    const id = Number(predictionId);
    const isValidId = Number.isSafeInteger(id) && id > 0;
    const { data, error, isLoading, isFetching, isError } = useQuery<PredictionInfo, ApiError>({
        queryKey: ['prediction', id],
        queryFn: () => PredictionsService.getPredictionV1CrudPredictionsPredictionIdGet(id),
        enabled: isValidId,
        staleTime: 5 * 60 * 1000,
        cacheTime: 5 * 60 * 1000,
        retry: 0,
    });

    return {
        prediction: data,
        error,
        isLoading: isValidId && (isLoading || isFetching),
        isError,
    };
};
