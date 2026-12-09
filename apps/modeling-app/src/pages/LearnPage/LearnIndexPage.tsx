import { useState } from 'react';
import { Link } from 'react-router-dom';
import i18n from '@dhis2/d2-i18n';
import { InputField } from '@dhis2/ui';
import { guides } from '@docs/index';
import { LEARN_TOPICS } from '@/components/Learn/topics';
import { getArticlesByTopic, searchArticles, type SearchResult } from '@/components/Learn/registry';
import { getLearnPath, learnExplanations } from '@/components/Learn';
import { LearnLayout } from './LearnLayout';
import styles from './LearnPage.module.css';

/** An article, or one section of it found by search, which opens the article at that section. */
const ResultCard = ({ article, section }: SearchResult) => (
    <li>
        <Link className={styles.card} to={getLearnPath(article.id, section)}>
            <span className={styles.cardTitle}>{section ? learnExplanations[section].title() : article.title()}</span>
            <span className={styles.cardSummary}>
                {section ? i18n.t('A section of {{article}}', { article: article.title() }) : article.summary()}
            </span>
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
                        {i18n.t('{{count}} result found', {
                            count: results.length,
                            defaultValue: '{{count}} result found',
                            defaultValue_plural: '{{count}} results found',
                        })}
                    </h2>
                    <ul className={styles.cards}>
                        {results.map(result => (
                            <ResultCard key={`${result.article.id}-${result.section ?? ''}`} {...result} />
                        ))}
                    </ul>
                </section>
            ) : (
                <>
                    {LEARN_TOPICS.map(topic => (
                        <section key={topic.id} className={styles.topicSection}>
                            <h2 className={styles.topicTitle}>{topic.title()}</h2>
                            <p className={styles.topicDescription}>{topic.description()}</p>
                            <ul className={styles.cards}>
                                {getArticlesByTopic(topic.id).map(article => <ResultCard key={article.id} article={article} />)}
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
