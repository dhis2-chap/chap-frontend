// @vitest-environment jsdom
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

// The ui package pulls in @dhis2/maps-gl, which does not load in Node. The articles need only a few things from it.
vi.mock('@dhis2-chap/ui', async () => ({
    ...await import('../../../../../packages/ui/src/utils/outbreakAlerts'),
    useChapStatus: () => ({ data: undefined }),
    useRoute: () => ({ route: undefined }),
}));

const { htmlToMarkdown } = await import('./markdown');
const { LearnProvider } = await import('./LearnProvider');
const { LearnArticleView } = await import('./LearnArticleView');
const { getArticlesInOrder } = await import('./registry');
const { learnDefinitions } = await import('./explanations');
const { getTopic } = await import('./topics');

const renderArticle = (article: ReturnType<typeof getArticlesInOrder>[number]) => htmlToMarkdown(renderToStaticMarkup(
    createElement(
        LearnProvider,
        { value: { Link: ({ to, children }) => createElement('a', { href: `#${to}` }, children), definitions: learnDefinitions } },
        createElement(LearnArticleView, { article, display: 'page' }),
    ),
));

describe('htmlToMarkdown', () => {
    it('writes headings, paragraphs, inline markup, lists, tables and code', () => {
        const markdown = htmlToMarkdown([
            '<h2>Title</h2><p>Some <b>bold</b>, <i>italic</i> and <code>code</code> with a <a href="#/learn/mae">link</a>.</p>',
            '<ul><li>One</li><li>Two</li></ul><ol><li>First</li></ol>',
            '<table><thead><tr><th>A</th><th>B</th></tr></thead><tbody><tr><td>1</td><td>2</td></tr></tbody></table>',
            '<pre><code>docker compose up -d</code></pre>',
            '<dl><dt>MAE</dt><dd>Average miss.</dd></dl>',
            '<figure><svg><text>drawing</text></svg><button>Play</button><figcaption>Move the slider.</figcaption></figure>',
        ].join(''));
        expect(markdown).toBe([
            '## Title',
            'Some **bold**, *italic* and `code` with a [link](#/learn/mae).',
            '- One\n- Two',
            '1. First',
            '| A | B |\n| --- | --- |\n| 1 | 2 |',
            '```\ndocker compose up -d\n```',
            '**MAE**\n: Average miss.',
            '*Interactive figure in the app. Move the slider.*',
        ].join('\n\n') + '\n');
    });

    it('exports every article with its title and some body text', () => {
        for (const article of getArticlesInOrder()) {
            const markdown = renderArticle(article);
            expect(markdown.startsWith(`${getTopic(article.topic).title()}\n\n# ${article.title()}`), article.id).toBe(true);
            expect(markdown.length, article.id).toBeGreaterThan(500);
        }
    });
});

// `pnpm learn:export` writes every article as Markdown to learn-export/<topic>/<id>.md. Skipped otherwise.
describe.runIf(process.env.LEARN_EXPORT_DIR)('export', () => {
    it('writes the articles as Markdown', () => {
        const dir = process.env.LEARN_EXPORT_DIR as string;
        for (const article of getArticlesInOrder()) {
            mkdirSync(join(dir, article.topic), { recursive: true });
            const header = `<!-- Generated from apps/modeling-app/src/components/Learn by pnpm learn:export. Do not edit. -->\n\n`;
            const markdown = renderArticle(article).replace(/^(.*\n\n# .*\n)/, `$1\n> ${article.summary()}\n`);
            writeFileSync(join(dir, article.topic, `${article.id}.md`), header + markdown);
        }
    });
});
