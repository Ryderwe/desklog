import { defineConfig } from 'vite';

export default defineConfig({
    base: './',
    publicDir: 'static',
    plugins: [{
        name: 'desklog-desktop-index',
        configureServer(server) {
            server.middlewares.use((request, _response, next) => {
                request.url = request.url?.replace(/^\/desktop\/(?=\?|$)/, '/desktop/index.html');
                next();
            });
        },
    }],
    server: { host: '127.0.0.1', port: 5173, strictPort: true },
    preview: { host: '127.0.0.1', port: 4173, strictPort: true },
});
