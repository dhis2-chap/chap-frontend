import type { ReactNode } from 'react';
import { Label } from '@dhis2/ui';
import styles from './FieldLabel.module.css';

type Props = {
    label: string;
    /** The name of the input the label belongs to. @dhis2/ui inputs use their name as id. */
    htmlFor?: string;
    required?: boolean;
    /** Shown after the label, usually a LearnLink with variant="icon". */
    children: ReactNode;
};

/**
 * A field label with something after it, such as a Learn icon link. @dhis2/ui field labels take only text, so give
 * the field itself no label, or the label shows twice.
 */
export const FieldLabel = ({ label, htmlFor, required, children }: Props) => (
    <div className={styles.fieldLabel}>
        <Label htmlFor={htmlFor} required={required}>{label}</Label>
        {children}
    </div>
);
