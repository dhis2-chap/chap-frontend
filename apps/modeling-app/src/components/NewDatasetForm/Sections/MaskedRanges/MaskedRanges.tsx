import i18n from '@dhis2/d2-i18n';
import { Button, IconAdd16, IconDelete16, InputField, NoticeBox } from '@dhis2/ui';
import { Controller, useFieldArray, useFormContext, useWatch } from 'react-hook-form';
import { toDhis2FixedPeriodType } from '@dhis2-chap/core';
import { PeriodRangeField } from '@dhis2-chap/ui';
import type { DatasetFormValues } from '../../hooks/useDatasetFormState';
import type { Dhis2PeriodSettings } from '@/hooks/useDhis2PeriodSettings';
import { LearnLink } from '@/components/Learn';
import styles from './MaskedRanges.module.css';

type Props = {
    periodSettings: Dhis2PeriodSettings;
    // Chap masks only `disease_cases`, so the ranges apply only when it is the target.
    isTargetSupported: boolean;
};

export const MaskedRanges = ({ periodSettings, isTargetSupported }: Props) => {
    const { control, setValue, formState: { errors } } = useFormContext<DatasetFormValues>();
    const { fields, append, remove } = useFieldArray({ control, name: 'maskedRanges' });
    const [ranges, periodType] = useWatch({ control, name: ['maskedRanges', 'periodType'] });
    const fixedPeriodType = toDhis2FixedPeriodType(periodType);

    return (
        <section className={styles.section}>
            <div>
                <h3 className={styles.title}>
                    {i18n.t('Masked ranges')}
                    {' '}
                    <LearnLink article="datasets" section="datasets/masked-ranges" variant="icon" />
                </h3>
                <p className={styles.description}>
                    {i18n.t('Leave out disease cases from periods that do not reflect normal transmission, such as an outbreak response or a reporting gap, so models do not learn from them.')}
                </p>
            </div>
            {!isTargetSupported && (
                <p className={styles.unsupported}>
                    {i18n.t('Currently only available when the target column is {{column}}.', { column: 'disease_cases' })}
                </p>
            )}
            {isTargetSupported && fields.length > 0 && (
                <NoticeBox warning>
                    {i18n.t('Disease cases in these ranges are left empty. DHIS2 data is not changed.')}
                </NoticeBox>
            )}
            {isTargetSupported && fields.map((range, index) => (
                <div key={range.id} className={styles.range}>
                    {fixedPeriodType && (
                        <PeriodRangeField
                            periodType={fixedPeriodType}
                            calendar={periodSettings.calendar}
                            locale={periodSettings.locale}
                            fromLabel={i18n.t('Start period')}
                            toLabel={i18n.t('End period')}
                            fromValue={ranges[index]?.start}
                            toValue={ranges[index]?.end}
                            fromError={errors.maskedRanges?.[index]?.start?.message}
                            toError={errors.maskedRanges?.[index]?.end?.message}
                            fromDataTest={`masked-range-start-${index}`}
                            toDataTest={`masked-range-end-${index}`}
                            onFromChange={period => setValue(`maskedRanges.${index}.start`, period.id, { shouldDirty: true, shouldValidate: true })}
                            onToChange={period => setValue(`maskedRanges.${index}.end`, period.id, { shouldDirty: true, shouldValidate: true })}
                        />
                    )}
                    <div className={styles.nameRow}>
                        <Controller
                            control={control}
                            name={`maskedRanges.${index}.name`}
                            render={({ field }) => (
                                <InputField
                                    className={styles.name}
                                    name={field.name}
                                    label={i18n.t('Name (optional)')}
                                    value={field.value}
                                    onChange={({ value }) => field.onChange(value)}
                                    dataTest={`masked-range-name-${index}`}
                                />
                            )}
                        />
                        <Button
                            small
                            secondary
                            icon={<IconDelete16 />}
                            onClick={() => remove(index)}
                            aria-label={i18n.t('Remove range')}
                            title={i18n.t('Remove range')}
                        />
                    </div>
                </div>
            ))}
            <div>
                <Button small icon={<IconAdd16 />} disabled={!isTargetSupported} onClick={() => append({ start: '', end: '', name: '' })}>
                    {i18n.t('Add masked range')}
                </Button>
            </div>
        </section>
    );
};
