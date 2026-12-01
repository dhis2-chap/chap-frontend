import { useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useDataEngine } from '@dhis2/app-runtime';
import { ApiError, DatasetsService, JobsService } from '@dhis2-chap/ui';
import { DATASET_DATA_KEY, prepareDataset } from '../utils/prepareDataset';
import { getImportSummaryFromApiError } from '../../ModelExecutionForm/utils/importSummaryUtils';
import type { ImportSummaryCorrected } from '../../ModelExecutionForm/types';
import { type DatasetFormValues } from './useDatasetFormState';
import { type Dhis2PeriodSettings } from '@/hooks/useDhis2PeriodSettings';
import { Features, useIsFeatureAvailable } from '@/hooks/useIsFeatureAvailable';

const FINISHED_JOB_STATUSES = ['SUCCESS', 'FAILURE', 'REVOKED'];

export type DatasetImportSummary = ImportSummaryCorrected & { orgUnitNames: Map<string, string> };

/**
 * Builds the dataset from DHIS2 analytics, hands it to Chap and follows the resulting import job.
 * Chap's summary of the locations it left out is kept, including when it rejects all of them.
 */
export const useCreateDataset = (periodSettings: Dhis2PeriodSettings, onProgress?: (message: string) => void) => {
    const dataEngine = useDataEngine();
    const { isAvailable: supportsColumnar } = useIsFeatureAvailable(Features.DATASET_OBSERVATION_COLUMNS);
    const queryClient = useQueryClient();
    const [jobId, setJobId] = useState<string>();
    const [summary, setSummary] = useState<DatasetImportSummary>();

    const createDataset = useMutation<string, Error | ApiError, DatasetFormValues>({
        onMutate: () => {
            setSummary(undefined);
            onProgress?.(i18n.t('Preparing data'));
        },
        mutationFn: async (formData) => {
            const { request, orgUnitNames } = await prepareDataset(formData, dataEngine, periodSettings, supportsColumnar, queryClient, onProgress);
            onProgress?.(i18n.t('Sending data to Chap'));
            try {
                const response = await DatasetsService.makeDatasetV1AnalyticsMakeDatasetPost(request);
                setSummary({ ...(response as unknown as ImportSummaryCorrected), orgUnitNames });
                if (!response.id) {
                    throw new Error(i18n.t('Dataset import was rejected'));
                }
                return response.id;
            } catch (error) {
                const rejectedSummary = error instanceof ApiError ? getImportSummaryFromApiError(error) : null;
                if (rejectedSummary) {
                    setSummary({ ...rejectedSummary, orgUnitNames });
                }
                throw error;
            }
        },
        onSuccess: (id) => {
            setJobId(id);
            queryClient.invalidateQueries({ queryKey: ['jobs'] });
        },
        // Also after a failure, so a retry fetches what has been corrected in DHIS2 since.
        onSettled: () => queryClient.removeQueries({ queryKey: [DATASET_DATA_KEY] }),
    });

    const job = useQuery({
        queryKey: ['datasetJob', jobId],
        queryFn: async () => {
            const response = await JobsService.getJobV1JobsJobIdGet(jobId as string);
            // Older Chap versions return only the status string.
            return typeof response === 'string' ? response : response.status;
        },
        enabled: !!jobId,
        refetchInterval: status => (FINISHED_JOB_STATUSES.includes(status ?? '') ? false : 2000),
        onSuccess: (status) => {
            if (status === 'SUCCESS') {
                queryClient.invalidateQueries({ queryKey: ['datasets'] });
            }
        },
    });

    const datasetId = useQuery({
        queryKey: ['datasetJobResult', jobId],
        queryFn: () => JobsService.getDatabaseResultV1JobsJobIdDatabaseResultGet(jobId as string),
        enabled: !!jobId && job.data === 'SUCCESS',
        // Without the id there is no way to start an evaluation from the success notice
        retry: 3,
        select: result => result.id,
    });

    return {
        createDataset: createDataset.mutate,
        isSubmitting: createDataset.isLoading,
        error: createDataset.error,
        summary,
        jobId,
        jobStatus: job.data ?? 'PENDING',
        isImporting: !!jobId && !FINISHED_JOB_STATUSES.includes(job.data ?? ''),
        hasFailed: job.data === 'FAILURE' || job.data === 'REVOKED',
        hasSucceeded: job.data === 'SUCCESS',
        datasetId: datasetId.data,
        retry: () => {
            setJobId(undefined);
            setSummary(undefined);
            createDataset.reset();
        },
    };
};
