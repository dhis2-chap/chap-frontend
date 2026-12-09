/** Made-up monthly data where cases follow rainfall a fixed number of months later. */
export type LagSeries = {
    rainfall: number[];
    cases: number[];
};

/** A small fixed-seed random generator, so the made-up data is the same on every render. */
const random = (seed: number) => {
    let state = seed >>> 0;
    return () => {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        return state / 2 ** 32;
    };
};

export const makeLagSeries = (months: number, lag: number, seed = 7): LagSeries => {
    const next = random(seed);
    // Extra months of rain before the first month shown, so early cases also have rain to follow.
    const lead = Math.max(lag, 0);
    const rain = Array.from({ length: months + lead }, (_, index) => {
        const season = Math.sin((2 * Math.PI * (index - 3)) / 12);
        return Math.max(0, Math.round(110 + 100 * season + (next() - 0.5) * 70));
    });
    const cases = Array.from({ length: months }, (_, month) => (
        Math.max(0, Math.round(15 + 0.45 * rain[month + lead - lag] + (next() - 0.5) * 18))
    ));
    return { rainfall: rain.slice(lead), cases };
};

/** The series moved later in time: the value at month m is the one from m − lag, or null before the data starts. */
export const shiftLater = (series: number[], lag: number): (number | null)[] => (
    series.map((_, index) => (index - lag >= 0 ? series[index - lag] : null))
);

/** How closely two series rise and fall together, from −1 to 1, over the months where both have a value. */
export const correlation = (a: (number | null)[], b: (number | null)[]): number => {
    const pairs = a.flatMap((value, index) => {
        const other = b[index];
        return value === null || other === null || other === undefined ? [] : [[value, other] as const];
    });
    if (pairs.length < 2) return 0;
    const meanA = pairs.reduce((sum, [value]) => sum + value, 0) / pairs.length;
    const meanB = pairs.reduce((sum, [, value]) => sum + value, 0) / pairs.length;
    let covariance = 0;
    let varianceA = 0;
    let varianceB = 0;
    for (const [valueA, valueB] of pairs) {
        covariance += (valueA - meanA) * (valueB - meanB);
        varianceA += (valueA - meanA) ** 2;
        varianceB += (valueB - meanB) ** 2;
    }
    return varianceA && varianceB ? covariance / Math.sqrt(varianceA * varianceB) : 0;
};

/** The correlation between cases and rainfall from 0, 1, … maxLag months earlier. */
export const lagCorrelations = ({ rainfall, cases }: LagSeries, maxLag: number): number[] => (
    Array.from({ length: maxLag + 1 }, (_, lag) => correlation(shiftLater(rainfall, lag), cases))
);
