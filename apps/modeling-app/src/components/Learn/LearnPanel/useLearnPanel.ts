import { createContext, useCallback, useContext } from 'react';
import { useSearchParams } from 'react-router-dom';
import { isLearnArticleId, type LearnArticleId } from '../types';

/** The search parameter that opens an article in the side panel, so it can be linked and closed with Back. */
export const LEARN_PANEL_PARAM = 'learn';

export const useLearnPanel = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const value = searchParams.get(LEARN_PANEL_PARAM);
    const openArticleId = value && isLearnArticleId(value) ? value : undefined;

    const open = useCallback((id: LearnArticleId) => {
        setSearchParams((previous) => {
            const next = new URLSearchParams(previous);
            next.set(LEARN_PANEL_PARAM, id);
            return next;
        });
    }, [setSearchParams]);

    const close = useCallback(() => {
        setSearchParams((previous) => {
            const next = new URLSearchParams(previous);
            next.delete(LEARN_PANEL_PARAM);
            return next;
        });
    }, [setSearchParams]);

    return { openArticleId, open, close };
};

/** Where an article is shown. Links inside an article open the next article in the same place. */
export type LearnDisplay = 'page' | 'panel';

export const LearnDisplayContext = createContext<LearnDisplay>('panel');

export const useLearnDisplay = () => useContext(LearnDisplayContext);
