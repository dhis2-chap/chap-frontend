import { useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import { Modal, ModalContent, ModalTitle, NoticeBox, SingleSelectField, SingleSelectOption } from '@dhis2/ui';
import type { ModelSpecRead, ModelTemplateRead } from '@dhis2-chap/ui';
import { Features, useIsFeatureAvailable } from '@/hooks/useIsFeatureAvailable';
import { getConfigurationName } from '@/utils/configuredModelName';
import { getTunedOptions } from '@/utils/modelTuning';
import { NewModelFormContainer } from '../PageContent/NewConfiguredModel/NewModelForm/NewModelFormContainer';

export const TUNE = 'tune';
const CUSTOM = 'custom';
export type ConfigurationChoice = number | typeof TUNE;

type Props = {
    configurations: ModelSpecRead[];
    selected?: ConfigurationChoice;
    template?: ModelTemplateRead;
    columns: string[];
    evaluatedIds?: number[];
    disabled?: boolean;
    /** For a configuration under another one of the same modeling package. */
    hideLabel?: boolean;
    dataTest: string;
    onChange: (model: Pick<ModelSpecRead, 'id' | 'name'> | typeof TUNE) => void;
};

export const ModelConfigurationSelect = ({ configurations, selected, template, columns, evaluatedIds, disabled, hideLabel, dataTest, onChange }: Props) => {
    const { isAvailable: canTune } = useIsFeatureAvailable(Features.HYPERPARAMETER_TUNING);
    const tuningUnavailable = !canTune
        ? i18n.t('needs Chap Core 2.9.0 or newer')
        : !getTunedOptions(template).length ? i18n.t('not supported by this modeling package') : undefined;
    const [customising, setCustomising] = useState(false);
    const [unusable, setUnusable] = useState<{ name: string; missingColumns: string[] }>();

    return (
        <>
            <SingleSelectField
                dense
                inputWidth="280px"
                label={hideLabel ? undefined : i18n.t('Model configuration')}
                disabled={disabled}
                // A newly created configuration may still be loading.
                selected={selected === TUNE || configurations.some(model => model.id === selected) ? String(selected) : undefined}
                onChange={({ selected }) => {
                    setUnusable(undefined);
                    if (selected === CUSTOM) setCustomising(true);
                    else if (selected === TUNE) onChange(TUNE);
                    else {
                        const model = configurations.find(model => model.id === Number(selected));
                        if (model) onChange(model);
                    }
                }}
                dataTest={dataTest}
            >
                {configurations.map(model => (
                    <SingleSelectOption
                        key={model.id}
                        value={String(model.id)}
                        label={evaluatedIds?.includes(model.id)
                            ? i18n.t('{{configuration}} (evaluated)', { configuration: getConfigurationName(model), interpolation: { escapeValue: false } })
                            : getConfigurationName(model)}
                    />
                ))}
                <SingleSelectOption
                    value={TUNE}
                    disabled={!!tuningUnavailable}
                    label={tuningUnavailable
                        ? i18n.t('Tune automatically ({{reason}})', { reason: tuningUnavailable, interpolation: { escapeValue: false } })
                        : i18n.t('Tune automatically (experimental)')}
                />
                {template && (
                    <SingleSelectOption value={CUSTOM} label={i18n.t('Set your own configuration…')} />
                )}
            </SingleSelectField>
            {customising && template && (
                <Modal large onClose={() => setCustomising(false)}>
                    <ModalTitle>{i18n.t('Set your own configuration for {{modelingPackage}}', { modelingPackage: template.displayName || template.name, interpolation: { escapeValue: false } })}</ModalTitle>
                    <ModalContent>
                        {/* Keep the configuration submit event inside the modal. */}
                        <div onSubmit={event => event.stopPropagation()}>
                            <NewModelFormContainer
                                modelTemplates={[template]}
                                templateId={template.id}
                                onCreated={(model) => {
                                    setCustomising(false);
                                    const missingColumns = (model.additionalContinuousCovariates ?? []).filter(column => !columns.includes(column));
                                    if (missingColumns.length) setUnusable({ name: getConfigurationName(model), missingColumns });
                                    else if (model.id != null) onChange({ id: model.id, name: model.name });
                                }}
                            />
                        </div>
                    </ModalContent>
                </Modal>
            )}
            {unusable && (
                <NoticeBox warning title={i18n.t('The configuration {{name}} is saved, but cannot be used with this data', { name: unusable.name, interpolation: { escapeValue: false } })}>
                    {i18n.t('This data has no columns named {{columns}}. The configuration is kept for data that has them.', {
                        count: unusable.missingColumns.length,
                        columns: unusable.missingColumns.join(', '),
                        defaultValue: 'This data has no column named {{columns}}. The configuration is kept for data that has it.',
                        defaultValue_plural: 'This data has no columns named {{columns}}. The configuration is kept for data that has them.',
                        interpolation: { escapeValue: false },
                    })}
                </NoticeBox>
            )}
        </>
    );
};
