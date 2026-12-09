import { useState } from 'react';
import i18n from '@dhis2/d2-i18n';
import { useAlert } from '@dhis2/app-runtime';
import { Button, ButtonStrip, InputField, Modal, ModalActions, ModalContent, ModalTitle, NoticeBox, TextAreaField } from '@dhis2/ui';
import type { AlertPolicyRead } from '@dhis2-chap/ui';
import { useUpdateAlertPolicyCodes } from '@/hooks/useAlertPolicies';
import { useSaveAlertPolicyDisplay } from '@/hooks/useAlertPolicyDisplay';
import { FieldLabel } from '@/components/FieldLabel';
import { LearnLink } from '@/components/Learn';
import { getAlertLevelDisplay, type AlertPolicyDisplay } from './alertLevelDisplay';
import { AlertColorSelect } from './AlertColorSelect';
import { describeAlertThreshold } from './describeAlertLevel';
import styles from './BackendAlerts.module.css';

const isValid = (codes: string[]) => codes.every(code => code.length > 0) && new Set(codes).size === codes.length;

export const EditAlertPolicyModal = ({ policy, display, onClose }: {
    policy: AlertPolicyRead;
    display: AlertPolicyDisplay;
    onClose: () => void;
}) => {
    const levels = policy.levels ?? [];
    const [noAlertCode, setNoAlertCode] = useState(policy.noAlertOutputCode ?? '0');
    const [codes, setCodes] = useState(() => Object.fromEntries(levels.map(level => [level.name, level.outputCode])));
    const [responseActions, setResponseActions] = useState(() => Object.fromEntries(levels.map(level => [level.name, level.responseAction ?? ''])));
    const [colors, setColors] = useState<AlertPolicyDisplay>(() => Object.fromEntries(levels.map(level => [
        level.name, { color: getAlertLevelDisplay(level.name, policy, display).color },
    ])));
    const saveCodes = useUpdateAlertPolicyCodes();
    const saveDisplay = useSaveAlertPolicyDisplay();
    const { show: showSaved } = useAlert(i18n.t('Signal policy saved'), { success: true });
    const isSaving = saveCodes.isLoading || saveDisplay.isLoading;
    // The backend rejects codes with surrounding whitespace.
    const noAlertOutputCode = noAlertCode.trim();
    const levelOutputCodes = Object.fromEntries(Object.entries(codes).map(([name, code]) => [name, code.trim()]));
    const levelResponseActions = Object.fromEntries(Object.entries(responseActions).map(([name, action]) => [name, action.trim() || null]));
    const valid = isValid([noAlertOutputCode, ...Object.values(levelOutputCodes)]);
    const save = async () => {
        await Promise.all([
            saveCodes.mutateAsync({ policyId: policy.id, codes: { noAlertOutputCode, levelOutputCodes, levelResponseActions } }),
            saveDisplay.mutateAsync({ policyId: policy.id, display: colors }),
        ]);
        showSaved();
        onClose();
    };

    return (
        <Modal large onClose={onClose} dataTest="edit-alert-policy-modal">
            <ModalTitle>{i18n.t('Edit signal policy')}</ModalTitle>
            <ModalContent>
                <fieldset className={styles.form} disabled={isSaving}>
                    <InputField name="policy-name" label={i18n.t('Policy name')} value={policy.name} disabled />
                    <div>
                        <FieldLabel label={i18n.t('No signal import code')} htmlFor="no-alert-output-code">
                            <LearnLink
                                article="importing-predictions"
                                section="importing-predictions/signal-outputs"
                                variant="icon"
                            />
                        </FieldLabel>
                        <InputField
                            name="no-alert-output-code"
                            helpText={i18n.t('Must match the value type or option set of the outbreak indicator.')}
                            value={noAlertCode}
                            onChange={({ value }) => setNoAlertCode(value ?? '')}
                        />
                    </div>
                    {levels.map((level, index) => (
                        <div key={level.name} className={styles.policyLevel}>
                            <div className={styles.policyLevelHeader}>{i18n.t('Level {{number}}', { number: index + 1 })}</div>
                            <div className={styles.policyLevelRow}>
                                <InputField dense name={`level-name-${index}`} label={i18n.t('Level name')} value={level.name} disabled />
                                <AlertColorSelect
                                    value={colors[level.name].color}
                                    disabled={isSaving}
                                    onChange={color => setColors(previous => ({ ...previous, [level.name]: { color } }))}
                                />
                                <InputField
                                    dense
                                    name={`alert-output-code-${index}`}
                                    label={i18n.t('Import code')}
                                    value={codes[level.name]}
                                    onChange={({ value }) => setCodes(previous => ({ ...previous, [level.name]: value ?? '' }))}
                                />
                            </div>
                            <TextAreaField
                                name={`response-action-${index}`}
                                label={i18n.t('Response action (optional)')}
                                value={responseActions[level.name]}
                                rows={2}
                                onChange={({ value }) => setResponseActions(previous => ({ ...previous, [level.name]: value ?? '' }))}
                            />
                            <div className={styles.policyLevelThreshold}>
                                <p className={styles.help}>{describeAlertThreshold(level)}</p>
                            </div>
                        </div>
                    ))}
                    {!valid && <NoticeBox warning>{i18n.t('Codes must be unique and non-empty.')}</NoticeBox>}
                    {(!!saveCodes.error || !!saveDisplay.error) && (
                        <NoticeBox error>{i18n.t('Unable to save. Please try again.')}</NoticeBox>
                    )}
                </fieldset>
            </ModalContent>
            <ModalActions>
                <ButtonStrip end>
                    <Button onClick={onClose} disabled={isSaving}>{i18n.t('Cancel')}</Button>
                    <Button primary loading={isSaving} disabled={isSaving || !valid} onClick={() => void save().catch(() => undefined)}>
                        {i18n.t('Save')}
                    </Button>
                </ButtonStrip>
            </ModalActions>
        </Modal>
    );
};
