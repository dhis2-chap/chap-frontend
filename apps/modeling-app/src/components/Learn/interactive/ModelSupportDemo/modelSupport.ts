/** A made-up model and the dataset columns it reads, by exact name. */
export type DemoModel = { name: string; reads: string[] };

export type ModelSupportRow = { model: DemoModel; missing: string[] };

/**
 * Which models can run on a dataset with the selected columns. A model can run when the dataset has a column for every
 * name it reads. Names must match exactly, so Rainfall is not rainfall, as in the Model support of New dataset.
 */
export const getSupport = (models: DemoModel[], selected: string[]) => {
    const rows: ModelSupportRow[] = models.map(model => ({
        model,
        missing: model.reads.filter(name => !selected.includes(name)),
    }));
    return {
        rows,
        supportedCount: rows.filter(row => row.missing.length === 0).length,
    };
};
