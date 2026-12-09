/** The stages a model goes through in Chap, from code to forecast. */
export const STAGES = ['package', 'configured', 'trained', 'forecast'] as const;
export type StageKey = (typeof STAGES)[number];

/** The things about a model that get decided along the way, in the order they are decided. */
export const ITEMS = ['method', 'requiredCovariate', 'lag', 'extraCovariate', 'trainingData', 'learnedEffects', 'futureValues'] as const;
export type ItemKey = (typeof ITEMS)[number];

/** The stage at which each item is settled. */
export const ITEM_FIXED_AT: Record<ItemKey, StageKey> = {
    method: 'package',
    requiredCovariate: 'package',
    lag: 'configured',
    extraCovariate: 'configured',
    trainingData: 'trained',
    learnedEffects: 'trained',
    futureValues: 'forecast',
};

export const stageIndex = (stage: StageKey) => STAGES.indexOf(stage);

export const isFixedAt = (item: ItemKey, stage: StageKey) => stageIndex(ITEM_FIXED_AT[item]) <= stageIndex(stage);

/** What is already settled at a stage, and what is still open, each in the order it is decided. */
export const splitItems = (stage: StageKey) => ({
    fixed: ITEMS.filter(item => isFixedAt(item, stage)),
    open: ITEMS.filter(item => !isFixedAt(item, stage)),
});
