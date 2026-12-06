import { useState, type ReactNode } from 'react';
import i18n from '@dhis2/d2-i18n';
import cx from 'classnames';
import styles from './Check.module.css';

export type CheckOption = {
    label: ReactNode;
    correct?: boolean;
    /** Why this answer is right or wrong. Shown once it is chosen. */
    explanation: ReactNode;
};

/** A one-question check the reader answers in place. Nothing is stored. */
export const Check = ({ question, options }: { question: ReactNode; options: CheckOption[] }) => {
    const [chosen, setChosen] = useState<number | undefined>(undefined);
    const answer = chosen === undefined ? undefined : options[chosen];

    return (
        <div className={styles.check}>
            <p className={styles.title}>{i18n.t('Check yourself')}</p>
            <p className={styles.question}>{question}</p>
            <div className={styles.options} role="group">
                {options.map((option, index) => (
                    <button
                        key={index}
                        type="button"
                        aria-pressed={chosen === index}
                        className={cx(styles.option, {
                            [styles.chosen]: chosen === index,
                            [styles.right]: chosen === index && option.correct,
                            [styles.wrong]: chosen === index && !option.correct,
                        })}
                        onClick={() => setChosen(index)}
                    >
                        {option.label}
                    </button>
                ))}
            </div>
            {answer && (
                <p className={cx(styles.feedback, answer.correct ? styles.feedbackRight : styles.feedbackWrong)} aria-live="polite">
                    <strong>{answer.correct ? i18n.t('Right.') : i18n.t('Not quite.')}</strong>
                    {' '}
                    {answer.explanation}
                </p>
            )}
        </div>
    );
};
