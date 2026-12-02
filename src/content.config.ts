import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
    loader: glob({
        pattern: '*.md',
        base: './src/content/posts',
        generateId: ({ entry }) => {
            const slug = entry.replace(/\.md$/, '');
            if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
                throw new Error(`文章文件名须使用小写英文字母、数字和连字符：${entry}`);
            }
            return slug;
        },
    }),
    schema: z.object({
        title: z.string().trim().min(1),
        description: z.string().trim().min(1),
        date: z.iso.date(),
        publishedAt: z.iso.datetime({ offset: true }).optional(),
        category: z.string().trim().min(1).optional(),
        tags: z.array(z.string().trim().min(1)).default([]),
        legacySlug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/i).optional(),
        commentPath: z.string().regex(/^\/posts\/[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
        filename: z.string().trim().min(1).optional(),
        minutes: z.number().int().positive().optional(),
        draft: z.boolean().default(false),
        sample: z.boolean().default(false),
    }),
});

const sitePages = defineCollection({
    loader: glob({
        pattern: '*.md',
        base: './src/content/pages',
    }),
    schema: z.object({ title: z.string().min(1) }),
});

export const collections = { posts, sitePages };
