/*
 * How a signal policy level is scored in a backtest, as in Chap Core's outbreak metrics
 * (chap_core/assessment/outbreak_metrics). A period is an outbreak when the reported cases are above
 * the threshold. It raises a signal when the share of forecast samples above the threshold, the
 * probability, is at least the level's minimum probability.
 */

export type DemoPeriod = {
    /** Whether the reported cases went above the threshold. */
    outbreak: boolean;
    /** Share of the forecast above the threshold, from 0 to 1. */
    probability: number;
};

export type Confusion = {
    /** Outbreaks that raised a signal. */
    tp: number;
    /** Signals without an outbreak. */
    fp: number;
    /** Outbreaks that were missed. */
    fn: number;
    /** Periods without an outbreak that raised no signal. */
    tn: number;
};

export type Outcome = keyof Confusion;

/** Made-up months: four outbreaks among twelve, with the probability a forecast gave each month. */
export const DEMO_PERIODS: DemoPeriod[] = [
    { outbreak: false, probability: 0.05 },
    { outbreak: false, probability: 0.1 },
    { outbreak: false, probability: 0.3 },
    { outbreak: true, probability: 0.55 },
    { outbreak: true, probability: 0.85 },
    { outbreak: false, probability: 0.65 },
    { outbreak: true, probability: 0.4 },
    { outbreak: false, probability: 0.2 },
    { outbreak: false, probability: 0.15 },
    { outbreak: false, probability: 0.45 },
    { outbreak: true, probability: 0.9 },
    { outbreak: false, probability: 0.08 },
];

/** A period raises a signal when its probability reaches the minimum, as Chap Core compares (>=). */
export const raisesSignal = (period: DemoPeriod, minimumProbability: number) =>
    period.probability >= minimumProbability;

export const outcomeOf = (period: DemoPeriod, minimumProbability: number): Outcome => {
    const signal = raisesSignal(period, minimumProbability);
    if (period.outbreak) return signal ? 'tp' : 'fn';
    return signal ? 'fp' : 'tn';
};

export const countConfusion = (periods: DemoPeriod[], minimumProbability: number): Confusion =>
    periods.reduce<Confusion>((counts, period) => {
        counts[outcomeOf(period, minimumProbability)] += 1;
        return counts;
    }, { tp: 0, fp: 0, fn: 0, tn: 0 });

/** numerator / denominator, or undefined when nothing is counted, as Chap Core reports "Not defined". */
const ratio = (numerator: number, denominator: number) =>
    denominator === 0 ? undefined : numerator / denominator;

/** Share of outbreaks that raised a signal. */
export const sensitivity = (c: Confusion) => ratio(c.tp, c.tp + c.fn);

/** Share of signals that were outbreaks. */
export const ppv = (c: Confusion) => ratio(c.tp, c.tp + c.fp);

/** Of all periods without an outbreak, the share that raised no signal: TN / (TN + FP). */
export const specificity = (c: Confusion) => ratio(c.tn, c.tn + c.fp);
