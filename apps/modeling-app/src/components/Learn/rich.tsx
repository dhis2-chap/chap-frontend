import { Fragment, type ReactNode } from 'react';

type TagRenderer = (children: ReactNode) => ReactNode;

const DEFAULT_TAGS: Record<string, TagRenderer> = {
    b: children => <strong>{children}</strong>,
    i: children => <em>{children}</em>,
    code: children => <code>{children}</code>,
};

const TAG = /<([a-zA-Z][\w-]*)>([\s\S]*?)<\/\1>/g;

/**
 * Turns markup inside a translated sentence into React elements, so a sentence stays one string for translators.
 * <b>, <i> and <code> work everywhere; other tags are given as renderers, for example links:
 *
 *   rich(i18n.t('Read the <crps>CRPS</crps> article.'), { crps: c => <ArticleLink to="crps">{c}</ArticleLink> })
 *
 * Tags do not nest. An unknown tag is shown as its inner text.
 */
export const rich = (text: string, tags: Record<string, TagRenderer> = {}): ReactNode => {
    const renderers = { ...DEFAULT_TAGS, ...tags };
    const parts: ReactNode[] = [];
    let last = 0;
    let index = 0;
    for (const match of text.matchAll(TAG)) {
        const [whole, name, inner] = match;
        const start = match.index ?? 0;
        if (start > last) parts.push(text.slice(last, start));
        const render = renderers[name];
        parts.push(<Fragment key={index++}>{render ? render(inner) : inner}</Fragment>);
        last = start + whole.length;
    }
    if (last < text.length) parts.push(text.slice(last));
    return parts.length === 1 ? parts[0] : <>{parts}</>;
};
