// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { learnArticles } from './articles';
import { getArticlesInOrder, getGlossary, getMetricArticleId, getNeighbours, searchArticles } from './registry';
import { LEARN_TOPICS } from './topics';
import { LEARN_ARTICLE_IDS, isLearnArticleId } from './types';

// The real package entry imports locale files that only exist after a build.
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
        expect(results[0]?.id).toBe('mae');
        expect(searchArticles('   ')).toEqual([]);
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
});
