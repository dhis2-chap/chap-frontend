import { describe, expect, it } from 'vitest';
import { getLearnPath, getSectionAnchor } from './links';

describe('learn links', () => {
    it('points at an article, or at one section of it', () => {
        expect(getLearnPath('install-a-model')).toBe('/learn/install-a-model');
        expect(getLearnPath('install-a-model', 'install-a-model/troubleshooting'))
            .toBe('/learn/install-a-model?learnSection=install-a-model%2Ftroubleshooting');
    });

    it('gives every section an element id without slashes', () => {
        expect(getSectionAnchor('install-a-model/troubleshooting')).toBe('learn-install-a-model--troubleshooting');
    });
});
