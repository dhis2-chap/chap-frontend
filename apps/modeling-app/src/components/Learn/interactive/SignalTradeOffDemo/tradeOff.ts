/*
 * A made-up backtest for choosing a minimum probability. Every month has the forecast's probability of
 * crossing the threshold and whether the reported cases really crossed it. Scoring a minimum probability
 * against these months uses countConfusion and outcomeOf from ../ConfusionMatrixDemo/confusionMatrix.
 */

import type { DemoPeriod } from '../ConfusionMatrixDemo/confusionMatrix';

// Three made-up years. Six months had an outbreak; the model gave them high and middling probabilities.
const OUTBREAK_MONTHS: Record<number, number> = { 5: 0.92, 6: 0.6, 17: 0.8, 18: 0.3, 29: 0.45, 30: 0.15 };
const QUIET_PROBABILITIES = [
    0.02, 0.01, 0.04, 0.12, 0.55, 0.27, 0.08, 0.03, 0.01, 0.02,
    0.05, 0.03, 0.06, 0.35, 0.18, 0.62, 0.09, 0.02, 0.01, 0.03,
    0.04, 0.02, 0.05, 0.14, 0.78, 0.31, 0.11, 0.04, 0.02, 0.01,
];

export const makePastMonths = (): DemoPeriod[] => {
    let quiet = 0;
    return Array.from({ length: 36 }, (_, index) => (index in OUTBREAK_MONTHS
        ? { probability: OUTBREAK_MONTHS[index], outbreak: true }
        : { probability: QUIET_PROBABILITIES[quiet++], outbreak: false }));
};
