import i18n from '@dhis2/d2-i18n';
import { NoticeBox } from '@dhis2/ui';
import { getPeriodNameFromId } from '@dhis2-chap/ui';
import type { MaskedRange } from '@dhis2-chap/ui';

type Props = {
    maskedRanges?: MaskedRange[] | null;
};

/** The periods whose disease cases a dataset stores as empty. */
export const DatasetMaskedRanges = ({ maskedRanges }: Props) => {
    if (!maskedRanges?.length) return null;
    return (
        <NoticeBox title={i18n.t('Masked ranges')} dataTest="dataset-masked-ranges">
            <ul>
                {maskedRanges.map((range, index) => (
                    <li key={index}>
                        {range.name && <strong>{`${range.name} — `}</strong>}
                        {i18n.t('{{start}} to {{end}}', {
                            start: getPeriodNameFromId(range.start, 'short'),
                            end: getPeriodNameFromId(range.end, 'short'),
                        })}
                    </li>
                ))}
            </ul>
        </NoticeBox>
    );
};
