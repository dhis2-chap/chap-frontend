/*
 * A made-up backtest of models that are all equally good. Each model's score on one split is its
 * true skill plus luck; its backtest score is the average over the splits. Whichever model comes
 * out best looks better than it is, and the gap is the selection bias. Pseudo-random numbers come
 * from a seed, so the same settings always draw the same scores.
 */

/** A pseudo-random generator (mulberry32) giving numbers in [0, 1). The same seed gives the same sequence. */
export const createRandom = (seed: number) => {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6D2B79F5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
};

/** A standard normal number from two uniform ones (Box-Muller). */
export const normal = (random: () => number) => {
    const u = 1 - random();
    const v = random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};

/** A seed for one round of a series, mixed so neighbouring rounds do not share their numbers. */
export const roundSeed = (seed: number, round: number) => (Math.imul(seed >>> 0, 2654435761) + Math.imul(round + 1, 40503)) >>> 0;

export type BacktestSettings = {
    /** How many models are compared. */
    models: number;
    /** How many splits each model is scored on. */
    splits: number;
    /** The real skill of every model compared with the baseline, for example 0.1 for 10% better. */
    trueSkill: number;
    /** How much one split's score moves by luck, in the same units. */
    splitSpread: number;
};

export type DrawnBacktest = {
    /** Each model's backtest score: its average over the splits. */
    scores: number[];
    /** The model with the best score. */
    winner: number;
};

export const drawBacktest = ({ models, splits, trueSkill, splitSpread }: BacktestSettings, seed: number): DrawnBacktest => {
    const random = createRandom(seed);
    const scores = Array.from({ length: Math.max(1, models) }, () => {
        let sum = 0;
        for (let split = 0; split < Math.max(1, splits); split++) {
            sum += trueSkill + splitSpread * normal(random);
        }
        return sum / Math.max(1, splits);
    });
    const winner = scores.reduce((best, score, index) => (score > scores[best] ? index : best), 0);
    return { scores, winner };
};

/** How much better the winner looks than its true skill, on average over many backtests: the selection bias. */
export const averageWinnerLuck = (settings: BacktestSettings, rounds: number, seed: number) => {
    let total = 0;
    for (let round = 0; round < rounds; round++) {
        const { scores, winner } = drawBacktest(settings, roundSeed(seed, round));
        total += scores[winner] - settings.trueSkill;
    }
    return total / Math.max(1, rounds);
};
