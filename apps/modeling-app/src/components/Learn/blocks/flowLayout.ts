/** A step that may belong to a named phase, such as "Data" or "Predict". */
export type PhasedStep = {
    phase?: string;
};

export type PhaseGroup<T extends PhasedStep> = {
    phase?: string;
    /** The steps of this phase with their position in the whole flow. */
    items: { step: T; index: number }[];
};

/**
 * Groups consecutive steps of the same phase, keeping the order of the flow.
 * A phase that comes back later in the flow starts a new group.
 */
export const groupIntoPhases = <T extends PhasedStep>(steps: T[]): PhaseGroup<T>[] => {
    const groups: PhaseGroup<T>[] = [];
    steps.forEach((step, index) => {
        const last = groups[groups.length - 1];
        if (last && last.phase === step.phase) {
            last.items.push({ step, index });
        } else {
            groups.push({ phase: step.phase, items: [{ step, index }] });
        }
    });
    return groups;
};

/**
 * The number shown on each step, and how many numbered steps there are.
 * A result step, the outcome of the steps before it, gets no number and is left out of the count.
 */
export const numberSteps = <T extends { isResult?: boolean }>(steps: T[]): { numbers: (number | undefined)[]; total: number } => {
    let total = 0;
    const numbers = steps.map(step => (step.isResult ? undefined : ++total));
    return { numbers, total };
};

/**
 * The step a key press moves to, for keyboard use of the step buttons.
 * Arrow keys move one step and stop at the ends; Home and End jump to the first and last step.
 * Returns undefined for keys that do not move.
 */
export const moveIndex = (current: number, key: string, count: number): number | undefined => {
    if (count <= 0) return undefined;
    switch (key) {
        case 'ArrowRight':
        case 'ArrowDown':
            return Math.min(current + 1, count - 1);
        case 'ArrowLeft':
        case 'ArrowUp':
            return Math.max(current - 1, 0);
        case 'Home':
            return 0;
        case 'End':
            return count - 1;
        default:
            return undefined;
    }
};
