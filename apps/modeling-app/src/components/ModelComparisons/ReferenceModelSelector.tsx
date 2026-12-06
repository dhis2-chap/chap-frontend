import i18n from '@dhis2/d2-i18n';
import { Label, SingleSelectField, SingleSelectOption } from '@dhis2/ui';
import type { ReferenceModelResult } from '@dhis2-chap/ui';
import { LearnLink } from '@/components/Learn';
import { referenceLabel } from './referenceModels';
import styles from './ModelComparisons.module.css';

type Props = {
    references: ReferenceModelResult[];
    reference?: ReferenceModelResult;
    onSelect: (id: string) => void;
    label?: string;
    hideNone?: boolean;
    /** Puts a link to the article about baseline models by the label. */
    showLearnLink?: boolean;
};

export const ReferenceModelSelector = ({ references, reference, onSelect, label = i18n.t('Compare with'), hideNone, showLearnLink = false }: Props) => {
    const unscored = reference !== undefined && reference.status !== 'done';
    const field = (
        <SingleSelectField
            dense
            className={showLearnLink ? undefined : styles.controls}
            // A field label only takes text, so the label with the link is drawn above the field instead.
            label={showLearnLink ? undefined : label}
            selected={reference ? String(reference.configuredModel.id) : hideNone ? undefined : 'none'}
            onChange={({ selected }) => onSelect(selected)}
            warning={unscored}
            validationText={unscored ? reference.message || i18n.t('No scores for this model yet.') : undefined}
        >
            {!hideNone && <SingleSelectOption value="none" label={i18n.t('No comparison')} />}
            {references.map(item => (
                <SingleSelectOption key={item.configuredModel.id} value={String(item.configuredModel.id)} label={referenceLabel(item)} />
            ))}
        </SingleSelectField>
    );
    if (!showLearnLink) return field;

    return (
        <div className={styles.controls}>
            <div className={styles.labelRow}>
                <Label>{label}</Label>
                <LearnLink className={styles.learnIcon} article="baseline-models" variant="icon" />
            </div>
            {field}
        </div>
    );
};
