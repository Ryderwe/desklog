import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { withBase } from '../lib/paths';
import { getPosts } from '../lib/posts';
import { theme } from '../theme.config';

export const GET: APIRoute = async ({ site, url }) => rss({
    site: new URL(withBase(), site ?? url.origin),
    title: theme.title,
    description: theme.description,
    customData: `<language>${theme.language}</language>`,
    trailingSlash: true,
    items: (await getPosts()).map(post => ({
        title: post.title,
        description: post.excerpt,
        pubDate: new Date(post.publishedAt ?? `${post.date}T00:00:00+08:00`),
        categories: [post.category, ...post.tags],
        link: post.permalink,
    })),
});
