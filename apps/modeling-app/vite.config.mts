import path from 'path';
import { defineConfig } from 'vite';

const viteConfig = defineConfig(async () => {
    const mdx = await import('@mdx-js/rollup');
    const remarkFrontmatter = await import('remark-frontmatter');
    const remarkMdxFrontmatter = await import('remark-mdx-frontmatter');
    const remarkMdxImages = await import('remark-mdx-images');

    return {
        // Prebundle the worker's dependency so the dev server does not reload an evaluation form mid-edit.
        optimizeDeps: { include: ['@zukhruf/random'] },
        plugins: [
            mdx.default({
                providerImportSource: '@mdx-js/react',
                mdExtensions: [],
                mdxExtensions: ['.mdx', '.md'],
                remarkPlugins: [
                    remarkFrontmatter.default,
                    remarkMdxFrontmatter.default,
                    remarkMdxImages.default,
                ],
            }),
        ],
        server: {
            fs: {
                allow: [path.resolve(__dirname, '../..')],
            },
        },
        resolve: {
            alias: {
                '@': path.resolve(__dirname, 'src'),
                '@docs': path.resolve(__dirname, 'docs'),
                '@dhis2-chap/ui': path.resolve(__dirname, '../../packages/ui/src'),
            },
        },
        clearScreen: true,
    };
});

export default viteConfig;
