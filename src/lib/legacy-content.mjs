const legacyLinks = new Set(['/sponsor/', '/sollin/ios/', '/sollin/android/']);
const localPages = /^\/(?:$|(?:about|archives|categories|desktop|friends|guestbook|moments|posts|projects|tags)(?:\/|$))/;

export function rehypeLegacyContent({ base = '/' } = {}) {
    const prefix = base.replace(/\/$/, '');

    function visit(node) {
        if (node.type === 'element') {
            for (const attribute of ['href', 'src']) {
                const value = node.properties[attribute];
                if (typeof value !== 'string') continue;

                const [pathname] = value.split(/[?#]/, 1);
                if (attribute === 'href' && legacyLinks.has(pathname)) {
                    node.properties.href = `https://blog.leguans.cn${value}`;
                } else if (pathname.startsWith('/images/') || (attribute === 'href' && localPages.test(pathname))) {
                    node.properties[attribute] = `${prefix}${value}`;
                }
            }
        }
        node.children?.forEach(visit);
    }

    return visit;
}
