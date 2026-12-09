// Made-up data for the overfitting illustration: monthly cases that peak at middling rainfall, with noise. A curve of chosen
// complexity (a polynomial of that degree) is fitted to the training months and then scored on months it has not seen.

export type Point = { rainfall: number; cases: number };

export const RAINFALL_MAX = 300;
export const MAX_COMPLEXITY = 10;

/** A small seeded random number generator (mulberry32), so the picture is the same every time. */
const random = (seed: number) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** The made-up truth: few cases in dry months, most at middling rainfall, fewer again when heavy rain flushes breeding sites. */
export const expectedCases = (rainfall: number) => 12 + 48 * Math.exp(-(((rainfall - 170) / 70) ** 2));

const makePoints = (count: number, seed: number, noise: number): Point[] => {
    const next = random(seed);
    return Array.from({ length: count }, (_, index) => {
        const rainfall = ((index + 0.15 + 0.7 * next()) / count) * RAINFALL_MAX;
        // Box-Muller: a normally distributed miss around the truth.
        const normal = Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next());
        return { rainfall, cases: Math.max(0, expectedCases(rainfall) + noise * normal) };
    }).sort((a, b) => a.rainfall - b.rainfall);
};

// Seed and noise are picked so the picture teaches cleanly: the training miss falls with every step up in complexity, and the
// miss on new months falls to its smallest at complexity 4 and then rises (overfitting.test.ts checks both). Twice as many
// new months as training months keep that miss from hanging on a few lucky points.
export const makeDemoData = (seed = 682) => ({
    training: makePoints(12, seed, 6),
    unseen: makePoints(24, seed + 101, 6),
});

/** Chebyshev polynomials on rainfall scaled to −1…1: the same curves as plain powers, but numerically stable. */
const basis = (rainfall: number, degree: number) => {
    const t = (2 * rainfall) / RAINFALL_MAX - 1;
    const values = [1, t];
    for (let k = 2; k <= degree; k++) values.push(2 * t * values[k - 1] - values[k - 2]);
    return values.slice(0, degree + 1);
};

/** Least squares fit of a polynomial of this degree, by a QR decomposition (modified Gram-Schmidt). */
export const fitCurve = (points: Point[], degree: number) => {
    const columns = Array.from({ length: degree + 1 }, (_, k) => points.map(point => basis(point.rainfall, degree)[k]));
    const q: number[][] = [];
    const r: number[][] = Array.from({ length: degree + 1 }, () => new Array<number>(degree + 1).fill(0));
    columns.forEach((column, j) => {
        const v = [...column];
        q.forEach((qi, i) => {
            r[i][j] = qi.reduce((sum, value, n) => sum + value * v[n], 0);
            qi.forEach((value, n) => {
                v[n] -= r[i][j] * value;
            });
        });
        r[j][j] = Math.hypot(...v);
        q.push(v.map(value => (r[j][j] === 0 ? 0 : value / r[j][j])));
    });
    const qty = q.map(qi => qi.reduce((sum, value, n) => sum + value * points[n].cases, 0));
    const coefficients = new Array<number>(degree + 1).fill(0);
    for (let i = degree; i >= 0; i--) {
        let sum = qty[i];
        for (let k = i + 1; k <= degree; k++) sum -= r[i][k] * coefficients[k];
        coefficients[i] = r[i][i] === 0 ? 0 : sum / r[i][i];
    }
    return (rainfall: number) => basis(rainfall, degree).reduce((sum, value, k) => sum + value * coefficients[k], 0);
};

/** The average miss of the curve, in cases. */
export const averageMiss = (curve: (rainfall: number) => number, points: Point[]) =>
    points.reduce((sum, point) => sum + Math.abs(curve(point.rainfall) - point.cases), 0) / points.length;

export type ComplexityResult = { complexity: number; trainingMiss: number; unseenMiss: number };

/** The training and unseen misses for every complexity from 1 to MAX_COMPLEXITY. */
export const missesByComplexity = (data: ReturnType<typeof makeDemoData>): ComplexityResult[] =>
    Array.from({ length: MAX_COMPLEXITY }, (_, index) => {
        const complexity = index + 1;
        const curve = fitCurve(data.training, complexity);
        return { complexity, trainingMiss: averageMiss(curve, data.training), unseenMiss: averageMiss(curve, data.unseen) };
    });

export type FitVerdict = 'too-simple' | 'about-right' | 'too-complex';

/** About right when the miss on unseen months is close to the smallest one; otherwise too simple or too complex. */
export const fitVerdict = (results: ComplexityResult[], complexity: number): FitVerdict => {
    const best = results.reduce((a, b) => (b.unseenMiss < a.unseenMiss ? b : a));
    const current = results.find(result => result.complexity === complexity) ?? best;
    if (current.unseenMiss <= best.unseenMiss * 1.25) return 'about-right';
    return complexity < best.complexity ? 'too-simple' : 'too-complex';
};
