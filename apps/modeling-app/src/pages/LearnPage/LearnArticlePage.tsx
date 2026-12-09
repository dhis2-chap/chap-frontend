import { useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import i18n from '@dhis2/d2-i18n';
import { IconArrowLeft16, IconArrowRight16 } from '@dhis2/ui';
import { ID_MAIN_LAYOUT } from '@/components/layout/Layout';
import { LearnArticleView } from '@/components/Learn/LearnArticleView';
import { getLearnArticle, getNeighbours } from '@/components/Learn/registry';
import { LEARN_SECTION_PARAM, scrollToSection } from '@/components/Learn/links';
import { LearnLayout } from './LearnLayout';
import styles from './LearnPage.module.css';

export const LearnArticlePage = () => {
    const { articleId = '' } = useParams<{ articleId: string }>();
    const article = getLearnArticle(articleId);
    const [searchParams] = useSearchParams();
    const section = searchParams.get(LEARN_SECTION_PARAM);

    useEffect(() => {
        scrollToSection(section, document.getElementById(ID_MAIN_LAYOUT));
    }, [articleId, section]);

    if (!article) {
        return (
            <LearnLayout>
                <h1 className={styles.pageTitle}>{i18n.t('Article not found')}</h1>
                <p>
                    <Link className={styles.guideLink} to="/learn">{i18n.t('Back to all learning material')}</Link>
                </p>
            </LearnLayout>
        );
    }

    const { previous, next } = getNeighbours(article.id);

    return (
        <LearnLayout>
            <LearnArticleView article={article} display="page" />
            <nav className={styles.pager} aria-label={i18n.t('Previous and next article')}>
                {previous ? (
                    <Link className={styles.pagerLink} to={`/learn/${previous.id}`}>
                        <span className={styles.pagerLabel}>
                            <IconArrowLeft16 />
                            {i18n.t('Previous')}
                        </span>
                        <span>{previous.title()}</span>
                    </Link>
                ) : <span />}
                {next && (
                    <Link className={`${styles.pagerLink} ${styles.pagerNext}`} to={`/learn/${next.id}`}>
                        <span className={styles.pagerLabel}>
                            {i18n.t('Next')}
                            <IconArrowRight16 />
                        </span>
                        <span>{next.title()}</span>
                    </Link>
                )}
            </nav>
        </LearnLayout>
    );
};
