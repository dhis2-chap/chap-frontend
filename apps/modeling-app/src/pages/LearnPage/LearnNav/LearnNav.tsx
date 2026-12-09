import { NavLink } from 'react-router-dom';
import i18n from '@dhis2/d2-i18n';
import cx from 'classnames';
import { LEARN_TOPICS } from '@/components/Learn/topics';
import { getArticlesByTopic } from '@/components/Learn/registry';
import styles from './LearnNav.module.css';

const navLinkClass = ({ isActive }: { isActive: boolean }) => cx(styles.link, { [styles.active]: isActive });

/** The table of contents beside every learn page. */
export const LearnNav = () => (
    <nav className={styles.nav} aria-label={i18n.t('Learning material')}>
        <ul className={styles.list}>
            <li><NavLink end className={navLinkClass} to="/learn">{i18n.t('Overview')}</NavLink></li>
            <li><NavLink className={navLinkClass} to="/learn/glossary">{i18n.t('Glossary')}</NavLink></li>
        </ul>
        {LEARN_TOPICS.map(topic => (
            <div key={topic.id} className={styles.topic}>
                <p className={styles.topicTitle}>{topic.title()}</p>
                <ul className={styles.list}>
                    {getArticlesByTopic(topic.id).map(article => (
                        <li key={article.id}>
                            <NavLink className={navLinkClass} to={`/learn/${article.id}`}>{article.title()}</NavLink>
                        </li>
                    ))}
                </ul>
            </div>
        ))}
    </nav>
);
