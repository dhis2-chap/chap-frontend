// Kept apart from SelectionBiasSplitNotice so the learning material can show the table without importing
// components that import the learning material.

// The fewest splits Chap Core's selection bias estimate accepts for 1 to 52 forecast periods,
// from estimate_selection_bias (2,000 draws, seed 0) at chap-core 433f0ce. It depends only on these
// two counts, not on the data. A few counts just above some minimums still fail; the results then say why.
const minimumSplits = [
    4, 9, 20, 31, 40, 53, 63, 77, 87, 97, 108, 118, 129, 140, 159, 172, 182, 193, 204, 215, 227, 238, 249, 260, 271, 283,
    294, 304, 317, 327, 338, 351, 361, 372, 385, 396, 407, 418, 448, 460, 471, 462, 495, 507, 518, 530, 542, 553, 564, 576, 587, 600,
];

/**
 * The fewest splits a selection bias estimate needs when each split forecasts `nPeriods` periods. Beyond the table
 * the minimum approaches 11.8 splits per period (checked up to 1,000), so 12 never falls short.
 */
export const getMinimumSelectionBiasSplits = (nPeriods: number) => minimumSplits[nPeriods - 1] ?? 12 * nPeriods;
