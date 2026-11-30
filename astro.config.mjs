import { defineConfig } from 'astro/config';

export default defineConfig({
    site: process.env.ASTRO_SITE || 'https://ryderwe.github.io',
    base: process.env.ASTRO_BASE || '/',
    output: 'static',
    trailingSlash: 'always',
    publicDir: 'static',
    markdown: {
        shikiConfig: { theme: 'github-light' },
    },
});
