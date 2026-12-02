import type { WalineInstance } from '@waline/client/full';
import { staticCommentsUrl, walineServer } from '../lib/comments';

const emojiBase = 'https://unpkg.com/@waline/emojis@1.4.0/';
const language = 'zh-CN';
const pageViews = new Map<string, Promise<number | undefined>>();

class DesklogComments extends HTMLElement {
    #instance: WalineInstance | null = null;
    #connection = 0;

    connectedCallback() {
        const path = this.dataset.walinePath;
        const widget = this.querySelector<HTMLElement>('[data-comments-widget]');
        const status = this.querySelector<HTMLElement>('[data-comments-status]');
        if (!path || !widget || !status) return;

        const original = this.querySelector<HTMLAnchorElement>('[data-comments-original]');
        const href = this.dataset.walineLegacyUrl ?? staticCommentsUrl(path);
        if (original && href) {
            original.href = href;
            original.hidden = false;
        }

        const connection = ++this.#connection;
        status.hidden = false;
        status.textContent = '正在载入评论…';
        void this.#mount(path, widget, status, connection);
    }

    disconnectedCallback() {
        this.#connection += 1;
        this.#instance?.destroy();
        this.#instance = null;
    }

    async #mount(path: string, widget: HTMLElement, status: HTMLElement, connection: number) {
        try {
            const { init, updatePageview } = await import('@waline/client/full');
            if (!this.isConnected || connection !== this.#connection) return;

            this.#instance = init({
                el: widget,
                serverURL: walineServer,
                path,
                pageSize: 10,
                lang: language,
                login: 'enable',
                emoji: ['weibo', 'bilibili', 'bmoji'].map(pack => emojiBase + pack),
                wordLimit: [2, 300],
            });
            status.hidden = true;

            if (!pageViews.has(path)) {
                pageViews.set(path, updatePageview({ serverURL: walineServer, path, lang: language })
                    .then(result => result[0]?.time)
                    .catch(() => {
                        pageViews.delete(path);
                        return undefined;
                    }));
            }

            const count = await pageViews.get(path);
            if (connection !== this.#connection || typeof count !== 'number') return;
            const output = this.querySelector<HTMLElement>('[data-comments-view]');
            if (output) output.textContent = `${count.toLocaleString(language)} 次浏览`;
        } catch {
            if (connection !== this.#connection) return;
            status.textContent = '评论暂时无法载入，请稍后刷新。';
        }
    }
}

customElements.define('desklog-comments', DesklogComments);
