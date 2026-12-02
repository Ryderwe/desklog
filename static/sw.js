const site = new URL(self.registration.scope);
const cacheName = `desklog:${site.pathname}:v1`;

self.addEventListener('activate', event => {
    event.waitUntil((async () => {
        const cachesFromSite = (await caches.keys()).filter(key => key.startsWith(`desklog:${site.pathname}:`) && key !== cacheName);
        await Promise.all(cachesFromSite.map(key => caches.delete(key)));
        await self.clients.claim();
    })());
});

self.addEventListener('fetch', event => {
    const request = event.request;
    const url = new URL(request.url);
    if (request.method !== 'GET' || url.origin !== site.origin || !url.pathname.startsWith(site.pathname)) return;
    if (request.headers.has('Range')) return;
    event.respondWith((async () => {
        const cache = await caches.open(cacheName);
        try {
            const response = await fetch(request);
            if (response.ok) await cache.put(request, response.clone()).catch(() => {});
            return response;
        } catch (error) {
            const cached = await cache.match(request);
            if (cached) return cached;
            throw error;
        }
    })());
});
