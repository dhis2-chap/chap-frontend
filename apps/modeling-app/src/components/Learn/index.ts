/*
 * The learning material, for use anywhere in the app:
 * - <LearnLink article="…" section="…"> opens an article in the side panel, at one of its sections if given.
 * - getLearnPath(article, section) is the app path of an article or section, for links and docs.
 * - <Explain id="…"> shows one explanation (a section of an article) inline.
 * - <LearnProvider value={…}> tells the material how to link and where the side panel is; see RouterLearnProvider.
 * - <Definition id="…"> gives a term's one-sentence definition, for help text and tooltips.
 * - The interactive illustrations and the article building blocks can be placed on any page too.
 */
export { LearnLink } from './LearnLink';
export { LearnPanel } from './LearnPanel';
export {
    LearnProvider,
    useLearnHost,
    useLearnPanel,
    type LearnHost,
    type LearnLinkProps,
    type LearnPanelControls,
} from './LearnProvider';
export { Explain, Definition } from './Explain';
export { getLearnArticle, getMetricArticleId, getMetricDefinitionId } from './registry';
export { getLearnPath, LEARN_PANEL_PARAM, LEARN_SECTION_PARAM } from './links';
export { learnDefinitions, learnExplanations, isDefinitionId, isExplanationId } from './explanations';
export type { DefinitionId, ExplanationId } from './explanations';
export { isLearnArticleId, type LearnArticleId } from './types';
export * from './interactive';
export * from './blocks';
