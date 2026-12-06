import { Ping } from '@dhis2-chap/ui';
import styles from './UpdateBadge.module.css';

type Props = {
    label: string;
};

export const UpdateBadge = ({ label }: Props) => (
    <span className={styles.badge}>
        <Ping variant="info" active />
        {label}
    </span>
);
