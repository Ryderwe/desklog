import type { APIRoute } from 'astro';
import { withBase } from '../lib/paths';
import { theme } from '../theme.config';

export const GET: APIRoute = () => Response.json({
    name: theme.name,
    short_name: theme.name,
    description: theme.description,
    lang: theme.language,
    start_url: withBase(),
    scope: withBase(),
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#ffffff',
    theme_color: '#183461',
    icons: [
        { src: withBase('images/icon-192.png'), sizes: '192x192', type: 'image/png' },
        { src: withBase('images/icon-512.png'), sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
    ],
});
