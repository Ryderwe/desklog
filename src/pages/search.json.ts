import type { APIRoute } from 'astro';
import { getPosts } from '../lib/posts';

export const GET: APIRoute = async () => Response.json(Object.fromEntries(
    (await getPosts()).map(post => [post.slug, post.entry.body ?? ''])
));
