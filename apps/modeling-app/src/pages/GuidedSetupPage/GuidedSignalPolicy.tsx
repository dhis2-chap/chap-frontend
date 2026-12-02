import { useState } from 'react';
import type { AlertPolicyRead } from '@dhis2-chap/ui';
import { SignalPolicySelect } from '../../components/PredictionSetup/MarkReadyForForecastingModal';
import { getAlertLevelDisplay } from '../../components/BackendAlerts/alertLevelDisplay';
import { AlertLevelTag } from '../../components/BackendAlerts/AlertLevelTag';
import { CreateAlertPolicyModal } from '../../components/BackendAlerts/CreateAlertPolicyModal';
import { describeAlertLevel } from '../../components/BackendAlerts/describeAlertLevel';
import { useAlertPolicies } from '../../hooks/useAlertPolicies';
import { useAlertPolicyDisplay } from '../../hooks/useAlertPolicyDisplay';
import styles from './GuidedSetupPage.module.css';

/** What the chosen policy raises, so the choice is not just a name. */
const PolicyLevels = ({ policy }: { policy: AlertPolicyRead }) => {
    const display = useAlertPolicyDisplay(policy.id);
    return (
        <div className={styles.row}>
            {(policy.levels ?? []).map(level => (
                <AlertLevelTag key={level.name} display={getAlertLevelDisplay(level.name, policy, display.data)}>
                    {describeAlertLevel(level)}
                </AlertLevelTag>
            ))}
        </div>
    );
};

export const GuidedSignalPolicy = ({ value, onChange }: { value: string; onChange: (value: string) => void }) => {
    const [creating, setCreating] = useState(false);
    const { data: policies } = useAlertPolicies();
    const selected = policies?.find(policy => String(policy.id) === value);

    return (
        <>
            <SignalPolicySelect value={value} onChange={onChange} onCreateSignalPolicy={() => setCreating(true)} />
            {selected && <PolicyLevels policy={selected} />}
            {creating && (
                <CreateAlertPolicyModal onClose={() => setCreating(false)} onCreated={id => onChange(String(id))} />
            )}
        </>
    );
};
