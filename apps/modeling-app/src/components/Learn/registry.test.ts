// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { learnArticles } from './articles';
import { getArticlesInOrder, getGlossary, getMetricArticleId, getMetricDefinitionId, getNeighbours, searchArticles } from './registry';
import { LEARN_TOPICS } from './topics';
import { LEARN_ARTICLE_IDS, isLearnArticleId } from './types';
import { explanationModules, learnDefinitions, learnExplanations } from './explanations';

// The real package entry pulls in @dhis2/maps-gl, which does not load in Node.
vi.mock('@dhis2-chap/ui', async () => ({
    ...await import('../../../../../packages/ui/src/utils/outbreakAlerts'),
    useChapStatus: vi.fn(),
    useRoute: vi.fn(),
}));

describe('learn registry', () => {
    it('has exactly one article for every id', () => {
        const ids = learnArticles.map(article => article.id);
        expect([...ids].sort()).toEqual([...LEARN_ARTICLE_IDS].sort());
    });

    it('gives every article a known topic, a title and a short summary', () => {
        const topics = new Set(LEARN_TOPICS.map(topic => topic.id));
        for (const article of learnArticles) {
            expect(topics.has(article.topic)).toBe(true);
            expect(article.title().length).toBeGreaterThan(0);
            expect(article.summary().split(/\s+/).length).toBeLessThanOrEqual(30);
        }
    });

    it('links related articles that exist, never to itself', () => {
        for (const article of learnArticles) {
            for (const related of article.related ?? []) {
                expect(isLearnArticleId(related)).toBe(true);
                expect(related).not.toBe(article.id);
            }
        }
    });

    it('orders articles topic by topic, without gaps or duplicates', () => {
        const ordered = getArticlesInOrder();
        expect(ordered).toHaveLength(learnArticles.length);
        expect(getNeighbours(ordered[0].id).previous).toBeUndefined();
        expect(getNeighbours(ordered[1].id).previous?.id).toBe(ordered[0].id);
        expect(getNeighbours(ordered[ordered.length - 1].id).next).toBeUndefined();
    });

    it('collects glossary terms with the article that explains them', () => {
        const glossary = getGlossary();
        expect(glossary.length).toBeGreaterThan(0);
        for (const entry of glossary) {
            expect(isLearnArticleId(entry.articleId)).toBe(true);
            expect(entry.definition().length).toBeGreaterThan(0);
        }
    });

    it('finds articles by title words first', () => {
        const results = searchArticles('mae');
        expect(results[0]?.article.id).toBe('mae');
        expect(searchArticles('   ')).toEqual([]);
    });

    it('finds a section by its title', () => {
        const [first] = searchArticles('does not show up');
        expect(first?.section).toBeDefined();
        expect(first?.section?.startsWith(`${first?.article.id}/`)).toBe(true);
    });

    it('maps Chap Core metric ids to their article', () => {
        expect(getMetricArticleId('crps_log1p')).toBe('crps');
        expect(getMetricArticleId('winkler_score_25_75_log1p')).toBe('winkler-score');
        expect(getMetricArticleId('coverage_10_90')).toBe('coverage');
        expect(getMetricArticleId('ratio_above_truth')).toBe('sample-bias');
        expect(getMetricArticleId('org_unit_ranking')).toBe('org-unit-ranking');
        expect(getMetricArticleId('mae')).toBe('mae');
        expect(getMetricArticleId('example_metric')).toBeUndefined();
        expect(getMetricArticleId(undefined)).toBeUndefined();
    });

    it('keeps explanation and definition ids unique across articles', () => {
        const explanationIds = explanationModules.flatMap(module => Object.keys(module.explanations));
        const definitionIds = explanationModules.flatMap(module => Object.keys(module.definitions));
        expect(explanationIds).toHaveLength(new Set(explanationIds).size);
        expect(definitionIds).toHaveLength(new Set(definitionIds).size);
    });

    it('names every explanation after an article and gives it a title', () => {
        for (const [id, explanation] of Object.entries(learnExplanations)) {
            expect(isLearnArticleId(id.split('/')[0])).toBe(true);
            expect(explanation.title().length).toBeGreaterThan(0);
        }
    });

    it('defines every term in one sentence, linked to an article', () => {
        for (const definition of Object.values(learnDefinitions)) {
            expect(isLearnArticleId(definition.article)).toBe(true);
            expect(definition.term().length).toBeGreaterThan(0);
            expect(definition.definition().split(/\s+/).length).toBeLessThanOrEqual(40);
        }
    });

    it('finds the definition of a metric by its Chap Core id', () => {
        expect(getMetricDefinitionId('mae')).toBe('mae');
        expect(getMetricDefinitionId('crps_log1p')).toBe('crps');
        expect(getMetricDefinitionId('coverage_10_90')).toBe('coverage');
        expect(getMetricDefinitionId('balanced_accuracy')).toBe('balanced-accuracy');
        expect(getMetricDefinitionId('unknown_metric')).toBeUndefined();
    });
});
