import { useId, useRef, type KeyboardEvent } from 'react';
import cx from 'classnames';
import { moveIndex } from './flowLayout';
import styles from './ToggleGroup.module.css';

export type ToggleOption = { id: string; label: string };

/**
 * A row of buttons of which exactly one is chosen, such as Monthly and Weekly. Works as a radio group: Tab reaches the
 * chosen button, and the arrow keys choose the next or previous one.
 */
export const ToggleGroup = ({ label, options, value, onChange }: {
    label: string;
    options: ToggleOption[];
    value: string;
    onChange: (id: string) => void;
}) => {
    const labelId = useId();
    const buttons = useRef<(HTMLButtonElement | null)[]>([]);
    const chosenIndex = Math.max(0, options.findIndex(option => option.id === value));

    const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
        const next = moveIndex(index, event.key, options.length);
        if (next === undefined) return;
        event.preventDefault();
        onChange(options[next].id);
        buttons.current[next]?.focus();
    };

    return (
        <div className={styles.group}>
            <span id={labelId} className={styles.label}>{label}</span>
            <div className={styles.options} role="radiogroup" aria-labelledby={labelId}>
                {options.map((option, index) => (
                    <button
                        key={option.id}
                        ref={(element) => {
                            buttons.current[index] = element;
                        }}
                        type="button"
                        role="radio"
                        aria-checked={index === chosenIndex}
                        tabIndex={index === chosenIndex ? 0 : -1}
                        className={cx(styles.option, { [styles.chosen]: index === chosenIndex })}
                        onClick={() => onChange(option.id)}
                        onKeyDown={event => onKeyDown(event, index)}
                    >
                        {option.label}
                    </button>
                ))}
            </div>
        </div>
    );
};
