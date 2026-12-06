import i18n from '@dhis2/d2-i18n';
import { ArticleLink, ExternalLink } from '../blocks';
import { rich } from '../rich';
import { getLearnArticle } from '../registry';
import { getTopic } from '../topics';
import { LearnDisplayContext, type LearnDisplay } from '../LearnPanel/useLearnPanel';
import type { LearnArticle } from '../types';
import styles from './LearnArticleView.module.css';

export const LEARNING_MATERIAL_URL = 'https://github.com/dhis2-chap/learning-material';

type Props = {
    article: LearnArticle;
    display: LearnDisplay;
    /** The panel shows the title in its own header. */
    hideTitle?: boolean;
};

/** One learning article: title, body, related articles and the credit line. Used by the learn page and the side panel. */
export const LearnArticleView = ({ article, display, hideTitle = false }: Props) => {
    const { Content } = article;
    const related = (article.related ?? [])
        .map(id => getLearnArticle(id))
        .filter((item): item is LearnArticle => !!item);

    return (
        <LearnDisplayContext.Provider value={display}>
            <article className={styles.article} data-test="learn-article">
                {!hideTitle && (
                    <header className={styles.header}>
                        <p className={styles.topic}>{getTopic(article.topic).title()}</p>
                        <h1 className={styles.title}>{article.title()}</h1>
                    </header>
                )}
                <Content />
                {related.length > 0 && (
                    <nav className={styles.related} aria-label={i18n.t('Related articles')}>
                        <h2 className={styles.relatedTitle}>{i18n.t('Read next')}</h2>
                        <ul className={styles.relatedList}>
                            {related.map(item => (
                                <li key={item.id}>
                                    <ArticleLink to={item.id}>{item.title()}</ArticleLink>
                                    <span className={styles.relatedSummary}>{item.summary()}</span>
                                </li>
                            ))}
                        </ul>
                    </nav>
                )}
                <p className={styles.credit}>
                    {rich(
                        i18n.t('Parts of this text are adapted from the <link>Chap learning material</link> (CC BY 4.0).'),
                        { link: children => <ExternalLink href={LEARNING_MATERIAL_URL}>{children}</ExternalLink> },
                    )}
                </p>
            </article>
        </LearnDisplayContext.Provider>
    );
};
