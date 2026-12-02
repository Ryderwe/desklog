import type { APIRoute } from 'astro';
import { getPosts } from '../lib/posts';
import { withBase } from '../lib/paths';
import { categoryPath, tagPath } from '../lib/taxonomy';
import { xml, xmlResponse } from '../lib/xml';

export const GET: APIRoute = async ({ site, url }) => {
    const posts = await getPosts();
    const paths = new Set([
        ...['', 'desktop/', 'posts/', 'archives/', 'tags/', 'about/', 'moments/', 'projects/', 'friends/', 'guestbook/'].map(withBase),
        ...posts.flatMap(post => [post.permalink, categoryPath(post.category), ...post.tags.map(tagPath)]),
    ]);
    return xmlResponse(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[...paths].map(path =>
        `<url><loc>${xml(new URL(path, site ?? url.origin).href)}</loc></url>`).join('')}</urlset>`);
};
