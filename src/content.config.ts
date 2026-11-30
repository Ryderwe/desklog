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
        category: z.string().trim().min(1).optional(),
        filename: z.string().trim().min(1).optional(),
        minutes: z.number().int().positive().optional(),
        draft: z.boolean().default(false),
    }),
});

export const collections = { posts };
