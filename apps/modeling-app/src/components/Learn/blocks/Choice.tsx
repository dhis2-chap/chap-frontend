import { useSyncExternalStore, type ReactNode } from 'react';
import i18n from '@dhis2/d2-i18n';
import { ToggleGroup } from './ToggleGroup';
import styles from './Choice.module.css';

export type ChoiceOption = {
    id: string;
    label: string;
    body: ReactNode;
};

// Choices with the same group share one selection, so picking Python once shows Python in every guide.
const selections = new Map<string, string>();
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

const select = (group: string, id: string) => {
    selections.set(group, id);
    listeners.forEach(listener => listener());
};

/**
 * Variants of the same content, such as the R and the Python version of a command. The reader picks one.
 * Give choices the same `group` to keep them in step across sections and articles. Nothing is stored.
 */
export const Choice = ({ label, group, options }: { label: string; group?: string; options: ChoiceOption[] }) => {
    const key = group ?? options.map(option => option.id).join('|');
    const getSelection = () => selections.get(key);
    const stored = useSyncExternalStore(subscribe, getSelection, getSelection);
    const chosen = options.find(option => option.id === stored) ?? options[0];

    return (
        <div className={styles.choice}>
            <ToggleGroup
                label={label}
                options={options}
                value={chosen.id}
                onChange={id => select(key, id)}
            />
            <div className={styles.body}>{chosen.body}</div>
        </div>
    );
};

/** The R and the Python version of a command or file. All of them share one choice, so the reader picks once. */
export const ByLanguage = ({ r, python }: { r: ReactNode; python: ReactNode }) => (
    <Choice
        label={i18n.t('Your model is written in')}
        group="model-language"
        options={[
            { id: 'r', label: 'R', body: r },
            { id: 'python', label: 'Python', body: python },
        ]}
    />
);
