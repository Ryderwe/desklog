import { withBase } from './paths';

export function tagSlug(tag: string) {
    return tag.trim().replace(/[\s_/]+/g, '-');
}

export function tagPath(tag: string) {
    return withBase(`tags/${encodeURIComponent(tagSlug(tag))}/`);
}

export function categoryPath(category: string) {
    return withBase(`categories/${encodeURIComponent(tagSlug(category))}/`);
}
