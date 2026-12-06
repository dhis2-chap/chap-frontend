/*
 * The Org Unit Ranking metric as Chap Core computes it (chap_core/assessment/metrics/org_unit_ranking.py):
 * the Spearman rank correlation between forecast and reported incidence (cases per person) across
 * organisation units. 1 is the same order, 0 no better than random, -1 the order reversed.
 */

export const PER_PEOPLE = 10_000;

export type DemoDistrict = {
    /** Short made-up name, such as A. */
    id: string;
    population: number;
    reported: number;
    /** Median forecast, in cases. */
    forecast: number;
};

/** Made-up districts. The forecast is too low everywhere but puts the districts in the right order. */
export const DEMO_DISTRICTS: DemoDistrict[] = [
    { id: 'A', population: 120_000, reported: 240, forecast: 150 },
    { id: 'B', population: 40_000, reported: 140, forecast: 95 },
    { id: 'C', population: 250_000, reported: 400, forecast: 230 },
    { id: 'D', population: 80_000, reported: 360, forecast: 230 },
    { id: 'E', population: 60_000, reported: 54, forecast: 40 },
    { id: 'F', population: 150_000, reported: 420, forecast: 300 },
];

export type Scenario = 'same' | 'neighbours' | 'far';

/** Which two districts swap forecast incidence in each scenario. */
const SWAPS: Record<Scenario, [string, string] | undefined> = {
    same: undefined,
    neighbours: ['B', 'F'],
    far: ['D', 'C'],
};

/** 1 for the highest value. Ties share their average rank, as pandas ranks for a Spearman correlation. */
export const ranks = (values: number[]): number[] => {
    const order = values.map((value, index) => ({ value, index })).sort((a, b) => b.value - a.value);
    const result = new Array<number>(values.length);
    let start = 0;
    while (start < order.length) {
        let end = start;
        while (end + 1 < order.length && order[end + 1].value === order[start].value) end += 1;
        for (let position = start; position <= end; position += 1) {
            result[order[position].index] = (start + end) / 2 + 1;
        }
        start = end + 1;
    }
    return result;
};

const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

const pearson = (x: number[], y: number[]) => {
    const mx = mean(x);
    const my = mean(y);
    const covariance = x.reduce((sum, value, index) => sum + (value - mx) * (y[index] - my), 0);
    const spread = Math.sqrt(
        x.reduce((sum, value) => sum + (value - mx) ** 2, 0) * y.reduce((sum, value) => sum + (value - my) ** 2, 0),
    );
    return spread === 0 ? Number.NaN : covariance / spread;
};

/** Spearman rank correlation. NaN with fewer than two values or when one side has no variation. */
export const spearman = (x: number[], y: number[]) => (x.length < 2 ? Number.NaN : pearson(ranks(x), ranks(y)));

export type RankedDistrict = {
    id: string;
    forecastCases: number;
    reportedCases: number;
    forecastIncidence: number;
    reportedIncidence: number;
    forecastRank: number;
    reportedRank: number;
};

export type RankingResult = {
    districts: RankedDistrict[];
    /** The Org Unit Ranking score for this one period. */
    ranking: number;
    /** Average miss of the forecast, in cases. */
    mae: number;
};

/** Scores the districts after scaling every forecast and, for a scenario, swapping two districts' forecast incidence. */
export const scoreDistricts = (districts: DemoDistrict[], scale: number, scenario: Scenario): RankingResult => {
    const incidence = new Map(districts.map(district => [district.id, district.forecast * scale / district.population]));
    const swap = SWAPS[scenario];
    if (swap && incidence.has(swap[0]) && incidence.has(swap[1])) {
        const first = incidence.get(swap[0]) as number;
        incidence.set(swap[0], incidence.get(swap[1]) as number);
        incidence.set(swap[1], first);
    }
    const forecastIncidence = districts.map(district => incidence.get(district.id) as number);
    const reportedIncidence = districts.map(district => district.reported / district.population);
    const forecastRanks = ranks(forecastIncidence);
    const reportedRanks = ranks(reportedIncidence);
    const rows = districts.map((district, index) => ({
        id: district.id,
        forecastCases: forecastIncidence[index] * district.population,
        reportedCases: district.reported,
        forecastIncidence: forecastIncidence[index] * PER_PEOPLE,
        reportedIncidence: reportedIncidence[index] * PER_PEOPLE,
        forecastRank: forecastRanks[index],
        reportedRank: reportedRanks[index],
    }));
    return {
        districts: [...rows].sort((a, b) => a.reportedRank - b.reportedRank),
        ranking: spearman(forecastIncidence, reportedIncidence),
        mae: mean(rows.map(row => Math.abs(row.forecastCases - row.reportedCases))),
    };
};
