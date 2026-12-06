import { useId } from 'react';
import i18n from '@dhis2/d2-i18n';
import { InputField } from '@dhis2/ui';
import { DEFAULT_TRIALS } from '@/utils/modelTuning';
import { LearnLink } from '@/components/Learn';
import styles from './TuningFields.module.css';

const MAX_TRIALS = 100;

const toTrials = (value?: string) => value ? Math.min(Math.max(Math.round(Number(value)), 1), MAX_TRIALS) : NaN;

type Props = {
    trials: number;
    options: string[];
    onChange: (trials: number) => void;
    disabled?: boolean;
    comparesWithDefault?: boolean;
};

export const TuningFields = ({ trials, options, onChange, disabled, comparesWithDefault }: Props) => {
    const inputName = useId();
    return (
        <div className={styles.tuning}>
            <div className={styles.trials}>
                <InputField
                    dense
                    name={inputName}
                    type="number"
                    min="1"
                    max={String(MAX_TRIALS)}
                    label={i18n.t('Configurations to try')}
                    value={Number.isFinite(trials) ? String(trials) : ''}
                    disabled={disabled}
                    onChange={({ value }) => onChange(toTrials(value))}
                />
            </div>
            <p className={styles.tuningText}>
                {i18n.t('Chap tries {{trials}} configurations with different values of {{options}}. It scores each on the periods the evaluation trains on and evaluates the best one as a new configured model.', { trials: trials || DEFAULT_TRIALS, options: options.join(', ') })}
                {comparesWithDefault && ` ${i18n.t('The default configuration is evaluated as well, so you can see what tuning adds.')}`}
                {' '}
                <LearnLink article="configurations-and-tuning" />
            </p>
        </div>
    );
};
