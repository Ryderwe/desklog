import { defineConfig } from 'astro/config';
import { rehypeLegacyContent } from './src/lib/legacy-content.mjs';

const base = process.env.ASTRO_BASE || '/';

export default defineConfig({
    site: process.env.ASTRO_SITE || 'https://ryderwe.github.io',
    base,
    output: 'static',
    trailingSlash: 'always',
    publicDir: 'static',
    markdown: {
        shikiConfig: { theme: 'github-light' },
        rehypePlugins: [[rehypeLegacyContent, { base }]],
    },
});
