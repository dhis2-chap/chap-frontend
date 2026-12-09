import { useId } from 'react';
import styles from './Slider.module.css';

/**
 * A labelled range input that shows its value. `valueText` is the value as words or with its unit, such as "40%",
 * shown next to the slider and read out by screen readers.
 */
export const Slider = ({ label, value, min, max, step = 1, onChange, valueText }: {
    label: string;
    value: number;
    min: number;
    max: number;
    step?: number;
    onChange: (value: number) => void;
    valueText?: string;
}) => {
    const id = useId();
    return (
        <div className={styles.slider}>
            <label htmlFor={id}>{label}</label>
            <input
                id={id}
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                aria-valuetext={valueText}
                onChange={event => onChange(Number(event.target.value))}
            />
            <output htmlFor={id}>{valueText ?? value}</output>
        </div>
    );
};
