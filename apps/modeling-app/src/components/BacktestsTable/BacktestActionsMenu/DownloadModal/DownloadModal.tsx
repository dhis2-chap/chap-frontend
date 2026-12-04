import {
    Modal,
    ModalTitle,
    ModalContent,
    ModalActions,
    ButtonStrip,
    Button,
    IconDownload16,
} from '@dhis2/ui';
import i18n from '@dhis2/d2-i18n';
import { useAlert } from '@dhis2/app-runtime';
import { DatasetsService, MetricsService } from '@dhis2-chap/ui';
import { useMutation } from '@tanstack/react-query';
import { saveAs } from 'file-saver';
import styles from './DownloadModal.module.css';

interface DownloadModalProps {
    backtestId: number;
    backtestName?: string | null;
    datasetId: number;
    isDatasetDownloadAvailable: boolean;
    isMetricsDownloadAvailable: boolean;
    onClose: () => void;
}

export const DownloadModal = ({
    backtestId,
    backtestName,
    datasetId,
    isDatasetDownloadAvailable,
    isMetricsDownloadAvailable,
    onClose,
}: DownloadModalProps) => {
    const safeName = (backtestName ?? `backtest-${backtestId}`)
        .replace(/[^a-z0-9-_]+/gi, '-')
        .replace(/^-+|-+$/g, '') || `backtest-${backtestId}`;
    const { show: showDownloadError } = useAlert(i18n.t('Could not download CSV. Try again.'), { critical: true });
    const download = useMutation({
        mutationFn: async (file: 'dataset' | 'metrics') => {
            const csv = file === 'dataset'
                ? await DatasetsService.getDatasetCsvV1CrudDatasetsDatasetIdCsvGet(datasetId)
                : await MetricsService.getMetricsCsvV1CrudMetricCsvGet(backtestId);
            const filename = file === 'dataset' ? `dataset-${datasetId}.csv` : `${safeName}-metrics.csv`;
            saveAs(new Blob([csv], { type: 'text/csv;charset=utf-8' }), filename);
        },
        onError: () => showDownloadError(),
    });

    return (
        <Modal
            onClose={onClose}
            small
            dataTest="download-modal"
        >
            <ModalTitle>
                {i18n.t('Download')}
            </ModalTitle>
            <ModalContent>
                <p className={styles.description}>
                    {i18n.t(
                        'Export dataset and metrics associated with this evaluation.',
                    )}
                </p>
                <div className={styles.buttons}>
                    {isDatasetDownloadAvailable && (
                        <Button
                            secondary
                            icon={<IconDownload16 />}
                            dataTest="download-dataset-button"
                            disabled={download.isLoading}
                            onClick={() => download.mutate('dataset')}
                        >
                            {i18n.t('Dataset (CSV)')}
                        </Button>
                    )}
                    {isMetricsDownloadAvailable && (
                        <Button
                            secondary
                            icon={<IconDownload16 />}
                            dataTest="download-metrics-button"
                            disabled={download.isLoading}
                            onClick={() => download.mutate('metrics')}
                        >
                            {i18n.t('Metrics (CSV)')}
                        </Button>
                    )}
                </div>
            </ModalContent>
            <ModalActions>
                <ButtonStrip>
                    <Button
                        onClick={onClose}
                        dataTest="close-download-modal-button"
                    >
                        {i18n.t('Close')}
                    </Button>
                </ButtonStrip>
            </ModalActions>
        </Modal>
    );
};
