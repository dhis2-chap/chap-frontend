import type { ReactNode } from 'react';
import { Tooltip } from '@dhis2/ui';
import type { DefinitionId } from '../explanations';
import { useLearnHost } from '../LearnProvider';
import { ArticleLink } from './blocks';
import styles from './Term.module.css';

/**
 * A word in running text that has a definition. Hover or focus shows the one-sentence definition; clicking opens the
 * article that explains it, like ArticleLink. Use it in rich() tags, such as { baseline: c => <Term id="baseline-model">{c}</Term> }.
 * The definitions come from the LearnProvider; without them the word is shown as it is.
 * The tooltip uses a render prop so it adds no extra tab stop; focus on the link bubbles up to the span and opens it.
 */
export const Term = ({ id, children }: { id: DefinitionId; children: ReactNode }) => {
    const term = useLearnHost().definitions?.[id];
    if (!term) return <>{children}</>;
    return (
        <Tooltip content={term.definition()}>
            {({ ref, onMouseOver, onMouseOut, onFocus, onBlur }) => (
                <span ref={ref} onMouseOver={onMouseOver} onMouseOut={onMouseOut} onFocus={onFocus} onBlur={onBlur}>
                    <ArticleLink to={term.article} className={styles.term}>{children}</ArticleLink>
                </span>
            )}
        </Tooltip>
    );
};
