import i18n from '@dhis2/d2-i18n';
import { NoticeBox } from '@dhis2/ui';
import { LearnLink } from '@/components/Learn';
import { Features, useIsFeatureAvailable } from '../../hooks/useIsFeatureAvailable';
import type { BacktestParameters } from './hooks/backtestParameters';
import { getMinimumSelectionBiasSplits } from './selectionBiasSplits';

export const SelectionBiasSplitNotice = ({ nPeriods, nSplits }: Pick<BacktestParameters, 'nPeriods' | 'nSplits'>) => {
    const { isAvailable } = useIsFeatureAvailable(Features.SELECTION_BIAS);
    const required = getMinimumSelectionBiasSplits(nPeriods);
    if (!isAvailable || !(nSplits < required)) return null;

    return (
        <NoticeBox warning dataTest="selection-bias-split-warning">
            {i18n.t('With {{count}} forecast periods, selection bias can only be estimated with at least {{required}} splits. You selected {{selected}}. Fewer forecast periods need fewer splits.', {
                count: nPeriods,
                required,
                selected: nSplits,
                defaultValue: 'With {{count}} forecast period, selection bias can only be estimated with at least {{required}} splits. You selected {{selected}}.',
                defaultValue_plural: 'With {{count}} forecast periods, selection bias can only be estimated with at least {{required}} splits. You selected {{selected}}. Fewer forecast periods need fewer splits.',
            })}
            {' '}
            <LearnLink article="backtest-parameters" section="backtest-parameters/selection-bias-splits" />
        </NoticeBox>
    );
};
