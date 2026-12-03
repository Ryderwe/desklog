import './style.css';

import Application from './Application/Application';

const fallback = document.querySelector<HTMLElement>('#bootstrap');
const status = document.querySelector<HTMLElement>('#bootstrap-status');

function showFallback() {
    if (status) status.textContent = '3D 场景无法启动，仍可直接阅读博客。';
    if (fallback) fallback.hidden = false;
}

try {
    for (const video of document.querySelectorAll<HTMLVideoElement>('[data-video-src]')) {
        if (video.dataset.videoSrc) video.src = video.dataset.videoSrc;
    }
    const app = new Application();
    app.resources.on('loaderror', showFallback);
    app.renderer.instance.domElement.addEventListener(
        'webglcontextlost',
        showFallback
    );
    if (fallback) fallback.hidden = true;
} catch (error) {
    console.error('3D initialization failed.', error);
    showFallback();
}
