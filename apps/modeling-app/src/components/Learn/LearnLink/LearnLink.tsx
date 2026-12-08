import type { MouseEvent } from 'react';
import i18n from '@dhis2/d2-i18n';
import cx from 'classnames';
import { IconQuestion16, Tooltip } from '@dhis2/ui';
import { getLearnArticle } from '../registry';
import { useLearnPanel } from '../LearnPanel/useLearnPanel';
import type { LearnArticleId } from '../types';
import type { ExplanationId } from '../explanations';
import styles from './LearnLink.module.css';

type Props = {
    article: LearnArticleId;
    /** Opens the article at this section, such as 'install-a-model/troubleshooting'. */
    section?: ExplanationId;
    /** Link text. Defaults to the article title. Ignored by the icon variant. */
    label?: string;
    /** 'link' shows a question icon and text; 'icon' shows only the icon, with the article title and summary on hover. */
    variant?: 'link' | 'icon';
    className?: string;
};

/** Opens a learning article in the side panel, next to the page the user is on. */
export const LearnLink = ({ article: articleId, section, label, variant = 'link', className }: Props) => {
    const { open } = useLearnPanel();
    const article = getLearnArticle(articleId);
    if (!article) return null;

    const onClick = (event: MouseEvent) => {
        // Learn links sit inside tables and clickable cards; opening the article should not trigger those too.
        event.stopPropagation();
        open(articleId, section);
    };

    if (variant === 'icon') {
        return (
            <Tooltip
                content={(
                    <span className={styles.tooltip}>
                        <strong>{article.title()}</strong>
                        <span>{article.summary()}</span>
                        <span className={styles.tooltipHint}>{i18n.t('Click to read more')}</span>
                    </span>
                )}
            >
                <button
                    type="button"
                    className={cx(styles.iconButton, className)}
                    onClick={onClick}
                    aria-label={i18n.t('Learn about {{topic}}', { topic: article.title() })}
                    data-test={`learn-link-${articleId}`}
                >
                    <IconQuestion16 />
                </button>
            </Tooltip>
        );
    }

    return (
        <button
            type="button"
            className={cx(styles.link, className)}
            onClick={onClick}
            data-test={`learn-link-${articleId}`}
        >
            <IconQuestion16 />
            <span>{label ?? article.title()}</span>
        </button>
    );
};
