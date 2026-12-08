/*
 * The learning material, for use anywhere in the app:
 * - <LearnLink> opens an article in the side panel.
 * - <Explain id="…"> shows one explanation (a section of an article) inline.
 * - <Definition id="…"> gives a term's one-sentence definition, for help text and tooltips.
 * - The interactive illustrations and the article building blocks can be placed on any page too.
 */
export { LearnLink } from './LearnLink';
export { LearnPanel, useLearnPanel } from './LearnPanel';
export { Explain, Definition } from './Explain';
export { getLearnArticle, getMetricArticleId, getMetricDefinitionId } from './registry';
export { learnDefinitions, learnExplanations, isDefinitionId, isExplanationId } from './explanations';
export type { DefinitionId, ExplanationId } from './explanations';
export type { LearnArticleId } from './types';
export * from './interactive';
export * from './blocks';
