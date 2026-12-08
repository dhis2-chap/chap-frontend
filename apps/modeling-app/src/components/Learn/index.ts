/*
 * The learning material, for use anywhere in the app:
 * - <LearnLink article="…" section="…"> opens an article in the side panel, at one of its sections if given.
 * - getLearnPath(article, section) is the app path of an article or section, for links and docs.
 * - <Explain id="…"> shows one explanation (a section of an article) inline.
 * - <Definition id="…"> gives a term's one-sentence definition, for help text and tooltips.
 * - The interactive illustrations and the article building blocks can be placed on any page too.
 */
export { LearnLink } from './LearnLink';
export { LearnPanel, useLearnPanel } from './LearnPanel';
export { Explain, Definition } from './Explain';
export { getLearnArticle, getMetricArticleId, getMetricDefinitionId } from './registry';
export { getLearnPath } from './links';
export { learnDefinitions, learnExplanations, isDefinitionId, isExplanationId } from './explanations';
export type { DefinitionId, ExplanationId } from './explanations';
export type { LearnArticleId } from './types';
export * from './interactive';
export * from './blocks';
