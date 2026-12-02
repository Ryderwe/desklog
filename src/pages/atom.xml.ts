import type { APIRoute } from 'astro';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { render } from 'astro:content';
import { getPosts } from '../lib/posts';
import { withBase } from '../lib/paths';
import { xml, xmlResponse } from '../lib/xml';
import { theme } from '../theme.config';

export const GET: APIRoute = async ({ site, url }) => {
    const origin = site ?? url.origin;
    const home = xml(new URL(withBase(), origin).href);
    const feed = xml(new URL(withBase('atom.xml'), origin).href);
    const posts = (await getPosts()).slice(0, 20);
    const container = await AstroContainer.create();
    const instant = (post: typeof posts[number]) => new Date(post.publishedAt ?? `${post.date}T00:00:00+08:00`).toISOString();
    const entries = await Promise.all(posts.map(async post => {
        const permalink = xml(new URL(post.permalink, origin).href);
        const { Content } = await render(post.entry);
        const content = await container.renderToString(Content);
        const absoluteContent = content.replace(/\b(href|src)="(\/(?!\/)[^"]*)"/g,
            (_match, attribute, path) => `${attribute}="${new URL(path, origin).href}"`);
        return `<entry>
            <id>${permalink}</id><title>${xml(post.title)}</title>
            <link href="${permalink}"/><published>${instant(post)}</published><updated>${instant(post)}</updated>
            <summary>${xml(post.excerpt)}</summary>
            ${[post.category, ...post.tags].map(tag => `<category term="${xml(tag)}"/>`).join('')}
            <content type="html">${xml(absoluteContent)}</content>
        </entry>`;
    }));
    return xmlResponse(`<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="${xml(theme.language)}">
        <id>${home}</id><title>${xml(theme.name)}</title><subtitle>${xml(theme.description)}</subtitle>
        <link rel="self" href="${feed}"/><link href="${home}"/>
        <updated>${posts.length ? instant(posts[0]) : '1970-01-01T00:00:00Z'}</updated>
        <author><name>${xml(theme.author)}</name></author>
        ${entries.join('')}
    </feed>`, 'application/atom+xml');
};
