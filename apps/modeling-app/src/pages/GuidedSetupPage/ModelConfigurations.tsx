import i18n from '@dhis2/d2-i18n';
import { Button } from '@dhis2/ui';
import type { ModelSpecRead, ModelTemplateRead } from '@dhis2-chap/ui';
import { ModelConfigurationSelect, type ConfigurationChoice, TUNE } from '@/components/NewEvaluationForm/ModelConfigurationSelect';
import { getTunedOptions } from '@/utils/modelTuning';
import { toDataTestKey } from '../../utils/dataTestKey';
import { TuningFields } from '../../components/NewEvaluationForm/TuningFields';
import styles from './GuidedSetupPage.module.css';

export type ModelChoice = {
    templateName: string;
    displayName: string;
    /** The configured models the modeling package comes with, and any made for it. */
    configurations: ModelSpecRead[];
    /** What to evaluate. */
    selected: ConfigurationChoice;
    /** Configured models already evaluated with the setup in view. */
    evaluatedIds: number[];
    /** For tuning and for making a configuration of its own; unknown for models without a template. */
    template?: ModelTemplateRead;
    /** How many configurations tuning tries; not a number while the field is empty, which stands for the default. */
    trials: number;
    /** Whether tuning also evaluates the default configuration, which the setup has no result for yet. */
    comparesWithDefault: boolean;
};

type Props = {
    choices: ModelChoice[];
    disabled?: boolean;
    onChange: (templateName: string, selected: ConfigurationChoice) => void;
    onTrialsChange: (templateName: string, trials: number) => void;
    columns: string[];
    onRemove: (templateName: string) => void;
};

/** Each chosen modeling package with the configuration that makes it the configured model to evaluate. */
export const ModelConfigurations = ({ choices, disabled, onChange, onTrialsChange, columns, onRemove }: Props) => {
    if (!choices.length) return null;

    return (
        <ul className={styles.list}>
            {choices.map((choice) => {
                const dataTestKey = toDataTestKey(choice.templateName);
                const isTuning = choice.selected === TUNE;
                return (
                    <li key={choice.templateName} className={styles.listItem}>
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
                                    onChange={model => onChange(choice.templateName, model === TUNE ? TUNE : model.id)}
                                    dataTest={`guided-configuration-${dataTestKey}`}
                                />
                                <Button small secondary disabled={disabled} onClick={() => onRemove(choice.templateName)} dataTest={`guided-remove-${dataTestKey}`}>
                                    {i18n.t('Remove')}
                                </Button>
                            </div>
                        </div>
                        {isTuning && (
                            <TuningFields
                                trials={choice.trials}
                                options={getTunedOptions(choice.template)}
                                onChange={value => onTrialsChange(choice.templateName, value)}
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
