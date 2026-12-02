import { load, JSON_SCHEMA } from 'js-yaml';
import linksYaml from '../content/data/links.yml?raw';
import momentsYaml from '../content/data/moments.yml?raw';
export const friendsList = load(linksYaml, { schema: JSON_SCHEMA }) as {
    name: string;
    url: string;
    desc: string;
    avatar?: string;
}[];
export const moments = (load(momentsYaml, { schema: JSON_SCHEMA }) as {
    date: string;
    text: string;
    images?: string[];
}[]).sort((first, second) => second.date.localeCompare(first.date));
