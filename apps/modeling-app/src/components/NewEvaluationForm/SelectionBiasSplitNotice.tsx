import i18n from '@dhis2/d2-i18n';
import { NoticeBox } from '@dhis2/ui';
import { LearnLink } from '@/components/Learn';
import { Features, useIsFeatureAvailable } from '../../hooks/useIsFeatureAvailable';
import type { BacktestParameters } from './hooks/backtestParameters';

// The fewest splits Chap Core's selection bias estimate accepts for 1 to 52 forecast periods,
// from estimate_selection_bias (2,000 draws, seed 0) at chap-core 433f0ce. It depends only on these
// two counts, not on the data. A few counts just above some minimums still fail; the results then say why.
const minimumSplits = [
    4, 9, 20, 31, 40, 53, 63, 77, 87, 97, 108, 118, 129, 140, 159, 172, 182, 193, 204, 215, 227, 238, 249, 260, 271, 283,
    294, 304, 317, 327, 338, 351, 361, 372, 385, 396, 407, 418, 448, 460, 471, 462, 495, 507, 518, 530, 542, 553, 564, 576, 587, 600,
];

export const SelectionBiasSplitNotice = ({ nPeriods, nSplits }: Pick<BacktestParameters, 'nPeriods' | 'nSplits'>) => {
    const { isAvailable } = useIsFeatureAvailable(Features.SELECTION_BIAS);
    // Beyond the table the minimum approaches 11.8 splits per period (checked up to 1,000), so 12 never falls short.
    const required = minimumSplits[nPeriods - 1] ?? 12 * nPeriods;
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
            <LearnLink article="selection-bias" />
        </NoticeBox>
    );
};
