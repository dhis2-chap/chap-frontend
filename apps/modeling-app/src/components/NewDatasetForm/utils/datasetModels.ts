import type { ModelSpecRead } from '@dhis2-chap/ui';

/** Every column name a model reads: its covariates, extra continuous covariates and target. */
export const getRequiredCovariates = (model: ModelSpecRead): string[] => [...new Set([
    ...model.covariates.map(covariate => covariate.name),
    ...(model.additionalContinuousCovariates ?? []),
    model.target.name,
])].filter(name => !name.startsWith('gen:'));

const supportsPeriodType = (model: ModelSpecRead, periodType: string) => {
    const supportedPeriodType = model.supportedPeriodType?.toLowerCase();
    return !supportedPeriodType || supportedPeriodType === 'any' || supportedPeriodType === periodType.toLowerCase();
};

/**
 * A model can run on a dataset when the dataset has a column for every covariate the model
 * requires (covariates Chap generates itself, prefixed `gen:`, are exempt) and their period
 * types agree. Extra columns are fine.
 */
export const datasetSupportsModel = (
    covariateNames: string[],
    periodType: string,
    model: ModelSpecRead,
): boolean => (
    !model.archived &&
    !!periodType &&
    supportsPeriodType(model, periodType) &&
    getRequiredCovariates(model).every(name => covariateNames.includes(name))
);

/**
 * The columns a backtest sees: Chap Core evaluates the chosen target column as `disease_cases`,
 * replacing any existing `disease_cases` column.
 */
export const getBacktestColumns = (columns: string[], targetColumn: string): string[] => [
    ...columns.filter(column => column !== targetColumn && column !== 'disease_cases'),
    'disease_cases',
];

export type ColumnSuggestion = {
    columns: string[];
    /** Models that become runnable once all these columns are added. */
    models: ModelSpecRead[];
};

export type ModelSupport = {
    supported: ModelSpecRead[];
    /** Models that accept the period type but miss columns, fewest missing first. */
    missingColumns: { model: ModelSpecRead; missing: string[] }[];
    /** Models that cannot run on this period type whatever the columns. */
    wrongPeriodType: ModelSpecRead[];
    /** Sets of columns to add, the ones that make the most models runnable first. */
    nextColumns: ColumnSuggestion[];
};

const MAX_COLUMN_SUGGESTIONS = 3;

export const getModelSupport = (
    covariateNames: string[],
    periodType: string,
    models: ModelSpecRead[],
): ModelSupport => {
    const support: ModelSupport = { supported: [], missingColumns: [], wrongPeriodType: [], nextColumns: [] };

    models.filter(model => !model.archived).forEach((model) => {
        if (!supportsPeriodType(model, periodType)) {
            support.wrongPeriodType.push(model);
            return;
        }
        const missing = getRequiredCovariates(model).filter(name => !covariateNames.includes(name));
        if (missing.length) {
            support.missingColumns.push({ model, missing });
        } else {
            support.supported.push(model);
        }
    });
    support.missingColumns.sort((a, b) => a.missing.length - b.missing.length);

    // Each model's missing columns is a candidate; adding it also unlocks every model missing a subset of it.
    const candidates = new Map<string, string[]>();
    support.missingColumns.forEach(({ missing }) => candidates.set([...missing].sort().join('\n'), missing));
    support.nextColumns = [...candidates.values()]
        .map(columns => ({
            columns,
            models: support.missingColumns
                .filter(({ missing }) => missing.every(name => columns.includes(name)))
                .map(({ model }) => model),
        }))
        .sort((a, b) => b.models.length - a.models.length || a.columns.length - b.columns.length)
        .slice(0, MAX_COLUMN_SUGGESTIONS);

    return support;
};

/** How many models have to read a column before a new dataset starts with it. */
const PREFILL_MINIMUM_MODELS = 3;

/**
 * The columns a new dataset starts with: those of the suggestion that lets the most models run,
 * without the ones that fewer than three models read (or not every model, where there are fewer
 * than three). A column one configuration reads on its own, such as an extra covariate someone
 * gave it, stays a suggestion instead of becoming a column of every new dataset.
 */
export const getPrefillColumns = (support: ModelSupport): string[] => {
    const [suggestion] = support.nextColumns;
    if (!suggestion) return [];
    const minimum = Math.min(PREFILL_MINIMUM_MODELS, support.missingColumns.length);
    return suggestion.columns.filter(name => (
        support.missingColumns.filter(({ missing }) => missing.includes(name)).length >= minimum
    ));
};
