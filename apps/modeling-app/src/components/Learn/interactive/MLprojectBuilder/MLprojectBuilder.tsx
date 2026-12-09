import { useState, type ReactNode } from 'react';
import i18n from '@dhis2/d2-i18n';
import { ByLanguage, Code, ToggleGroup } from '../../blocks';
import {
    DEFAULT_MLPROJECT,
    MATURITY_STATUSES,
    getMLproject,
    type MaturityStatus,
    type MLprojectInput,
    type MLprojectPeriodType,
} from './mlproject';
import styles from './MLprojectBuilder.module.css';

// The labels the app shows under "View info" (ViewModelInfoModal assessmentLabels and labelByPeriodType).
const getStatusLabels = (): Record<MaturityStatus, string> => ({
    gray: i18n.t('Deprecated'),
    red: i18n.t('Experimental'),
    orange: i18n.t('Limited'),
    yellow: i18n.t('Testing'),
    green: i18n.t('Production'),
});

const getPeriodOptions = (): { id: MLprojectPeriodType; label: string }[] => [
    { id: 'month', label: i18n.t('Monthly') },
    { id: 'week', label: i18n.t('Weekly') },
    { id: 'any', label: i18n.t('Any') },
];

const TextField = ({ label, value, onChange, code }: { label: string; value: string; onChange: (value: string) => void; code?: boolean }) => (
    <label className={styles.field}>
        <span>{label}</span>
        <input className={code ? styles.code : undefined} value={value} onChange={event => onChange(event.target.value)} spellCheck={!code} />
    </label>
);

const NumberField = ({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) => (
    <label className={styles.number}>
        <span>{label}</span>
        <input type="number" step={1} value={Number.isFinite(value) ? value : ''} onChange={event => onChange(event.target.valueAsNumber)} />
    </label>
);

const CheckField = ({ label, checked, onChange, children }: { label: string; checked: boolean; onChange: (checked: boolean) => void; children?: ReactNode }) => (
    <div className={styles.option}>
        <label className={styles.check}>
            <input type="checkbox" checked={checked} onChange={event => onChange(event.target.checked)} />
            {label}
        </label>
        {checked && children}
    </div>
);

/**
 * Writes the MLproject file of a model from a few answers: its name and version, the description the app shows, the
 * covariates and period type it needs, and optionally one setting users can change and Chap can tune. The R or
 * Python version follows the reader's language choice.
 */
export const MLprojectBuilder = ({ initial }: { initial?: Partial<MLprojectInput> }) => {
    const [input, setInput] = useState<MLprojectInput>({ ...DEFAULT_MLPROJECT, ...initial });
    const update = (change: Partial<MLprojectInput>) => setInput(previous => ({ ...previous, ...change }));
    const statusLabels = getStatusLabels();

    return (
        <div className={styles.builder}>
            <fieldset className={styles.fields}>
                <legend className={styles.legend}>{i18n.t('Your model')}</legend>
                <div className={styles.row}>
                    <TextField code label={i18n.t('Short name, without spaces')} value={input.name} onChange={name => update({ name })} />
                    <TextField code label={i18n.t('Version')} value={input.version} onChange={version => update({ version })} />
                </div>
                <div className={styles.row}>
                    <TextField label={i18n.t('Name shown in the app')} value={input.displayName} onChange={displayName => update({ displayName })} />
                    <TextField label={i18n.t('Author')} value={input.author} onChange={author => update({ author })} />
                </div>
                <TextField label={i18n.t('Description')} value={input.description} onChange={description => update({ description })} />
                <TextField
                    code
                    label={i18n.t('Covariates it needs, separated by commas')}
                    value={input.requiredCovariates}
                    onChange={requiredCovariates => update({ requiredCovariates })}
                />
                <ToggleGroup
                    label={i18n.t('Period type')}
                    options={getPeriodOptions()}
                    value={input.periodType}
                    onChange={periodType => update({ periodType: periodType as MLprojectPeriodType })}
                />
                <ToggleGroup
                    label={i18n.t('Status')}
                    options={MATURITY_STATUSES.map(status => ({ id: status, label: statusLabels[status] }))}
                    value={input.status}
                    onChange={status => update({ status: status as MaturityStatus })}
                />
                <CheckField
                    label={i18n.t('The packages are recorded')}
                    checked={input.recordPackages}
                    onChange={recordPackages => update({ recordPackages })}
                />
                <CheckField
                    label={i18n.t('Users can change a setting')}
                    checked={input.withOption}
                    onChange={withOption => update({ withOption })}
                >
                    <div className={styles.nested}>
                        <div className={styles.row}>
                            <TextField code label={i18n.t('Setting name')} value={input.optionName} onChange={optionName => update({ optionName })} />
                            <NumberField label={i18n.t('Default, a whole number')} value={input.optionDefault} onChange={optionDefault => update({ optionDefault })} />
                        </div>
                        <TextField
                            label={i18n.t('What the setting does')}
                            value={input.optionDescription}
                            onChange={optionDescription => update({ optionDescription })}
                        />
                        <CheckField
                            label={i18n.t('Chap may tune it')}
                            checked={input.tuneOption}
                            onChange={tuneOption => update({ tuneOption })}
                        >
                            <div className={styles.row}>
                                <NumberField label={i18n.t('From')} value={input.tuneLow} onChange={tuneLow => update({ tuneLow })} />
                                <NumberField label={i18n.t('To')} value={input.tuneHigh} onChange={tuneHigh => update({ tuneHigh })} />
                            </div>
                        </CheckField>
                    </div>
                </CheckField>
            </fieldset>
            <ByLanguage
                r={<Code file="MLproject">{getMLproject(input, 'r')}</Code>}
                python={<Code file="MLproject">{getMLproject(input, 'python')}</Code>}
            />
        </div>
    );
};
