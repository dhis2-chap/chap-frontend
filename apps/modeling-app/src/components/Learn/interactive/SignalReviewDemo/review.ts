/*
 * The review states of signals, as on the Review signals page. An organisation unit's signals are reviewed
 * together: Approve and Decline apply to its pending signals, Reset to pending to all of them. The reviewer
 * is recorded with a decision and cleared on reset.
 */

export type ReviewStatus = 'pending' | 'approved' | 'declined';

export type DemoSignal = {
    id: number;
    orgUnit: string;
    period: number;
    /** Index of the level in the policy, 0 being the least severe. */
    level: number;
    status: ReviewStatus;
    reviewedBy?: string;
};

export const applyReview = (signals: DemoSignal[], orgUnit: string, decision: ReviewStatus, reviewer: string): DemoSignal[] =>
    signals.map((signal) => {
        if (signal.orgUnit !== orgUnit) return signal;
        if (decision === 'pending') return { ...signal, status: 'pending', reviewedBy: undefined };
        if (signal.status !== 'pending') return signal;
        return { ...signal, status: decision, reviewedBy: reviewer };
    });

export const countReview = (signals: DemoSignal[]) => ({
    pending: signals.filter(signal => signal.status === 'pending').length,
    approved: signals.filter(signal => signal.status === 'approved').length,
    declined: signals.filter(signal => signal.status === 'declined').length,
    total: signals.length,
});

/** The organisation units in order of first appearance, each with its signals sorted by period. */
export const groupByOrgUnit = (signals: DemoSignal[]) => {
    const groups = new Map<string, DemoSignal[]>();
    for (const signal of signals) {
        groups.set(signal.orgUnit, [...groups.get(signal.orgUnit) ?? [], signal]);
    }
    return [...groups].map(([orgUnit, items]) => ({
        orgUnit,
        signals: [...items].sort((a, b) => a.period - b.period),
        isPending: items.some(item => item.status === 'pending'),
    }));
};

export const makeSignals = (orgUnits: [string, string, string]): DemoSignal[] => [
    { id: 1, orgUnit: orgUnits[0], period: 1, level: 1, status: 'pending' },
    { id: 2, orgUnit: orgUnits[0], period: 2, level: 0, status: 'pending' },
    { id: 3, orgUnit: orgUnits[1], period: 2, level: 0, status: 'pending' },
    { id: 4, orgUnit: orgUnits[2], period: 1, level: 1, status: 'pending' },
];
