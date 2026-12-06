import { useState } from 'react';
import { Link } from 'react-router-dom';
import i18n from '@dhis2/d2-i18n';
import { InputField } from '@dhis2/ui';
import { guides } from '@docs/index';
import { LEARN_TOPICS } from '@/components/Learn/topics';
import { getArticlesByTopic, searchArticles } from '@/components/Learn/registry';
import type { LearnArticle } from '@/components/Learn/types';
import { LearnLayout } from './LearnLayout';
import styles from './LearnPage.module.css';

const ArticleCard = ({ article }: { article: LearnArticle }) => (
    <li>
        <Link className={styles.card} to={`/learn/${article.id}`}>
            <span className={styles.cardTitle}>{article.title()}</span>
            <span className={styles.cardSummary}>{article.summary()}</span>
        </Link>
    </li>
);

export const LearnIndexPage = () => {
    const [query, setQuery] = useState('');
    const results = searchArticles(query);
    const howToGuides = [...guides].sort((a, b) => a.order - b.order);

    return (
        <LearnLayout>
            <header className={styles.intro}>
                <h1 className={styles.pageTitle}>{i18n.t('Learn')}</h1>
                <p className={styles.introText}>
                    {i18n.t('Short explanations of the ideas behind the Modeling App, such as how models are evaluated, what the scores mean and how forecasts become signals. Look for the question mark links across the app to open an article next to the page you are on.')}
                </p>
                <div className={styles.search}>
                    <InputField
                        type="search"
                        label={i18n.t('Search the learning material')}
                        placeholder={i18n.t('For example backtest, CRPS or threshold')}
                        value={query}
                        onChange={({ value }) => setQuery(value ?? '')}
                        dataTest="learn-search"
                    />
                </div>
            </header>

            {query.trim() ? (
                <section className={styles.topicSection} aria-live="polite">
                    <h2 className={styles.topicTitle}>
                        {i18n.t('{{count}} article found', {
                            count: results.length,
                            defaultValue: '{{count}} article found',
                            defaultValue_plural: '{{count}} articles found',
                        })}
                    </h2>
                    <ul className={styles.cards}>
                        {results.map(article => <ArticleCard key={article.id} article={article} />)}
                    </ul>
                </section>
            ) : (
                <>
                    {LEARN_TOPICS.map(topic => (
                        <section key={topic.id} className={styles.topicSection}>
                            <h2 className={styles.topicTitle}>{topic.title()}</h2>
                            <p className={styles.topicDescription}>{topic.description()}</p>
                            <ul className={styles.cards}>
                                {getArticlesByTopic(topic.id).map(article => <ArticleCard key={article.id} article={article} />)}
                            </ul>
                        </section>
                    ))}
                    <section className={styles.topicSection}>
                        <h2 className={styles.topicTitle}>{i18n.t('Step-by-step guides')}</h2>
                        <p className={styles.topicDescription}>{i18n.t('Screen by screen instructions for common tasks, in English.')}</p>
                        <ul className={styles.guideList}>
                            {howToGuides.map(guide => (
                                <li key={guide.slug}>
                                    <Link className={styles.guideLink} to={`/guides/${guide.slug}`}>{guide.title}</Link>
                                </li>
                            ))}
                        </ul>
                    </section>
                </>
            )}
        </LearnLayout>
    );
};
