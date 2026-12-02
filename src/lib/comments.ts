export const walineServer = 'https://waline.520040.xyz';
const originalBlog = 'https://blog.leguans.cn';

export function legacyCommentsUrl(path: string) {
    const route = path.replace(/^\/|\/$/g, '').split('/').map(encodeURIComponent).join('/');
    return `${originalBlog}/${route}/#comments`;
}

export function staticCommentsUrl(path?: string) {
    return path === '/guestbook/' || path === '/friends/' ? legacyCommentsUrl(path) : undefined;
}
