import i18n from '@dhis2/d2-i18n';
import { NoticeBox } from '@dhis2/ui';
import { useEffect, useState } from 'react';
import { Features, useIsFeatureAvailable } from '../../hooks/useIsFeatureAvailable';
import type { BacktestParameters } from './hooks/backtestParameters';

// Chap Core publishes the cutoffs for one, two and three forecast periods.
const publishedMinimum = [4, 9, 20];
type Counts = Pick<BacktestParameters, 'nPeriods' | 'nSplits'>;

export const SelectionBiasSplitNotice = ({ nPeriods, nSplits, periodCount }: Counts & { periodCount?: number }) => {
    const { isAvailable } = useIsFeatureAvailable(Features.SELECTION_BIAS);
    const [suggestion, setSuggestion] = useState<Counts & { required?: number; failed?: boolean }>();
    const valid = isAvailable && [nPeriods, nSplits].every(count => Number.isSafeInteger(count) && count > 0);
    const minimum = publishedMinimum[nPeriods - 1];
    // Even without dataset metadata, weekly/monthly period IDs have a four-digit year.
    const availablePeriods = periodCount ?? (10_000 * 53);
    const checkDraws = valid && minimum === undefined && Math.max(nPeriods, nSplits) <= availablePeriods;
    useEffect(() => {
        if (!checkDraws) return;
        const worker = new Worker(new URL('./selectionBiasSplits.worker.ts', import.meta.url), { type: 'module' });
        worker.onmessage = ({ data }: MessageEvent<number | undefined>) => {
            setSuggestion({ nPeriods, nSplits, required: data });
            worker.terminate();
        };
        worker.onerror = () => {
            setSuggestion({ nPeriods, nSplits, failed: true });
            worker.terminate();
        };
        worker.postMessage({ nPeriods, nSplits });
        return () => worker.terminate();
    }, [checkDraws, nPeriods, nSplits]);

    if (!valid) return null;
    if (minimum === undefined) {
        if (!checkDraws) return <p>{i18n.t('Choose backtest settings that fit the data to check the selection bias split requirement.')}</p>;
        if (suggestion?.nPeriods !== nPeriods || suggestion.nSplits !== nSplits) {
            return <p role="status">{i18n.t('Checking how many usable splits this forecast horizon needs…')}</p>;
        }
        if (suggestion.failed) return <p>{i18n.t('The split count could not be checked. You can still run the evaluation.')}</p>;
    }
    const required = minimum ?? suggestion?.required;
    if (required === undefined || nSplits >= required) return null;

    return (
        <NoticeBox warning dataTest="selection-bias-split-warning">
            {i18n.t('You selected too few splits ({{selected}}) to estimate selection bias for this forecast horizon. Try {{required}} usable splits or run the evaluation without the estimate.', {
                required, selected: nSplits,
            })}
        </NoticeBox>
    );
};
