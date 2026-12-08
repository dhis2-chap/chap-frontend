import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import i18n from '@dhis2/d2-i18n';
import cx from 'classnames';
import { IconInfo16, IconWarning16 } from '@dhis2/ui';
import { useLearnDisplay, useLearnPanel } from '../LearnPanel/useLearnPanel';
import type { LearnArticleId } from '../types';
import type { ExplanationId } from '../explanations';
import { getLearnPath } from '../links';
import styles from './blocks.module.css';

/*
 * The building blocks of a learning article. Articles pass translated text (i18n.t) into these;
 * the blocks hold no text of their own apart from their fixed headings.
 */

export const Lead = ({ children }: { children: ReactNode }) => (
    <p className={styles.lead}>{children}</p>
);

export const Section = ({ title, children }: { title: string; children: ReactNode }) => (
    <section className={styles.section}>
        <h2 className={styles.sectionTitle}>{title}</h2>
        {children}
    </section>
);

export const SubSection = ({ title, children }: { title: string; children: ReactNode }) => (
    <div className={styles.subSection}>
        <h3 className={styles.subSectionTitle}>{title}</h3>
        {children}
    </div>
);

export const P = ({ children }: { children: ReactNode }) => (
    <p className={styles.paragraph}>{children}</p>
);

export const List = ({ items, ordered = false }: { items: ReactNode[]; ordered?: boolean }) => {
    const Tag = ordered ? 'ol' : 'ul';
    return (
        <Tag className={styles.list}>
            {items.map((item, index) => <li key={index}>{item}</li>)}
        </Tag>
    );
};

/** Term and definition pairs, for example the fields of a form. */
export const Terms = ({ items }: { items: { term: ReactNode; definition: ReactNode }[] }) => (
    <dl className={styles.terms}>
        {items.map((item, index) => (
            <div key={index} className={styles.termRow}>
                <dt>{item.term}</dt>
                <dd>{item.definition}</dd>
            </div>
        ))}
    </dl>
);

export const Table = ({ head, rows }: { head: ReactNode[]; rows: ReactNode[][] }) => (
    <div className={styles.tableWrapper}>
        <table className={styles.table}>
            <thead>
                <tr>{head.map((cell, index) => <th key={index}>{cell}</th>)}</tr>
            </thead>
            <tbody>
                {rows.map((row, rowIndex) => (
                    <tr key={rowIndex}>{row.map((cell, index) => <td key={index}>{cell}</td>)}</tr>
                ))}
            </tbody>
        </table>
    </div>
);

/** A calculation or rule written out, such as 1 − score ÷ baseline score. */
export const Formula = ({ children }: { children: ReactNode }) => (
    <div className={styles.formula}>{children}</div>
);

type CalloutKind = 'note' | 'warning';

/** A short aside. Use 'warning' for a common mistake or trap. */
export const Callout = ({ kind = 'note', title, children }: { kind?: CalloutKind; title?: string; children: ReactNode }) => (
    <aside className={cx(styles.callout, styles[kind])}>
        <span className={styles.calloutIcon} aria-hidden="true">
            {kind === 'warning' ? <IconWarning16 /> : <IconInfo16 />}
        </span>
        <div>
            <p className={styles.calloutTitle}>
                {title ?? (kind === 'warning' ? i18n.t('Watch out') : i18n.t('Good to know'))}
            </p>
            {children}
        </div>
    </aside>
);

/** A worked example with numbers. */
export const Example = ({ title, children }: { title?: string; children: ReactNode }) => (
    <div className={styles.example}>
        <p className={styles.exampleTitle}>{title ?? i18n.t('Example')}</p>
        {children}
    </div>
);

/** Where the concept appears in the Modeling App, with links to the pages. */
export const InTheApp = ({ children }: { children: ReactNode }) => (
    <div className={styles.inTheApp}>
        <p className={styles.inTheAppTitle}>{i18n.t('In the Modeling App')}</p>
        {children}
    </div>
);

/** The few things to remember, at the end of an article. */
export const KeyPoints = ({ items }: { items: ReactNode[] }) => (
    <div className={styles.keyPoints}>
        <p className={styles.keyPointsTitle}>{i18n.t('Remember')}</p>
        <ul className={styles.list}>
            {items.map((item, index) => <li key={index}>{item}</li>)}
        </ul>
    </div>
);

/** A frame for an interactive illustration or chart, with a caption that says what to try. */
export const Figure = ({ caption, children }: { caption?: ReactNode; children: ReactNode }) => (
    <figure className={styles.figure}>
        <div className={styles.figureBody}>{children}</div>
        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
    </figure>
);

/** A link to another learning article. It opens in the side panel or as a page, wherever the current one is shown. */
export const ArticleLink = ({ to, section, children }: { to: LearnArticleId; section?: ExplanationId; children: ReactNode }) => {
    const display = useLearnDisplay();
    const { open } = useLearnPanel();
    if (display === 'page') {
        return <Link className={styles.link} to={getLearnPath(to, section)}>{children}</Link>;
    }
    return (
        <button type="button" className={cx(styles.link, styles.linkButton)} onClick={() => open(to, section)}>
            {children}
        </button>
    );
};

/** A link to a page of the Modeling App, such as /evaluate/benchmarks. */
export const AppLink = ({ to, children }: { to: string; children: ReactNode }) => (
    <Link className={styles.link} to={to}>{children}</Link>
);

export const ExternalLink = ({ href, children }: { href: string; children: ReactNode }) => (
    <a className={styles.link} href={href} target="_blank" rel="noopener noreferrer">{children}</a>
);
