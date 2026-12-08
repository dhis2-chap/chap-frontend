// @vitest-environment jsdom
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { learnDefinitions, learnExplanations, type DefinitionId, type ExplanationId } from '../explanations';
import { Definition } from './Definition';
import { Explain } from './Explain';

// The real package entry imports locale files that only exist after a build.
vi.mock('@dhis2-chap/ui', async () => ({
    ...await import('../../../../../../packages/ui/src/utils/outbreakAlerts'),
    useRoute: () => ({ route: undefined }),
    useChapStatus: () => ({ status: undefined }),
}));

// Explanations are shown on other pages than their article, so each one must render on its own.
const render = (element: ReturnType<typeof createElement>) =>
    renderToStaticMarkup(createElement(MemoryRouter, null, element));
const html = (text: string) => renderToStaticMarkup(createElement('span', null, text)).slice(6, -7);

describe('Explain', () => {
    it.each(Object.keys(learnExplanations) as ExplanationId[])('renders %s on its own', (id) => {
        const markup = render(createElement(Explain, { id }));
        expect(markup.length).toBeGreaterThan(0);
        if (!learnExplanations[id].framed) expect(markup).toContain(html(learnExplanations[id].title()));
    });

    it('leaves the title out when the page has its own heading', () => {
        expect(render(createElement(Explain, { id: 'mae/is-it-good', showTitle: false }))).not.toContain('<h2');
    });
});

describe('Definition', () => {
    it.each(Object.keys(learnDefinitions) as DefinitionId[])('renders %s', (id) => {
        expect(render(createElement(Definition, { id }))).toBe(html(learnDefinitions[id].definition()));
    });

    it('links to the article that explains the term', () => {
        expect(render(createElement(Definition, { id: 'mae', readMore: true }))).toContain('Read more');
    });
});
