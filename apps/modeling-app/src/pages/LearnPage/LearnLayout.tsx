import type { ReactNode } from 'react';
import { LearnNav } from '@/components/Learn/LearnNav';
import styles from './LearnPage.module.css';

export const LearnLayout = ({ children }: { children: ReactNode }) => (
    <div className={styles.layout}>
        <aside className={styles.nav}>
            <LearnNav />
        </aside>
        <div className={styles.content}>{children}</div>
    </div>
);
