import type { ExplanationId } from './explanations';
import type { LearnArticleId } from './types';

/** The search parameter that opens an article in the side panel, so it can be linked and closed with Back. */
export const LEARN_PANEL_PARAM = 'learn';

/** The search parameter that scrolls an article to one of its sections, in the side panel and on the article page. */
export const LEARN_SECTION_PARAM = 'learnSection';

/** The element id of an explanation shown with <Explain>, for scrolling to it. */
export const getSectionAnchor = (section: string) => `learn-${section.replace(/\//g, '--')}`;

/** The app path of an article, or of one section of it. Use it to point at the material from anywhere. */
export const getLearnPath = (article: LearnArticleId, section?: ExplanationId) =>
    section ? `/learn/${article}?${LEARN_SECTION_PARAM}=${encodeURIComponent(section)}` : `/learn/${article}`;

/**
 * Scrolls to a section once it is rendered, or to the top of the container when there is none.
 * The section is looked up inside the container, since a page can show the same explanation as the side panel.
 * A container that scrolls is scrolled by itself, because scrollIntoView also scrolls every scrolling ancestor and
 * would push the side panel's header out of view.
 */
export const scrollToSection = (section: string | null | undefined, container: HTMLElement | null | undefined) => {
    if (!section) {
        container?.scrollTo(0, 0);
        return;
    }
    const selector = `#${CSS.escape(getSectionAnchor(section))}`;
    requestAnimationFrame(() => {
        const target = (container ?? document).querySelector(selector);
        if (!target) return;
        if (container && container.scrollHeight > container.clientHeight) {
            const offset = target.getBoundingClientRect().top - container.getBoundingClientRect().top;
            container.scrollTo({ top: container.scrollTop + offset });
            return;
        }
        target.scrollIntoView({ block: 'start' });
    });
};
