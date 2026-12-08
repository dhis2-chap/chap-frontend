import { useId, useState, type ReactNode } from 'react';
import i18n from '@dhis2/d2-i18n';
import cx from 'classnames';
import styles from './Steps.module.css';

export type Step = {
    title: string;
    body: ReactNode;
};

/** A step-by-step guide. The reader marks each step as done, which folds it away. Nothing is stored. */
export const Steps = ({ steps }: { steps: Step[] }) => {
    const [done, setDone] = useState<ReadonlySet<number>>(new Set());
    const idPrefix = useId();

    const toggle = (index: number) => setDone((previous) => {
        const next = new Set(previous);
        if (next.has(index)) next.delete(index);
        else next.add(index);
        return next;
    });

    return (
        <div className={styles.steps}>
            <p className={styles.progress} aria-live="polite">
                {i18n.t('{{done}} of {{total}} steps done', { done: done.size, total: steps.length })}
            </p>
            <ol className={styles.list}>
                {steps.map((step, index) => {
                    const isDone = done.has(index);
                    const titleId = `${idPrefix}-title-${index}`;
                    return (
                        <li key={index} className={cx(styles.step, { [styles.done]: isDone })}>
                            <div className={styles.header}>
                                <span className={styles.number} aria-hidden>{isDone ? '✓' : index + 1}</span>
                                <span id={titleId} className={styles.title}>{step.title}</span>
                                <button
                                    type="button"
                                    className={styles.toggle}
                                    aria-describedby={titleId}
                                    onClick={() => toggle(index)}
                                >
                                    {isDone ? i18n.t('Show again') : i18n.t('Mark as done')}
                                </button>
                            </div>
                            {!isDone && <div className={styles.body}>{step.body}</div>}
                        </li>
                    );
                })}
            </ol>
        </div>
    );
};
