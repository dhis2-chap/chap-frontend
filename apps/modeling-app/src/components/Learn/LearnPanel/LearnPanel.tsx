import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import i18n from '@dhis2/d2-i18n';
import { Button, IconCross24, IconLaunch16 } from '@dhis2/ui';
import { getLearnArticle } from '../registry';
import { getTopic } from '../topics';
import { LearnArticleView } from '../LearnArticleView';
import { useLearnPanel } from './useLearnPanel';
import { getLearnPath, scrollToSection } from '../links';
import { isExplanationId } from '../explanations';
import styles from './LearnPanel.module.css';

/**
 * Shows the article named in the ?learn= search parameter next to the current page, so a user can read about a concept
 * without leaving what they are doing. Mounted once, in the app layout.
 */
export const LearnPanel = () => {
    const { openArticleId, openSection, close } = useLearnPanel();
    const article = openArticleId ? getLearnArticle(openArticleId) : undefined;
    const headingRef = useRef<HTMLHeadingElement>(null);
    const bodyRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!article) return;
        headingRef.current?.focus();
        scrollToSection(openSection, bodyRef.current);
    }, [article, openSection]);

    useEffect(() => {
        if (!article) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') close();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [article, close]);

    if (!article) return null;

    return (
        <aside className={styles.panel} aria-labelledby="learn-panel-title" data-test="learn-panel">
            <header className={styles.header}>
                <div className={styles.headings}>
                    <p className={styles.topic}>{getTopic(article.topic).title()}</p>
                    <h2 id="learn-panel-title" ref={headingRef} tabIndex={-1} className={styles.title}>
                        {article.title()}
                    </h2>
                </div>
                <Button
                    small
                    secondary
                    icon={<IconCross24 />}
                    onClick={close}
                    aria-label={i18n.t('Close')}
                    dataTest="learn-panel-close"
                />
            </header>
            <div className={styles.toolbar}>
                <Link
                    className={styles.toolbarLink}
                    to={getLearnPath(article.id, openSection && isExplanationId(openSection) ? openSection : undefined)}
                >
                    <IconLaunch16 />
                    {i18n.t('Open as a page')}
                </Link>
                <Link className={styles.toolbarLink} to="/learn">
                    {i18n.t('All learning material')}
                </Link>
            </div>
            <div ref={bodyRef} className={styles.body}>
                <LearnArticleView article={article} display="panel" hideTitle />
            </div>
        </aside>
    );
};
