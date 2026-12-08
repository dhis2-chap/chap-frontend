import { createContext, useCallback, useContext } from 'react';
import { useSearchParams } from 'react-router-dom';
import { isLearnArticleId, type LearnArticleId } from '../types';
import type { ExplanationId } from '../explanations';
import { LEARN_SECTION_PARAM } from '../links';

/** The search parameter that opens an article in the side panel, so it can be linked and closed with Back. */
export const LEARN_PANEL_PARAM = 'learn';

export const useLearnPanel = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const value = searchParams.get(LEARN_PANEL_PARAM);
    const openArticleId = value && isLearnArticleId(value) ? value : undefined;
    const openSection = openArticleId ? searchParams.get(LEARN_SECTION_PARAM) ?? undefined : undefined;

    /** Opens an article in the panel, at one of its sections when `section` is given. */
    const open = useCallback((id: LearnArticleId, section?: ExplanationId) => {
        setSearchParams((previous) => {
            const next = new URLSearchParams(previous);
            next.set(LEARN_PANEL_PARAM, id);
            if (section) next.set(LEARN_SECTION_PARAM, section);
            else next.delete(LEARN_SECTION_PARAM);
            return next;
        });
    }, [setSearchParams]);

    const close = useCallback(() => {
        setSearchParams((previous) => {
            const next = new URLSearchParams(previous);
            next.delete(LEARN_PANEL_PARAM);
            next.delete(LEARN_SECTION_PARAM);
            return next;
        });
    }, [setSearchParams]);

    return { openArticleId, openSection, open, close };
};

/** Where an article is shown. Links inside an article open the next article in the same place. */
export type LearnDisplay = 'page' | 'panel';

export const LearnDisplayContext = createContext<LearnDisplay>('panel');

export const useLearnDisplay = () => useContext(LearnDisplayContext);
