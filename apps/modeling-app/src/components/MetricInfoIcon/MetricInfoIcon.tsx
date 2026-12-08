import type { MouseEvent } from 'react';
import i18n from '@dhis2/d2-i18n';
import type { MetricInfo } from '@dhis2-chap/ui';
import { IconInfo16, Tooltip } from '@dhis2/ui';
import { getLearnArticle, getMetricArticleId, getMetricDefinitionId, learnDefinitions, useLearnPanel, type LearnArticleId } from '@/components/Learn';
import { getComparisonGuidance, getMetricGuidance } from '../PageContent/EvaluationDetails/EvaluationMetricsWidget/metricCatalog';
import styles from './MetricInfoIcon.module.css';

type Props = {
    /* Partial so other metric catalogs, like the outbreak metrics, can show their descriptions too. */
    metric?: Partial<MetricInfo>;
    /* Name of the reference the scores are compared with; the guidance then explains the comparison instead of the score. */
    comparedWith?: string;
    /* The learning article the icon opens, for metrics the metric id does not lead to, such as the outbreak metrics. */
    learnArticle?: LearnArticleId;
};

export const MetricInfoIcon = ({ metric, comparedWith, learnArticle }: Props) => {
    const { open } = useLearnPanel();
    const definitionId = getMetricDefinitionId(metric?.id);
    // Chap Core's own description comes first: it is configured with the metric. The learning material's definition fills the gap.
    const description = metric?.description?.trim() || (definitionId && learnDefinitions[definitionId].definition());
    const guidance = comparedWith ? getComparisonGuidance(metric, comparedWith) : getMetricGuidance(metric);
    const articleId = learnArticle ?? getMetricArticleId(metric?.id);
    const article = articleId ? getLearnArticle(articleId) : undefined;
    if (!description && !guidance) return null;

    const icon = <IconInfo16 color="var(--colors-grey600)" />;
    const onClick = (event: MouseEvent) => {
        // The icon sits in sortable column headers; reading about the metric should not sort the table too.
        event.stopPropagation();
        if (articleId) open(articleId);
    };

    return (
        <Tooltip
            content={(
                <>
                    {description && <p className={styles.paragraph}>{description}</p>}
                    {guidance && <p className={styles.paragraph}>{guidance}</p>}
                    {article && <p className={styles.paragraph}>{i18n.t('Click to read more')}</p>}
                </>
            )}
        >
            {article ? (
                <button
                    type="button"
                    className={styles.button}
                    onClick={onClick}
                    aria-label={i18n.t('Learn about {{topic}}', { topic: article.title() })}
                    data-test={`metric-learn-link-${article.id}`}
                >
                    {icon}
                </button>
            ) : (
                <span className={styles.icon}>
                    {icon}
                </span>
            )}
        </Tooltip>
    );
};
