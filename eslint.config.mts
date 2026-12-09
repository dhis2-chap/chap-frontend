import globals from 'globals';
import tseslint from 'typescript-eslint';
import pluginReact from 'eslint-plugin-react';
import { defineConfig } from 'eslint/config';
import js from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';

export default defineConfig([
    {
        ignores: [
            '**/node_modules/**',
            '**/build/**',
            '**/.d2/**',
            'dist/**',
            '.turbo/**',
            '.eslintcache/**',
            '**/ui/src/httpfunctions/**',
            '**/*.{js,jsx,mjs}',
        ],
    },
    js.configs.recommended,
    stylistic.configs.customize({
        indent: 4,
        quotes: 'single',
        semi: true,
        jsx: true,
        braceStyle: '1tbs',
    }),
    {
        rules: {
            '@stylistic/operator-linebreak': ['error', 'before', { overrides: { '=': 'after', '&&': 'after' } }],
            '@stylistic/multiline-ternary': 'off',
            '@stylistic/padding-line-between-statements': [
                'error',
                { blankLine: 'never', prev: 'import', next: 'import' },
            ],
        },
    },
    {
        files: ['**/*.{ts,tsx,mts,cts}'],
        languageOptions: {
            globals: globals.browser,
        },
    },
    ...tseslint.configs.recommended,
    pluginReact.configs.flat.recommended,
    pluginReact.configs.flat['jsx-runtime'],
    {
        files: ['**/*.{ts,tsx}'],
        settings: {
            react: {
                version: '18.3.1',
            },
        },
    },
    {
        rules: {
            '@typescript-eslint/no-explicit-any': 'off',
            'indent': 'off',
            'react/prop-types': 'off',
        },
    },
    {
        // The learning material's blocks and illustrations must work in other apps (see components/Learn/README.md).
        files: ['**/components/Learn/**/*.{ts,tsx}'],
        ignores: ['**/*.test.ts', '**/*.test.tsx', '**/components/Learn/explanations/**', '**/components/Learn/articles/**'],
        rules: {
            'no-restricted-imports': ['error', {
                patterns: [{
                    group: ['@/*', '@docs/*', '@dhis2-chap/*', 'react-router', 'react-router-dom'],
                    message: 'Learn blocks must work in other apps. Pass app things in through LearnProvider or props.',
                }],
            }],
        },
    },
    {
        // The app imports Learn only through the @ alias. During d2-app-scripts start, relative imports load from the
        // .d2 shell copy and @ imports from src, so mixing them loads LearnProvider twice and the side panel never opens.
        files: ['apps/modeling-app/src/**/*.{ts,tsx}'],
        ignores: ['apps/modeling-app/src/components/Learn/**'],
        rules: {
            'no-restricted-imports': ['error', {
                patterns: [{
                    regex: '^\\.{1,2}/(.+/)?Learn(/.*)?$',
                    message: 'Import Learn as @/components/Learn, so the app loads one copy of its context.',
                }],
            }],
        },
    },
    {
        // Text in the learning material goes through i18n.t; a bare string in JSX is easy to miss.
        // Untranslated text, such as a command or an arrow, is written as {'…'}, so braces around it are allowed.
        files: ['**/components/Learn/**/*.tsx'],
        rules: {
            'react/jsx-no-literals': ['error', { noStrings: false, ignoreProps: true }],
            '@stylistic/jsx-curly-brace-presence': ['error', { propElementValues: 'always', children: 'ignore' }],
        },
    },
]);
