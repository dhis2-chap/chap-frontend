/**
 * Whether a person imported the dataset. Chap also saves the data of each evaluation and prediction run as a dataset,
 * and flags those as not created manually. Chap Core older than 2.4.0 does not report the flag, so a dataset
 * without it counts as imported: only one that is flagged as made by Chap is left out.
 */
export const isImportedDataset = (dataset: { createdManually?: boolean }) => dataset.createdManually !== false;
