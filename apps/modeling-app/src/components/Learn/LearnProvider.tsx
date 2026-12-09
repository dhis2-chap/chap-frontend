import { createContext, useContext, type ComponentType, type ReactNode } from 'react';
import type { DefinitionId, ExplanationId } from './explanations';
import type { LearnArticleId } from './types';

/*
 * What the learning material needs from the app it is shown in: how to link to a page, the side panel if there is
 * one, and the definitions of its terms. Learn imports nothing from the app or the router. The app wraps its pages
 * in <LearnProvider value={…}>; see components/layout/RouterLearnProvider.tsx in the Modeling App.
 */

export type LearnLinkProps = { to: string; className?: string; children: ReactNode };

export type LearnPanelControls = {
    /** The article open in the side panel, if any. */
    openArticleId?: LearnArticleId;
    /** The section of the open article to scroll to. */
    openSection?: string;
    /** Opens an article in the panel, at one of its sections when `section` is given. */
    open: (id: LearnArticleId, section?: ExplanationId) => void;
    close: () => void;
};

/** What <Term> shows for a term: its one-sentence definition, and the article that explains it. */
export type TermDefinition = { definition: () => string; article: LearnArticleId };

export type LearnHost = {
    /** Renders a link to an app path, such as /learn/crps. */
    Link: ComponentType<LearnLinkProps>;
    /** The side panel. Leave it out where there is none: article links then become plain links. */
    panel?: LearnPanelControls;
    /** The definitions <Term> looks terms up in, usually learnDefinitions. Without them a term is plain text. */
    definitions?: Partial<Record<DefinitionId, TermDefinition>>;
};

const PlainLink = ({ to, className, children }: LearnLinkProps) => <a className={className} href={to}>{children}</a>;

const NO_PANEL: LearnPanelControls = { open: () => undefined, close: () => undefined };

const LearnContext = createContext<LearnHost>({ Link: PlainLink });

export const LearnProvider = LearnContext.Provider;

export const useLearnHost = () => useContext(LearnContext);

/** The side panel. Without one, open and close do nothing. */
export const useLearnPanel = () => useContext(LearnContext).panel ?? NO_PANEL;

/** Where an article is shown. Links inside an article open the next article in the same place. */
export type LearnDisplay = 'page' | 'panel';

export const LearnDisplayContext = createContext<LearnDisplay>('panel');

export const useLearnDisplay = () => useContext(LearnDisplayContext);
