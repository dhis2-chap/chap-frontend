import i18n from '@dhis2/d2-i18n';
import { Button } from '@dhis2/ui';
import type { ModelSpecRead, ModelTemplateRead } from '@dhis2-chap/ui';
import { getTunedOptions } from '@/utils/modelTuning';
import { toDataTestKey } from '@/utils/dataTestKey';
import { ModelConfigurationSelect, type ConfigurationChoice, TUNE } from '../ModelConfigurationSelect';
import { TuningFields } from '../TuningFields';
import styles from './ModelConfigurations.module.css';

export type ModelChoice = {
    templateName: string;
    displayName: string;
    /** The configured models the modeling package comes with, and any made for it. */
    configurations: ModelSpecRead[];
    /** What to evaluate; nothing yet for a row just added. */
    selected?: ConfigurationChoice;
    /** Configured models already evaluated with the setup in view. */
    evaluatedIds?: number[];
    /** For tuning and for making a configuration of its own; unknown for models without a template. */
    template?: ModelTemplateRead;
    /** How many configurations tuning tries; not a number while the field is empty, which stands for the default. */
    trials: number;
    /** Whether tuning also evaluates the default configuration, which the setup has no result for yet. */
    comparesWithDefault: boolean;
};

type Props = {
    choices: ModelChoice[];
    columns: string[];
    disabled?: boolean;
    onChange: (index: number, selected: Pick<ModelSpecRead, 'id' | 'name'> | typeof TUNE) => void;
    onTrialsChange: (index: number, trials: number) => void;
    onRemove: (index: number) => void;
    /** Adds another configuration of the modeling package; without it a modeling package has one. */
    onAdd?: (index: number) => void;
};

/** Each chosen modeling package with the configuration that makes it the configured model to evaluate. */
export const ModelConfigurations = ({ choices, columns, disabled, onChange, onTrialsChange, onRemove, onAdd }: Props) => {
    if (!choices.length) return null;

    return (
        <ul className={styles.list}>
            {choices.map((choice, index) => {
                const dataTestKey = toDataTestKey(choice.templateName);
                const isLastOfPackage = !choices.slice(index + 1).some(other => other.templateName === choice.templateName);
                return (
                    <li key={index} className={styles.listItem}>
                        <div className={styles.modelRow}>
                            <span className={styles.itemLabel}>
                                <span className={styles.itemName}>{choice.displayName}</span>
                                <span className={styles.muted}>{i18n.t('Modeling package')}</span>
                            </span>
                            <div className={styles.row}>
                                <ModelConfigurationSelect
                                    configurations={choice.configurations}
                                    selected={choice.selected}
                                    template={choice.template}
                                    columns={columns}
                                    evaluatedIds={choice.evaluatedIds}
                                    disabled={disabled}
                                    onChange={selected => onChange(index, selected)}
                                    dataTest={`model-configuration-${dataTestKey}`}
                                />
                                {onAdd && isLastOfPackage && (
                                    <Button small secondary disabled={disabled} onClick={() => onAdd(index)} dataTest={`model-add-${dataTestKey}`}>
                                        {i18n.t('Add configuration')}
                                    </Button>
                                )}
                                <Button small secondary disabled={disabled} onClick={() => onRemove(index)} dataTest={`model-remove-${dataTestKey}`}>
                                    {i18n.t('Remove')}
                                </Button>
                            </div>
                        </div>
                        {choice.selected === TUNE && (
                            <TuningFields
                                trials={choice.trials}
                                options={getTunedOptions(choice.template)}
                                onChange={value => onTrialsChange(index, value)}
                                disabled={disabled}
                                comparesWithDefault={choice.comparesWithDefault}
                            />
                        )}
                    </li>
                );
            })}
        </ul>
    );
};
