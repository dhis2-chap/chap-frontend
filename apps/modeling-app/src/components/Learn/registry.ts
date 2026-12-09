import { learnArticles } from './articles';
import { LEARN_TOPICS } from './topics';
import {
    isDefinitionId,
    learnDefinitions,
    learnExplanations,
    type Definition,
    type DefinitionId,
    type ExplanationId,
} from './explanations';
import { type LearnArticle, type LearnArticleId, type LearnTopicId } from './types';

const byId = new Map<string, LearnArticle>(learnArticles.map(article => [article.id, article]));

export { isLearnArticleId } from './types';

export const getLearnArticle = (id: string): LearnArticle | undefined => byId.get(id);

export const getArticlesByTopic = (topic: LearnTopicId): LearnArticle[] =>
    learnArticles.filter(article => article.topic === topic).sort((a, b) => a.order - b.order);

/** All articles in reading order: topic by topic, then by order within the topic. */
export const getArticlesInOrder = (): LearnArticle[] =>
    LEARN_TOPICS.flatMap(topic => getArticlesByTopic(topic.id));

export const getNeighbours = (id: LearnArticleId) => {
    const ordered = getArticlesInOrder();
    const index = ordered.findIndex(article => article.id === id);
    return {
        previous: index > 0 ? ordered[index - 1] : undefined,
        next: index >= 0 && index < ordered.length - 1 ? ordered[index + 1] : undefined,
    };
};

const allDefinitions: Definition[] = Object.values(learnDefinitions);

/** The terms an article defines, from the definitions in explanations/. */
export const getArticleDefinitions = (id: LearnArticleId): Definition[] =>
    allDefinitions.filter(definition => definition.article === id);

export type GlossaryEntry = Pick<Definition, 'term' | 'definition'> & { articleId: LearnArticleId };

export const getGlossary = (): GlossaryEntry[] =>
    allDefinitions
        .map(({ term, definition, article }) => ({ term, definition, articleId: article }))
        .sort((a, b) => a.term().localeCompare(b.term()));

const normalise = (text: string) => text.toLocaleLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');

export type SearchResult = {
    article: LearnArticle;
    /** Set when the hit is one section of the article, found by its title. */
    section?: ExplanationId;
};

const sectionsOf = (articleId: LearnArticleId) =>
    (Object.keys(learnExplanations) as ExplanationId[]).filter(id => id.startsWith(`${articleId}/`));

/**
 * Articles whose title, summary, keywords or glossary terms contain every word of the query, and sections whose title
 * contains every word. Results whose own title holds more of the words come first.
 */
export const searchArticles = (query: string): SearchResult[] => {
    const words = normalise(query).split(/\s+/).filter(Boolean);
    if (words.length === 0) return [];
    const titleScore = (title: string) => words.filter(word => normalise(title).includes(word)).length;
    const scored = getArticlesInOrder().flatMap((article) => {
        const haystack = normalise([
            article.title(),
            article.summary(),
            ...(article.keywords?.() ?? []),
            ...getArticleDefinitions(article.id).flatMap(definition => [definition.term(), definition.definition()]),
        ].join(' '));
        const articleHit = words.every(word => haystack.includes(word))
            ? [{ result: { article }, score: titleScore(article.title()) }]
            : [];
        const sectionHits = sectionsOf(article.id).flatMap((section) => {
            const score = titleScore(learnExplanations[section].title());
            return score === words.length ? [{ result: { article, section }, score }] : [];
        });
        return [...articleHit, ...sectionHits];
    });
    return scored
        .sort((a, b) => b.score - a.score)
        .map(({ result }) => result);
};

/** The article that explains a Chap Core metric, by the metric's id (such as crps_log1p or coverage_10_90). */
export const getMetricArticleId = (metricId: string | undefined): LearnArticleId | undefined => {
    if (!metricId) return undefined;
    const id = metricId.toLowerCase();
    if (id.startsWith('crps')) return 'crps';
    if (id.startsWith('winkler')) return 'winkler-score';
    if (id.startsWith('coverage')) return 'coverage';
    if (id.startsWith('mape')) return 'mape';
    if (id.startsWith('rmse')) return 'rmse';
    if (id.startsWith('mae')) return 'mae';
    if (id.includes('ratio_above_truth') || id.includes('sample_bias')) return 'sample-bias';
    if (id.includes('rank')) return 'org-unit-ranking';
    return undefined;
};

/**
 * The definition of a Chap Core metric, by the metric's id, for tooltips that need one sentence instead of an article.
 * Metric articles define their metric under the article's id (crps, mae, coverage and so on).
 */
export const getMetricDefinitionId = (metricId: string | undefined): DefinitionId | undefined => {
    if (!metricId) return undefined;
    // Outbreak metrics are defined under their Chap Core id in kebab case, such as balanced-accuracy.
    const kebab = metricId.toLowerCase().replace(/_/g, '-');
    if (isDefinitionId(kebab)) return kebab;
    const articleId = getMetricArticleId(metricId);
    return articleId && isDefinitionId(articleId) ? articleId : undefined;
};
