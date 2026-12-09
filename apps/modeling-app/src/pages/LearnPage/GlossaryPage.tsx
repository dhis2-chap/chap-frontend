import { Link } from 'react-router-dom';
import i18n from '@dhis2/d2-i18n';
import { getGlossary, getLearnArticle } from '@/components/Learn/registry';
import { LearnLayout } from './LearnLayout';
import styles from './LearnPage.module.css';

export const GlossaryPage = () => {
    const entries = getGlossary();

    return (
        <LearnLayout>
            <h1 className={styles.pageTitle}>{i18n.t('Glossary')}</h1>
            <p className={styles.introText}>
                {i18n.t('The words used in the Modeling App and in Chap, in short. Each term links to the article that explains it.')}
            </p>
            <dl className={styles.glossary}>
                {entries.map(entry => (
                    <div key={`${entry.articleId}-${entry.term()}`} className={styles.glossaryRow}>
                        <dt>{entry.term()}</dt>
                        <dd>
                            {entry.definition()}
                            {' '}
                            <Link className={styles.guideLink} to={`/learn/${entry.articleId}`}>
                                {getLearnArticle(entry.articleId)?.title()}
                            </Link>
                        </dd>
                    </div>
                ))}
            </dl>
        </LearnLayout>
    );
};
