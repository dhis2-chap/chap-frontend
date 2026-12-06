import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import i18n from '@dhis2/d2-i18n';
import cx from 'classnames';
import { groupIntoPhases, moveIndex, numberSteps } from './flowLayout';
import styles from './ChapFlow.module.css';

export type ChapFlowStep = {
    id: string;
    title: string;
    /** Optional group name shown in front of consecutive steps, such as "Data" or "Predict". */
    phase?: string;
    /** Where the step happens, such as the name of an app page. */
    place?: string;
    /** Two or three sentences, and a link to read more. */
    body: ReactNode;
    /** Marks the outcome of the steps before it. It shows an arrow in place of a number and is not counted as a step. */
    isResult?: boolean;
};

type Props = {
    steps: ChapFlowStep[];
    /** Names the diagram for screen readers. */
    label: string;
    initialStepId?: string;
};

/**
 * A path of numbered steps, optionally ending in a result. Choosing a step shows what happens there
 * and where to find it. The steps wrap to fit narrow panels; arrow keys move between them.
 */
export const ChapFlow = ({ steps, label, initialStepId }: Props) => {
    const initialIndex = Math.max(0, steps.findIndex(step => step.id === initialStepId));
    const [selected, setSelected] = useState(initialIndex);
    const buttons = useRef<(HTMLButtonElement | null)[]>([]);
    const groups = groupIntoPhases(steps);
    const { numbers, total } = numberSteps(steps);
    const current = steps[selected];
    const currentNumber = numbers[selected];

    if (!current) return null;

    const select = (index: number, focus = false) => {
        setSelected(index);
        if (focus) buttons.current[index]?.focus();
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
        const next = moveIndex(index, event.key, steps.length);
        if (next === undefined) return;
        event.preventDefault();
        select(next, true);
    };

    return (
        <div className={styles.flow}>
            <div className={styles.phases} role="group" aria-label={label}>
                {groups.map(group => (
                    <div key={group.items[0].index} className={styles.phase}>
                        {group.phase && <p className={styles.phaseTitle}>{group.phase}</p>}
                        <ol className={styles.steps}>
                            {group.items.map(({ step, index }) => (
                                <li key={step.id} className={styles.stepItem}>
                                    <button
                                        ref={(element) => {
                                            buttons.current[index] = element;
                                        }}
                                        type="button"
                                        className={cx(styles.step, { [styles.selected]: index === selected })}
                                        aria-pressed={index === selected}
                                        onClick={() => select(index)}
                                        onKeyDown={event => handleKeyDown(event, index)}
                                    >
                                        <span className={styles.number} aria-hidden="true">{numbers[index] ?? '→'}</span>
                                        <span className={styles.stepTitle}>{step.title}</span>
                                    </button>
                                </li>
                            ))}
                        </ol>
                    </div>
                ))}
            </div>

            <div className={styles.detail}>
                <div aria-live="polite">
                    <p className={styles.counter}>
                        {currentNumber === undefined
                            ? i18n.t('Result')
                            : i18n.t('Step {{number}} of {{total}}', { number: currentNumber, total })}
                    </p>
                    <p className={styles.detailTitle}>{current.title}</p>
                </div>
                {current.place && (
                    <p className={styles.place}>
                        <span className={styles.placeLabel}>{i18n.t('Where')}</span>
                        {' '}
                        {current.place}
                    </p>
                )}
                <div className={styles.body}>{current.body}</div>
                <div className={styles.nav}>
                    <button
                        type="button"
                        className={styles.navButton}
                        disabled={selected === 0}
                        onClick={() => select(selected - 1)}
                    >
                        {i18n.t('Previous step')}
                    </button>
                    <button
                        type="button"
                        className={styles.navButton}
                        disabled={selected === steps.length - 1}
                        onClick={() => select(selected + 1)}
                    >
                        {i18n.t('Next step')}
                    </button>
                </div>
            </div>
        </div>
    );
};
