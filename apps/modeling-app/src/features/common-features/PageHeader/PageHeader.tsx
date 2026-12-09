import styles from './PageHeader.module.css';
import i18n from '@dhis2/d2-i18n';
import { Link } from 'react-router-dom';
import { Button, IconAdd16 } from '@dhis2/ui';
import { LearnLink, type LearnArticleId } from '@/components/Learn';

interface PageHeaderProps {
    pageTitle: string;
    pageDescription?: string;
    guideSlug?: string;
    /** A learning article about the concept on this page, opened in the side panel. */
    learnArticle?: LearnArticleId;
    /** Text for the learning link; defaults to the article title. */
    learnLabel?: string;
    setDrawerOpen?: (isOpen: boolean) => void;
    setDrawerOpenText?: string;
}

export const PageHeader = ({
    pageTitle,
    pageDescription,
    guideSlug,
    learnArticle,
    learnLabel,
    setDrawerOpen,
    setDrawerOpenText,
}: PageHeaderProps) => {
    return (
        <div className={styles.pageHeader}>
            <div>
                <h2>{pageTitle}</h2>
                <p className={styles.pageDescription}>
                    {pageDescription}
                    {guideSlug && (
                        <>
                            {' '}
                            <Link className={styles.guideLink} to={`/guides/${guideSlug}`}>{i18n.t('Read the guide')}</Link>
                        </>
                    )}
                    {learnArticle && (
                        <>
                            {' '}
                            <LearnLink article={learnArticle} label={learnLabel} />
                        </>
                    )}
                </p>
            </div>
            {setDrawerOpen && setDrawerOpenText && (
                <Button
                    onClick={() => setDrawerOpen(true)}
                    icon={<IconAdd16 />}
                    primary
                >
                    {setDrawerOpenText}
                </Button>
            )}
        </div>
    );
};
