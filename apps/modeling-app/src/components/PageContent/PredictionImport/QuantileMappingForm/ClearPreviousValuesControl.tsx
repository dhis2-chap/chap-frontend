import i18n from '@dhis2/d2-i18n';
import { CheckboxField } from '@dhis2/ui';
import { ConditionalTooltip } from '@/components/ConditionalTooltip';
import styles from './QuantileMappingForm.module.css';

type Props = {
    checked: boolean;
    canClearPreviousValues: boolean;
    isDeleteAuthorityLoading: boolean;
    onChange: () => void;
};

export const ClearPreviousValuesControl = ({
    checked,
    canClearPreviousValues,
    isDeleteAuthorityLoading,
    onChange,
}: Props) => (
    <div className={styles.clearPreviousValues}>
        <ConditionalTooltip
            enabled={!isDeleteAuthorityLoading && !canClearPreviousValues}
            content={i18n.t('Requires data value delete authority.')}
        >
            <span className={styles.clearPreviousValuesTooltipTarget}>
                <CheckboxField
                    label={i18n.t('Clear previous values')}
                    helpText={i18n.t('Importing already replaces the values for the forecast periods. Clearing also deletes values left by earlier runs, from a year before to a year after the forecast.')}
                    name="clearPreviousValues"
                    checked={checked}
                    onChange={onChange}
                    disabled={!canClearPreviousValues}
                />
            </span>
        </ConditionalTooltip>
    </div>
);
