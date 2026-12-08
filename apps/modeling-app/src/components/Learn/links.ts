import type { ExplanationId } from './explanations';
import type { LearnArticleId } from './types';

/** The search parameter that scrolls an article to one of its sections, in the side panel and on the article page. */
export const LEARN_SECTION_PARAM = 'learnSection';

/** The element id of an explanation shown with <Explain>, for scrolling to it. */
export const getSectionAnchor = (section: string) => `learn-${section.replace(/\//g, '--')}`;

/** The app path of an article, or of one section of it. Use it to point at the material from anywhere. */
export const getLearnPath = (article: LearnArticleId, section?: ExplanationId) =>
    section ? `/learn/${article}?${LEARN_SECTION_PARAM}=${encodeURIComponent(section)}` : `/learn/${article}`;

/** Scrolls to a section once it is rendered, or to the top of the container when there is none. */
export const scrollToSection = (section: string | null | undefined, container: HTMLElement | null | undefined) => {
    if (!section) {
        container?.scrollTo(0, 0);
        return;
    }
    requestAnimationFrame(() => document.getElementById(getSectionAnchor(section))?.scrollIntoView({ block: 'start' }));
};
