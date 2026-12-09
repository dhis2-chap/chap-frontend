/*
 * Turns rendered learning material into Markdown, for reading it outside the app: a review, a docs site or an AI
 * assistant. The TSX files stay the source; nobody edits the Markdown. Needs a DOM (a browser or jsdom).
 *
 * Figures hold the interactive illustrations, so a figure comes out as its caption only. Drawings (svg) and form
 * controls are left out, labels included. Buttons are kept only where their text is content: the steps of a list, and the options of
 * a quiz or a choice.
 */

const SKIP = new Set(['svg', 'input', 'select', 'textarea', 'style', 'script', 'canvas']);

const clean = (text: string) => text.replace(/\s+/g, ' ');

/** Left out of the Markdown: skipped tags, hidden elements, and labels that wrap a form control. */
const isSkipped = (element: Element) => SKIP.has(element.tagName.toLowerCase())
    || element.getAttribute('aria-hidden') === 'true'
    || (element.tagName.toLowerCase() === 'label' && element.querySelector('input, select, textarea') !== null);

const OPTION_GROUPS = ['group', 'radiogroup'];

/** A button whose text is content: a step in a list, or an option of a quiz or a choice. Others are controls. */
const isContentButton = (button: Element) => {
    const parent = button.parentElement;
    return parent?.tagName.toLowerCase() === 'li' || OPTION_GROUPS.includes(parent?.getAttribute('role') ?? '');
};

/** Inline Markdown for an element's children: text, bold, italics, code and links. */
const inline = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) return clean(node.textContent ?? '');
    if (!(node instanceof Element)) return '';
    const tag = node.tagName.toLowerCase();
    if (isSkipped(node)) return '';
    if (tag === 'button' && !isContentButton(node)) return '';
    const inner = Array.from(node.childNodes).map(inline).join('');
    if (!inner.trim()) return tag === 'br' ? '\n' : '';
    switch (tag) {
        case 'strong':
        case 'b':
            return `**${inner.trim()}**`;
        case 'em':
        case 'i':
            return `*${inner.trim()}*`;
        case 'code':
            return `\`${inner.trim()}\``;
        case 'a': {
            const href = node.getAttribute('href');
            return href ? `[${inner.trim()}](${href})` : inner;
        }
        default:
            return inner;
    }
};

const BLOCK_TAGS = new Set([
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'ul', 'ol', 'dl', 'table', 'pre', 'figure', 'figcaption', 'blockquote', 'hr',
]);

const isOptionGroup = (element: Element) => OPTION_GROUPS.includes(element.getAttribute('role') ?? '') &&
    Array.from(element.children).some(child => child.tagName.toLowerCase() === 'button');

const isBlock = (element: Element) => BLOCK_TAGS.has(element.tagName.toLowerCase()) || isOptionGroup(element);

const hasBlockChild = (element: Element): boolean =>
    Array.from(element.children).some(child => isBlock(child) || hasBlockChild(child));

const cell = (element: Element) => inline(element).trim().replace(/\|/g, '\\|');

/** Markdown blocks for an element, each block one string. */
const blocks = (element: Element): string[] => {
    const tag = element.tagName.toLowerCase();
    if (isSkipped(element)) return [];
    if (tag === 'button' && !isContentButton(element)) return [];
    if (isOptionGroup(element)) {
        return [Array.from(element.children)
            .filter(child => child.tagName.toLowerCase() === 'button')
            .map(option => `- ${inline(option).trim()}`)
            .join('\n')];
    }
    const heading = /^h([1-6])$/.exec(tag);
    if (heading) return [`${'#'.repeat(Number(heading[1]))} ${inline(element).trim()}`];
    switch (tag) {
        case 'p':
        case 'figcaption': {
            const text = inline(element).trim();
            if (!text) return [];
            return [tag === 'figcaption' ? `*${text}*` : text];
        }
        case 'figure': {
            const caption = element.querySelector('figcaption');
            const text = caption ? inline(caption).trim() : '';
            return [text ? `*Interactive figure in the app. ${text}*` : '*Interactive figure in the app.*'];
        }
        case 'pre':
            return [`\`\`\`\n${(element.textContent ?? '').replace(/\n+$/, '')}\n\`\`\``];
        case 'hr':
            return ['---'];
        case 'ul':
        case 'ol':
            return [Array.from(element.children)
                .filter(child => child.tagName.toLowerCase() === 'li')
                .map((item, index) => {
                    const marker = tag === 'ol' ? `${index + 1}.` : '-';
                    const body = hasBlockChild(item) ? blocks(item).join('\n\n') : inline(item).trim();
                    return `${marker} ${body.replace(/\n/g, '\n   ')}`;
                })
                .join('\n')];
        case 'dl':
            return Array.from(element.querySelectorAll('dt, dd')).map(child => (child.tagName.toLowerCase() === 'dt'
                ? `**${inline(child).trim()}**`
                : `: ${inline(child).trim()}`))
                .reduce<string[]>((lines, line) => {
                    // Keep a term and its definition together in one block.
                    if (line.startsWith(': ') && lines.length) lines[lines.length - 1] += `\n${line}`;
                    else lines.push(line);
                    return lines;
                }, []);
        case 'table': {
            const rows = Array.from(element.querySelectorAll('tr'));
            if (!rows.length) return [];
            const cells = rows.map(row => Array.from(row.children).map(cell));
            const width = Math.max(...cells.map(row => row.length));
            const line = (row: string[]) => `| ${Array.from({ length: width }, (_, i) => row[i] ?? '').join(' | ')} |`;
            return [[line(cells[0]), line(Array(width).fill('---')), ...cells.slice(1).map(line)].join('\n')];
        }
        default: {
            // A container: its block children in order, and any loose text as a paragraph of its own.
            const result: string[] = [];
            let loose = '';
            const flush = () => {
                if (loose.trim()) result.push(loose.trim());
                loose = '';
            };
            element.childNodes.forEach((child) => {
                if (child instanceof Element && (isBlock(child) || hasBlockChild(child))) {
                    flush();
                    result.push(...blocks(child));
                } else {
                    loose += inline(child);
                }
            });
            flush();
            return result;
        }
    }
};

/** The Markdown for rendered HTML, such as renderToStaticMarkup of an article. */
export const htmlToMarkdown = (html: string): string => {
    // DOMParser builds the tree without running anything in it.
    const root = new DOMParser().parseFromString(html, 'text/html').body;
    return `${blocks(root).join('\n\n').replace(/\n{3,}/g, '\n\n').trim()}\n`;
};
