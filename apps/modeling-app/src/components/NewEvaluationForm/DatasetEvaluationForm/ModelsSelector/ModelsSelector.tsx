import { type ReactNode, useRef, useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import { Button, Chip, IconSettings16, Label, Tooltip } from '@dhis2/ui';
import type { ModelSpecRead } from '@dhis2-chap/ui';
import { toDataTestKey } from '@/utils/dataTestKey';
import { LearnLink } from '@/components/Learn';
import { ModelSelectionModal } from '../../../ModelExecutionForm/Sections/ModelSelector/ModelSelectionModal';
import { ViewModelInfoModal } from '../../../PageContent/Models/ModelsTable/ModelActionsMenu/ViewModelInfoModal';
import styles from './ModelsSelector.module.css';

type Props = {
    models: ModelSpecRead[];
    selectedModels: ModelSpecRead[];
    disabled?: boolean;
    disabledReason?: string;
    /** Open the model picker right away instead of waiting for a click on Select models. */
    openOnMount?: boolean;
    /** Called when the picker is closed without confirming a selection. */
    onCancel?: () => void;
    onChange: (models: ModelSpecRead[]) => void;
    /** Marks models already evaluated on this data in the picker. */
    evaluatedIds?: number[];
    /** The chosen models as the page lists them, in place of the chips. */
    children?: ReactNode;
    /** The list offers modeling packages, with one configured model standing for each, so the picker says packages instead of models. */
    packages?: boolean;
};

export const ModelsSelector = ({ models, selectedModels, disabled, disabledReason, openOnMount, onCancel, onChange, evaluatedIds, children, packages }: Props) => {
    const [isModalOpen, setIsModalOpen] = useState(() => !!openOnMount && models.length > 0 && !disabledReason && !disabled);
    const confirmed = useRef(false);
    const [infoModel, setInfoModel] = useState<ModelSpecRead>();

    const selectButton = (
        <Button
            small
            icon={<IconSettings16 />}
            disabled={!models.length || !!disabledReason || disabled}
            onClick={() => setIsModalOpen(true)}
            dataTest="evaluation-model-select-button"
        >
            {packages ? i18n.t('Select modeling packages') : i18n.t('Select models')}
        </Button>
    );

    return (
        <div className={styles.container}>
            <div className={styles.labelRow}>
                <Label>{packages ? i18n.t('Modeling packages') : i18n.t('Models')}</Label>
                <LearnLink article="models" variant="icon" />
            </div>
            {children || (selectedModels.length ? (
                <div className={styles.chips}>
                    {selectedModels.map(model => (
                        <Chip
                            key={model.id}
                            disabled={disabled}
                            onClick={() => setInfoModel(model)}
                            onRemove={() => onChange(selectedModels.filter(({ id }) => id !== model.id))}
                            dataTest={`selected-model-${toDataTestKey(model.name)}`}
                        >
                            {model.displayName || model.name}
                        </Chip>
                    ))}
                </div>
            ) : (
                <p className={styles.mutedText}>{packages ? i18n.t('No modeling packages selected') : i18n.t('No models selected')}</p>
            ))}
            {disabledReason ? (
                <Tooltip content={disabledReason}>{selectButton}</Tooltip>
            ) : selectButton}

            {isModalOpen && (
                <ModelSelectionModal
                    multiple
                    packages={packages}
                    models={models}
                    evaluatedIds={evaluatedIds}
                    selectedModels={selectedModels}
                    onClose={() => {
                        setIsModalOpen(false);
                        if (!confirmed.current) onCancel?.();
                        confirmed.current = false;
                    }}
                    onConfirm={(selected) => {
                        confirmed.current = true;
                        onChange(selected);
                    }}
                />
            )}

            {infoModel && (
                <ViewModelInfoModal
                    id={infoModel.id}
                    sourceUrl={infoModel.sourceUrl}
                    onClose={() => setInfoModel(undefined)}
                />
            )}
        </div>
    );
};
