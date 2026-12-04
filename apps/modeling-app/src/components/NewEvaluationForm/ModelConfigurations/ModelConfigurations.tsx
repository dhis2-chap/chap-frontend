import i18n from '@dhis2/d2-i18n';
import { Button, IconAdd16 } from '@dhis2/ui';
import type { ModelSpecRead, ModelTemplateRead } from '@dhis2-chap/ui';
import { getDefaultModel } from '@/utils/configuredModelName';
import { findModelTemplate, getTunedOptions } from '@/utils/modelTuning';
import { toDataTestKey } from '@/utils/dataTestKey';
import { ModelConfigurationSelect, type ConfigurationChoice, TUNE } from '../ModelConfigurationSelect';
import { TuningFields } from '../TuningFields';
import styles from './ModelConfigurations.module.css';

/** One model per modeling package for the package picker: its default configuration, named and described as the package. */
export const getPackageModels = (packages: Map<string, ModelSpecRead[]>, templates?: ModelTemplateRead[]) =>
    [...packages.values()].flatMap((items) => {
        const model = getDefaultModel(items);
        const template = findModelTemplate(templates, model);
        if (!model) return [];
        return [{ ...model, displayName: template?.displayName || model.displayName, description: template?.description ?? model.description }];
    });

export type ModelChoice = {
    templateName: string;
    displayName: string;
    /** Who made the modeling package, as the package picker shows it. */
    author: string;
    /** The configured models the modeling package comes with, and any made for it. */
    configurations: ModelSpecRead[];
    /** What to evaluate; nothing yet for a configuration just added. */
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
    /** One per configuration to evaluate; those of the same modeling package are shown together. */
    choices: ModelChoice[];
    columns: string[];
    disabled?: boolean;
    onChange: (index: number, selected: Pick<ModelSpecRead, 'id' | 'name'> | typeof TUNE) => void;
    onTrialsChange: (index: number, trials: number) => void;
    onRemove: (index: number) => void;
    /** Adds another configuration of the modeling package; without it a modeling package has one. */
    onAdd?: (index: number) => void;
};

/** Each chosen modeling package with the configurations that make it the configured models to evaluate. */
export const ModelConfigurations = ({ choices, columns, disabled, onChange, onTrialsChange, onRemove, onAdd }: Props) => {
    if (!choices.length) return null;
    const packages = new Map<string, number[]>();
    choices.forEach((choice, index) => packages.set(choice.templateName, [...(packages.get(choice.templateName) ?? []), index]));

    return (
        <ul className={styles.list}>
            {[...packages].map(([templateName, indexes]) => {
                const dataTestKey = toDataTestKey(templateName);
                return (
                    <li key={templateName} className={styles.listItem}>
                        <div className={styles.modelRow}>
                            <span className={styles.itemLabel}>
                                <span className={styles.itemName}>{choices[indexes[0]].displayName}</span>
                                <span className={styles.muted}>{choices[indexes[0]].author}</span>
                            </span>
                            <div className={styles.configurations}>
                                {indexes.map((index, position) => (
                                    <div key={index} className={styles.row}>
                                        <ModelConfigurationSelect
                                            configurations={choices[index].configurations}
                                            selected={choices[index].selected}
                                            template={choices[index].template}
                                            columns={columns}
                                            evaluatedIds={choices[index].evaluatedIds}
                                            disabled={disabled}
                                            hideLabel={position > 0}
                                            onChange={selected => onChange(index, selected)}
                                            dataTest={`model-configuration-${dataTestKey}`}
                                        />
                                        <Button small secondary disabled={disabled} onClick={() => onRemove(index)} dataTest={`model-remove-${dataTestKey}`}>
                                            {i18n.t('Remove')}
                                        </Button>
                                    </div>
                                ))}
                                {onAdd && (
                                    <Button small secondary icon={<IconAdd16 />} disabled={disabled} onClick={() => onAdd(indexes[indexes.length - 1])} dataTest={`model-add-${dataTestKey}`}>
                                        {i18n.t('Add configuration')}
                                    </Button>
                                )}
                            </div>
                        </div>
                        {indexes.filter(index => choices[index].selected === TUNE).map(index => (
                            <TuningFields
                                key={index}
                                trials={choices[index].trials}
                                options={getTunedOptions(choices[index].template)}
                                onChange={value => onTrialsChange(index, value)}
                                disabled={disabled}
                                comparesWithDefault={choices[index].comparesWithDefault}
                            />
                        ))}
                    </li>
                );
            })}
        </ul>
    );
};
