import { getCollection } from 'astro:content';
import { withBase } from './paths';

function readingTime(body: string) {
    const han = body.match(/\p{Script=Han}/gu)?.length ?? 0;
    const words = body.match(/[\p{Script=Latin}\d]+/gu)?.length ?? 0;
    return Math.max(1, Math.ceil(han / 400 + words / 220));
}

export async function getPosts() {
    const entries = await getCollection('posts', ({ data }) => !data.draft);
    return entries
        .sort((first, second) =>
            second.data.date.localeCompare(first.data.date) || first.id.localeCompare(second.id)
        )
        .map(entry => ({
            entry,
            slug: entry.id,
            title: entry.data.title,
            excerpt: entry.data.description,
            date: entry.data.date,
            category: entry.data.category ?? '未分类',
            file: entry.data.filename ?? `${entry.id.toUpperCase()}.TXT`,
            minutes: entry.data.minutes ?? readingTime(entry.body ?? ''),
            permalink: withBase(`posts/${entry.id}/`),
        }));
}

export type Post = Awaited<ReturnType<typeof getPosts>>[number];
