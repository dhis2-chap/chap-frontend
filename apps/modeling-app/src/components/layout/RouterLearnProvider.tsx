import { useCallback, useMemo, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
    LEARN_PANEL_PARAM,
    LEARN_SECTION_PARAM,
    LearnProvider,
    isLearnArticleId,
    learnDefinitions,
    type ExplanationId,
    type LearnArticleId,
    type LearnHost,
    type LearnLinkProps,
} from '@/components/Learn';

const RouterLink = ({ to, className, children }: LearnLinkProps) => <Link to={to} className={className}>{children}</Link>;

/**
 * Connects the learning material to the router: links are router links, and the side panel shows the article named
 * in the ?learn= search parameter, so it can be linked and closed with Back. Terms are looked up in learnDefinitions.
 */
export const RouterLearnProvider = ({ children }: { children: ReactNode }) => {
    const [searchParams, setSearchParams] = useSearchParams();
    const value = searchParams.get(LEARN_PANEL_PARAM);
    const openArticleId = value && isLearnArticleId(value) ? value : undefined;
    const openSection = openArticleId ? searchParams.get(LEARN_SECTION_PARAM) ?? undefined : undefined;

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

    const host = useMemo<LearnHost>(() => ({
        Link: RouterLink,
        panel: { openArticleId, openSection, open, close },
        definitions: learnDefinitions,
    }), [openArticleId, openSection, open, close]);

    return <LearnProvider value={host}>{children}</LearnProvider>;
};
