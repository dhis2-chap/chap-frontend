// @vitest-environment jsdom
import { createElement, type ComponentType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ArticleLink, LearnPanel, Term } from '@/components/Learn';
import { RouterLearnProvider } from './RouterLearnProvider';

// The real package entry pulls in @dhis2/maps-gl, which does not load in Node.
vi.mock('@dhis2-chap/ui', async () => ({
    ...await import('../../../../../packages/ui/src/utils/outbreakAlerts'),
    useRoute: () => ({ route: undefined }),
    useChapStatus: () => ({ status: undefined }),
}));

// Children go in as an argument, as ESLint asks, which the component types do not allow for.
const withText = (Component: ComponentType<any>, props: object) => createElement(Component, props, 'MAE');

const render = (url: string, ...children: ReturnType<typeof createElement>[]) => renderToStaticMarkup(
    createElement(MemoryRouter, { initialEntries: [url] }, createElement(RouterLearnProvider, null, ...children)),
);

describe('RouterLearnProvider', () => {
    it('opens the article named in ?learn= in the side panel', () => {
        expect(render('/evaluate?learn=mae', createElement(LearnPanel))).toContain('data-test="learn-panel"');
        expect(render('/evaluate', createElement(LearnPanel))).toBe('');
    });

    it('makes article links open the side panel, and terms show their definition', () => {
        expect(render('/evaluate', withText(ArticleLink, { to: 'mae' }))).toContain('<button');
        expect(render('/evaluate', withText(Term, { id: 'mae' }))).toContain('<button');
    });
});
