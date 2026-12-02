import { useId } from 'react';
import i18n from '@dhis2/d2-i18n';
import { InputField, Tag } from '@dhis2/ui';
import { BacktestsService, type MakeHpoBacktestRequest } from '@dhis2-chap/ui';
import styles from './TuningFields.module.css';

export const DEFAULT_TRIALS = 20;
const MAX_TRIALS = 100;

const toTrials = (value?: string) => value ? Math.min(Math.max(Math.round(Number(value)), 1), MAX_TRIALS) : NaN;

export const startTuning = ({ name, modelName, nTrials, ...request }: MakeHpoBacktestRequest & { modelName: string }) =>
    BacktestsService.createHpoBacktestV1AnalyticsCreateHpoBacktestPost({
        ...request,
        name: `${name}/${i18n.t('{{model}} (tuned)', { model: modelName, interpolation: { escapeValue: false } })}`,
        nTrials: nTrials || DEFAULT_TRIALS,
    });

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
            <div className={styles.tuningText}>
                <span><Tag neutral>{i18n.t('Experimental')}</Tag></span>
                <p className={styles.muted}>
                    {i18n.t('Chap tries {{trials}} configurations with different values of {{options}}. It scores each on the periods the evaluation trains on and evaluates the best one as a new configured model. Each one is a full training run, so more take longer.', { trials: trials || DEFAULT_TRIALS, options: options.join(', ') })}
                    {comparesWithDefault && ` ${i18n.t('The default configuration is evaluated as well, so you can see what tuning adds.')}`}
                </p>
            </div>
        </div>
    );
};
