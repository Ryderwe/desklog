import type { APIRoute } from 'astro';
import { withBase } from '../lib/paths';

export const GET: APIRoute = ({ site, url }) => new Response(
    `User-agent: *\nAllow: /\nSitemap: ${new URL(withBase('sitemap.xml'), site ?? url.origin).href}\n`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
);
