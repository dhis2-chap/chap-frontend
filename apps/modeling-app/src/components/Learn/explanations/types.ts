import type { ComponentType } from 'react';
import type { LearnArticleId } from '../types';

/**
 * A reusable piece of learning material: one idea, explained so it reads well on its own.
 * Articles are built from explanations, and any page can show one with <Explain id="…" />.
 */
export type Explanation = {
    /** Heading when the explanation is shown as a section. Also names it in lists and search. */
    title: () => string;
    /** The content, without its heading. */
    Body: ComponentType;
    /**
     * The body brings its own frame and heading (InTheApp, Check, KeyPoints), so <Explain> shows it as it is
     * instead of inside a section with the title.
     */
    framed?: boolean;
};

/**
 * A term and its one-sentence definition. Used by the glossary, tooltips, form help and article summaries,
 * so the same term is defined once, in one place.
 */
export type Definition = {
    term: () => string;
    definition: () => string;
    /** The article that explains the term in full. */
    article: LearnArticleId;
};
