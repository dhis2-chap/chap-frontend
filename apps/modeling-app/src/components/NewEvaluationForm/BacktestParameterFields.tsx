import i18n from '@dhis2/d2-i18n';
import { Button, InputField, NoticeBox, SingleSelectField, SingleSelectOption } from '@dhis2/ui';
import { useEffect } from 'react';
import { Controller, useFormContext, useWatch } from 'react-hook-form';
import type { BacktestParameters } from './hooks/backtestParameters';
import { toBacktestDefaults } from './hooks/backtestDefaults';
import { useBacktestParameters } from '@/hooks/useBacktestParameters';
import { useWeatherProviders } from '@/hooks/useWeatherProviders';
import { ChapErrorNotice } from '../ChapErrorNotice';
import { LearnLink } from '@/components/Learn';
import { SelectionBiasSplitNotice } from './SelectionBiasSplitNotice';
import styles from './BacktestParameterFields.module.css';

type Props = {
    periodType: string | null | undefined;
    disabled?: boolean;
    /** Values to start from instead of Chap Core's defaults, such as those of an evaluation being changed. */
    initialValues?: BacktestParameters;
    /** For a page whose own heading already names the parameters. */
    hideLegend?: boolean;
};

export const BacktestParameterFields = ({ periodType, disabled, initialValues, hideLegend = false }: Props) => {
    const { control, resetField } = useFormContext<{ backtestParameters: BacktestParameters }>();
    const [nPeriods, nSplits, providerId] = useWatch({ control, name: ['backtestParameters.nPeriods', 'backtestParameters.nSplits', 'backtestParameters.futureWeatherProvider'] });
    const parameters = useBacktestParameters(periodType);
    const providers = useWeatherProviders();
    const provider = providers.data?.find(item => item.id === providerId);
    const counts = parameters.data?.filter(item => item.type === 'integer') ?? [];
    const providerParameter = parameters.data?.find(item => item.name === 'futureWeatherProvider');

    // Chap Core owns the defaults per period type, so fill them in whenever they arrive.
    useEffect(() => {
        if (parameters.data) {
            resetField('backtestParameters', { defaultValue: initialValues ?? toBacktestDefaults(parameters.data) });
        }
    }, [parameters.data, resetField, initialValues]);

    if (!parameters.isAvailable) {
        return null;
    }

    return (
        <fieldset className={styles.container}>
            {!hideLegend && (
                <legend className={styles.legend}>
                    {i18n.t('Backtest parameters')}
                    {' '}
                    <LearnLink className={styles.learnIcon} article="backtest-parameters" variant="icon" />
                </legend>
            )}
            <div className={styles.counts}>
                {counts.map(({ name, label, description, minimum }) => (
                    <Controller
                        key={name}
                        name={`backtestParameters.${name as 'nPeriods' | 'nSplits' | 'stride' | 'nRetrain'}`}
                        control={control}
                        render={({ field, fieldState }) => (
                            <InputField
                                name={field.name}
                                label={label}
                                helpText={description}
                                type="number"
                                min={minimum != null ? String(minimum) : undefined}
                                step="1"
                                max={name === 'nRetrain' && Number.isFinite(nSplits) ? String(nSplits) : undefined}
                                value={Number.isFinite(field.value) ? String(field.value) : ''}
                                onChange={({ value }) => field.onChange(value === '' ? NaN : Number(value))}
                                onBlur={field.onBlur}
                                disabled={disabled}
                                error={!!fieldState.error}
                                validationText={fieldState.error?.message}
                                dataTest={`backtest-${name}`}
                            />
                        )}
                    />
                ))}
            </div>
            <SelectionBiasSplitNotice nPeriods={nPeriods} nSplits={nSplits} />
            <Controller
                name="backtestParameters.futureWeatherProvider"
                control={control}
                render={({ field, fieldState }) => (
                    <SingleSelectField
                        label={providerParameter?.label}
                        selected={provider ? field.value : ''}
                        onChange={({ selected }) => field.onChange(selected)}
                        onBlur={field.onBlur}
                        disabled={disabled || providers.isLoading || !!providers.error}
                        loading={providers.isLoading}
                        helpText={provider?.description ?? providerParameter?.description}
                        error={!!fieldState.error}
                        validationText={fieldState.error?.message}
                        dataTest="backtest-futureWeatherProvider"
                    >
                        {(providers.data ?? []).map(item => (
                            <SingleSelectOption key={item.id} value={item.id} label={item.displayName} />
                        ))}
                    </SingleSelectField>
                )}
            />
            {parameters.error && (
                <div>
                    <ChapErrorNotice error={parameters.error} title={i18n.t('Could not load backtest parameters')} />
                    <Button small onClick={() => parameters.refetch()}>{i18n.t('Retry')}</Button>
                </div>
            )}
            {providers.error && (
                <div>
                    <ChapErrorNotice error={providers.error} title={i18n.t('Could not load weather providers')} />
                    <Button small onClick={() => providers.refetch()}>{i18n.t('Retry')}</Button>
                </div>
            )}
            {providers.data && !providers.data.length && (
                <NoticeBox warning>{i18n.t('No future-weather providers are available.')}</NoticeBox>
            )}
            {provider?.leaksFutureData && (
                <NoticeBox warning>
                    {i18n.t('This provider uses observed future weather. Its evaluation scores are not comparable to production performance, and it cannot be used for future predictions.')}
                    {' '}
                    <LearnLink article="overfitting-and-data-leakage" />
                </NoticeBox>
            )}
        </fieldset>
    );
};
