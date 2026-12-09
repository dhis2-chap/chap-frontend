import { useEffect, useRef, type KeyboardEvent } from 'react';
import i18n from '@dhis2/d2-i18n';
import { Button, IconCross24, IconLaunch16 } from '@dhis2/ui';
import { getLearnArticle } from '../registry';
import { getTopic } from '../topics';
import { LearnArticleView } from '../LearnArticleView';
import { useLearnHost } from '../LearnProvider';
import { getLearnPath, scrollToSection } from '../links';
import { isExplanationId } from '../explanations';
import styles from './LearnPanel.module.css';

/**
 * Shows the article the host's panel has open next to the current page, so a user can read about a concept
 * without leaving what they are doing. Mounted once, in the app layout, inside the LearnProvider.
 */
export const LearnPanel = () => {
    const { Link, panel } = useLearnHost();
    const openArticleId = panel?.openArticleId;
    const openSection = panel?.openSection;
    const article = openArticleId ? getLearnArticle(openArticleId) : undefined;
    const panelRef = useRef<HTMLElement>(null);
    const headingRef = useRef<HTMLHeadingElement>(null);
    const bodyRef = useRef<HTMLDivElement>(null);
    // The element that had focus before the panel opened, to give focus back on close.
    const openerRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
        if (!article) return;
        const active = document.activeElement;
        if (active instanceof HTMLElement && !panelRef.current?.contains(active)) openerRef.current = active;
        headingRef.current?.focus();
        scrollToSection(openSection, bodyRef.current);
    }, [article, openSection]);

    if (!article || !panel) return null;

    const close = () => {
        panel.close();
        const opener = openerRef.current;
        openerRef.current = null;
        if (opener?.isConnected) opener.focus();
    };

    // Escape closes the panel only while focus is in it, so Escape in a form on the page keeps working there.
    const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
        if (event.key !== 'Escape') return;
        event.stopPropagation();
        close();
    };

    return (
        <aside
            ref={panelRef}
            className={styles.panel}
            aria-labelledby="learn-panel-title"
            data-test="learn-panel"
            onKeyDown={onKeyDown}
        >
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
