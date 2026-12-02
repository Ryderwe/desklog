import type { APIRoute } from 'astro';
import { getPosts } from '../lib/posts';
import { xml, xmlResponse } from '../lib/xml';

export const GET: APIRoute = async () => {
    const posts = await getPosts();
    return xmlResponse(`<search>${posts.map(post => `<entry>
        <title>${xml(post.title)}</title><url>${xml(post.permalink)}</url>
        <content>${xml(post.entry.body ?? '')}</content>
    </entry>`).join('')}</search>`);
};
