// @vitest-environment jsdom
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createElement, type ComponentType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import * as blocks from './blocks';
import * as interactive from './interactive';
import { LearnProvider } from './LearnProvider';
import { isLearnArticleId } from './types';

// The blocks and illustrations must work in any React app: no router, no app providers, no mocks.
// The ESLint rule in eslint.config.mts keeps their imports clean; this test checks that they render.

type AnyComponent = ComponentType<Record<string, unknown>>;

const components = (module: Record<string, unknown>) =>
    Object.entries(module).filter((entry): entry is [string, AnyComponent] => /^[A-Z]/.test(entry[0]) && typeof entry[1] === 'function');

// Props for the components that need some. Everything else renders with none.
const INTERACTIVE_PROPS: Record<string, Record<string, unknown>> = {
    ChapVersionFeatures: { features: [{ id: 'example', minVersion: '2.0.0', label: 'Example' }] },
    JobStatusExplorer: { debugInfoVersions: { failed: '2.0.0', completed: '2.1.0' } },
    ComparisonReadout: { kind: 'skill_ratio', defaultScore: 0.4, defaultReference: 0.5, metricName: 'CRPS (log1p)' },
    MetricPlayground: { metric: 'mae' },
};

const text = 'Example text';
const BLOCK_PROPS: Record<string, Record<string, unknown>> = {
    AppLink: { to: '/evaluate', children: text },
    ArticleLink: { to: 'mae', section: 'mae/idea', children: text },
    ByLanguage: { r: text, python: text },
    Callout: { children: text },
    Check: { question: text, options: [{ label: text, correct: true, explanation: text }] },
    Choice: { label: text, options: [{ id: 'a', label: 'A', body: text }, { id: 'b', label: 'B', body: text }] },
    Code: { file: 'compose.yml', children: 'docker compose up -d' },
    Example: { children: text },
    Figure: { caption: text, children: text },
    Flow: { label: text, steps: [{ id: 'a', title: text, body: text }, { id: 'b', title: text, body: text, isResult: true }] },
    Formula: { children: text },
    InTheApp: { title: text, children: text },
    KeyPoints: { items: [text] },
    Lead: { children: text },
    List: { items: [text] },
    P: { children: text },
    Section: { title: text, children: text },
    Slider: { label: text, value: 2, min: 1, max: 5, onChange: () => undefined, valueText: '2 periods' },
    Steps: { steps: [{ title: text, body: text }] },
    SubSection: { title: text, children: text },
    Table: { head: [text], rows: [[text]] },
    Term: { id: 'mae', children: text },
    Terms: { items: [{ term: text, definition: text }] },
    ToggleGroup: { label: text, options: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }], value: 'a', onChange: () => undefined },
};

describe('portable learning material', () => {
    it.each(components(interactive))('renders the illustration %s without the app', (name, Component) => {
        expect(renderToStaticMarkup(createElement(Component, INTERACTIVE_PROPS[name] ?? {})).length).toBeGreaterThan(0);
    });

    it.each(components(blocks))('renders the block %s without the app', (name, Component) => {
        expect(BLOCK_PROPS[name], `add example props for ${name} to BLOCK_PROPS`).toBeDefined();
        expect(renderToStaticMarkup(createElement(Component, BLOCK_PROPS[name]))).toContain(name === 'Code' ? 'docker' : text);
    });

    it('shows a term with its definition from the provider, and as plain text without one', () => {
        const term = createElement(blocks.Term as AnyComponent, { id: 'mae' }, text);
        const host = { Link: () => null, definitions: { mae: { definition: () => 'A definition', article: 'mae' as const } } };
        expect(renderToStaticMarkup(createElement(LearnProvider, { value: host }, term))).not.toBe(text);
        expect(renderToStaticMarkup(term)).toBe(text);
    });

    it('turns article links into plain links when there is no side panel', () => {
        const markup = renderToStaticMarkup(createElement(blocks.ArticleLink as AnyComponent, { to: 'mae', section: 'mae/idea' }, text));
        expect(markup).toContain('href="/learn/mae?learnSection=mae%2Fidea"');
    });
});

// Every link to a section of an article must land on a section the article shows.

const SRC = join(__dirname, '..', '..');
const ARTICLES = join(__dirname, 'articles');

const sourceFiles = (directory: string): string[] => readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [path] : [];
});

/** The sections each article shows: the ids of the <Explain> blocks in its file. */
const sectionsByArticle = new Map(sourceFiles(ARTICLES)
    .filter(path => !path.endsWith('index.ts'))
    .map((path) => {
        const source = readFileSync(path, 'utf8');
        const id = /\bid: '([^']+)'/.exec(source)?.[1] ?? '';
        return [id, new Set([...source.matchAll(/<Explain\s+id="([^"]+)"/g)].map(match => match[1]))];
    }));

const attribute = (attributes: string, name: string) =>
    new RegExp(`\\b${name}=(?:"([^"]+)"|\\{'([^']+)'\\})`).exec(attributes)?.slice(1).find(Boolean);

/** Every article and section pair the app links to, from <ArticleLink to section>, <LearnLink article section> and getLearnPath. */
const sectionLinks = sourceFiles(SRC).flatMap((path) => {
    const source = readFileSync(path, 'utf8');
    const where = relative(SRC, path);
    const tags = [...source.matchAll(/<(ArticleLink|LearnLink)\b([^>]*)>/g)].flatMap(([, tag, attributes]) => {
        const article = attribute(attributes, tag === 'ArticleLink' ? 'to' : 'article');
        const section = attribute(attributes, 'section');
        return article && section ? [{ where, article, section }] : [];
    });
    const calls = [...source.matchAll(/getLearnPath\(\s*'([^']+)',\s*'([^']+)'/g)]
        .map(([, article, section]) => ({ where, article, section }));
    // Leave out placeholders in comments, such as <LearnLink article="…" section="…">.
    return [...tags, ...calls].filter(link => /^[a-z0-9-]+$/.test(link.article));
});

describe('links to sections', () => {
    it('finds the links', () => {
        expect(sectionLinks.length).toBeGreaterThan(0);
    });

    it.each(sectionLinks.map(link => [`${link.article} ${link.section} (${link.where})`, link] as const))(
        'lands on a section the article shows: %s',
        (_, { article, section }) => {
            expect(isLearnArticleId(article)).toBe(true);
            expect(sectionsByArticle.get(article)?.has(section)).toBe(true);
        },
    );
});
