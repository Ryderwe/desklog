import { makeIcon } from './icons.js';

const allPosts = JSON.parse(document.querySelector('#desklog-posts').textContent);
const posts = allPosts.filter(post => !post.sample);
const siteTitle = document.title;
const desktop = document.querySelector('#desktop');
const siteName = desktop.getAttribute('aria-label');
const siteSections = JSON.parse(desktop.dataset.siteSections);
const plainArchive = desktop.dataset.plainArchive;
const windows = document.querySelector('#windows');
const running = document.querySelector('#running');
const start = document.querySelector('#start');
const startMenu = document.querySelector('#start-menu');
const shutdown = document.querySelector('#shutdown');
const terminal = document.querySelector('#shutdown-terminal');
const terminalOutput = document.querySelector('#shutdown-output');
const terminalSkip = document.querySelector('#terminal-skip');
const terminalPower = document.querySelector('#terminal-power');
const shortcuts = document.querySelector('#shortcuts');
const volume = document.querySelector('#volume');
const clock = document.querySelector('#clock');
const announcement = document.querySelector('#announcement');
const template = document.querySelector('#window-template');
const embedded = window.parent !== window && new URLSearchParams(location.search).has('embedded');
const narrowScreen = matchMedia('(max-width: 660px)');
desktop.classList.toggle('embedded', embedded);

const layouts = {
  home: { name: siteName, icon: 'desktop', left: .044, top: .028, width: .922, height: .82 },
  files: { name: '文章归档', icon: 'folder', left: .112, top: .071, width: .80, height: .74 },
  read: { name: '阅读器', icon: 'text', left: .135, top: .097, width: .78, height: .77 },
  about: { name: '关于' + siteName, icon: 'about', left: .16, top: .13, width: .68, height: .66 },
  'lunar-game': { name: '月面接收站', icon: 'moon', left: .22, top: .065, width: .57, height: .81 },
  radio: { name: '像素电台', icon: 'radio', left: .32, top: .15, width: .55, height: .66 },
};
const utilities = {
  'lunar-game': () => import('./lunar-game.js').then(module => module.mountLunarGame),
  radio: () => import('./pixel-radio.js').then(module => module.mountPixelRadio),
};
const applications = new Map();
const postIndex = new Map(allPosts.map(post => [post.slug, post]));
const legacyPostIndex = new Map(posts.filter(post => post.legacySlug).map(post => [post.legacySlug.toLowerCase(), post]));
const articleBodies = new Map();
const categoryNames = [...new Set(posts.map(post => post.category))];
const tagNames = [...new Set(posts.flatMap(post => post.tags ?? []))]
  .sort((first, second) => first.localeCompare(second, document.documentElement.lang));
const articleRoute = post => '#article/' + encodeURIComponent(post.slug);
const categoryRoute = category => '#categories/' + encodeURIComponent(category);
const tagRoute = tag => '#tags/' + encodeURIComponent(tag);
const latest = posts[0];
const latestRoute = latest ? articleRoute(latest) : '#archive';
let active = null;
let depth = 1;
let soundOn = true;
let audioContext;
let shortcutSelection;
let shutdownSession;
let randomQueue = [];
let lastRandomPost;

function announce(message) {
  announcement.textContent = message;
}

function sendToParent(type, details = {}) {
  if (embedded) window.parent.postMessage({ type, ...details }, location.origin);
}

function playSound() {
  if (!soundOn || embedded || !window.AudioContext) return;
  try {
    audioContext ??= new AudioContext();
    if (audioContext.state === 'suspended') void audioContext.resume().catch(() => {});
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.connect(gain).connect(audioContext.destination);
    const now = audioContext.currentTime;
    oscillator.frequency.setValueAtTime(440, now);
    oscillator.frequency.setValueAtTime(650, now + .033);
    gain.gain.setValueAtTime(.029, now);
    gain.gain.exponentialRampToValueAtTime(.001, now + .078);
    oscillator.start(now);
    oscillator.stop(now + .085);
  } catch {
    // Sound is optional when the browser's audio device is unavailable.
  }
}

function iconLabel(name, label) {
  const text = document.createElement('span');
  text.textContent = label;
  return [makeIcon(name), text];
}

function updateTasks() {
  const mobile = !embedded && narrowScreen.matches;
  for (const app of applications.values()) {
    app.task.hidden = app.state === 'closed';
    app.task.setAttribute('aria-pressed', String(app === active));
    app.el.classList.toggle('active', app === active);
    app.el.inert = mobile && app !== active;
  }
}

function focusWindow(app) {
  if (app.state !== 'shown') return;
  if (active !== app) {
    app.depth = ++depth;
    app.el.style.zIndex = app.depth;
    active = app;
    updateTasks();
  }
}

function hideWindow(app, state) {
  if (app.id in utilities) app.body.dispatchEvent(new Event('desklog:hide'));
  app.state = state;
  app.el.hidden = true;
  if (active === app) {
    active = null;
    const front = [...applications.values()]
      .filter(candidate => candidate.state === 'shown')
      .sort((first, second) => second.depth - first.depth)[0];
    if (front) focusWindow(front);
  }
  if (state === 'closed') {
    if (app.id in utilities) {
      app.cleanup?.();
      app.cleanup = undefined;
      app.mounting = undefined;
      app.body.replaceChildren();
    }
    app.bounds = null;
    app.el.classList.remove('maximized');
    updateMaximizeControl(app);
    applyBounds(app);
  }
  updateTasks();
}

function showWindow(app, moveFocus) {
  if (app.state !== 'shown') {
    app.state = 'shown';
    app.el.hidden = false;
    app.el.classList.add('opening');
  }
  focusWindow(app);
  if (Object.hasOwn(utilities, app.id)) void mountUtility(app);
  if (moveFocus) app.body.focus({ preventScroll: true });
}

async function mountUtility(app) {
  if (app.mounting || app.cleanup) return;
  const ticket = {};
  app.mounting = ticket;
  const status = document.createElement('p');
  status.className = 'utility-loading';
  status.setAttribute('role', 'status');
  status.textContent = '正在启动…';
  app.body.replaceChildren(status);
  try {
    const mount = await utilities[app.id]();
    if (app.mounting !== ticket || app.state !== 'shown') return;
    app.body.replaceChildren();
    app.cleanup = mount(app.body);
  } catch {
    if (app.mounting !== ticket || app.state !== 'shown') return;
    status.textContent = '程序暂时无法启动。';
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = '重试';
    retry.addEventListener('click', () => void mountUtility(app), { once: true });
    status.append(' ', retry);
    app.body.replaceChildren(status);
  } finally {
    if (app.mounting === ticket) app.mounting = undefined;
  }
}

function updateMaximizeControl(app) {
  const control = app.el.querySelector('[data-action="maximize"]');
  const label = app.el.classList.contains('maximized') ? '还原窗口' : '最大化';
  control.title = label;
  control.setAttribute('aria-label', label);
}

function maximize(app) {
  app.el.classList.toggle('maximized');
  updateMaximizeControl(app);
}

function applyBounds(app) {
  if (!app.bounds) {
    app.el.style.left = app.layout.left * 100 + '%';
    app.el.style.top = app.layout.top * 100 + '%';
    app.el.style.width = app.layout.width * 100 + '%';
    app.el.style.height = app.layout.height * 100 + '%';
    return;
  }
  const { clientWidth: width, clientHeight: height } = windows;
  app.bounds.width = Math.min(width, app.bounds.width);
  app.bounds.height = Math.min(height, app.bounds.height);
  app.bounds.left = Math.min(width - 65, Math.max(0, app.bounds.left));
  app.bounds.top = Math.min(height - 30, Math.max(0, app.bounds.top));
  for (const [key, value] of Object.entries(app.bounds)) {
    app.el.style[key] = value + 'px';
  }
}

function recognizeDrag(app, grip, resize) {
  grip.addEventListener('pointerdown', event => {
    const mobile = !embedded && narrowScreen.matches;
    const isControl = event.target.closest('button');
    if (event.button !== 0 || isControl || mobile || app.el.classList.contains('maximized')) return;
    grip.setPointerCapture(event.pointerId);
    event.preventDefault();
    const startX = event.clientX;
    const startY = event.clientY;
    const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = app.el;
    function stopDrag(ending) {
      if (ending.pointerId !== event.pointerId) return;
      window.removeEventListener('pointermove', moveWindow);
      window.removeEventListener('pointerup', stopDrag);
      window.removeEventListener('pointercancel', stopDrag);
      grip.removeEventListener('lostpointercapture', stopDrag);
    }
    function moveWindow(move) {
      if (move.pointerId !== event.pointerId) return;
      if (move.pointerType === 'mouse' && move.buttons === 0) {
        stopDrag(move);
        return;
      }
      const distanceX = move.clientX - startX;
      const distanceY = move.clientY - startY;
      if (!resize) {
        app.bounds = {
          left: offsetLeft + distanceX,
          top: offsetTop + distanceY,
          width: offsetWidth,
          height: offsetHeight,
        };
      } else {
        const availableWidth = windows.clientWidth - offsetLeft;
        const availableHeight = windows.clientHeight - offsetTop;
        app.bounds = {
          left: offsetLeft,
          top: offsetTop,
          width: Math.min(availableWidth, Math.max(248, offsetWidth + distanceX)),
          height: Math.min(availableHeight, Math.max(160, offsetHeight + distanceY)),
        };
      }
      applyBounds(app);
    }
    window.addEventListener('pointermove', moveWindow);
    window.addEventListener('pointerup', stopDrag);
    window.addEventListener('pointercancel', stopDrag);
    grip.addEventListener('lostpointercapture', stopDrag);
  });
}

function makeWindow(id) {
  const layout = layouts[id];
  const el = template.content.firstElementChild.cloneNode(true);
  const title = el.querySelector('.window-title');
  const body = el.querySelector('.window-body');
  const status = el.querySelector('.status-text');
  const header = el.querySelector('.titlebar');
  const task = document.createElement('button');
  const app = { id, layout, el, task, title, body, status, state: 'closed', bounds: null, depth: 0 };

  el.dataset.window = id;
  el.hidden = true;
  el.querySelector('.titlebar-icon').append(makeIcon(id === 'home' ? 'browser' : layout.icon));
  title.id = 'title-' + id;
  title.textContent = layout.name;
  el.setAttribute('aria-labelledby', title.id);
  el.addEventListener('pointerdown', () => focusWindow(app));
  el.addEventListener('focusin', () => focusWindow(app));
  el.addEventListener('animationend', () => el.classList.remove('opening'));
  header.addEventListener('dblclick', event => {
    if (!event.target.closest('button')) maximize(app);
  });
  header.querySelector('.window-buttons').addEventListener('click', event => {
    const control = event.target.closest('[data-action]');
    if (!control) return;
    if (control.dataset.action === 'maximize') maximize(app);
    if (control.dataset.action === 'minimize') {
      hideWindow(app, 'minimized');
      app.task.focus();
    }
    if (control.dataset.action === 'close') {
      hideWindow(app, 'closed');
      (active?.task ?? start).focus();
    }
  });

  task.type = 'button';
  task.className = 'raised task-button';
  task.hidden = true;
  task.append(...iconLabel(layout.icon, layout.name));
  task.addEventListener('click', () => {
    if (active === app) hideWindow(app, 'minimized');
    else showWindow(app, false);
  });
  recognizeDrag(app, header, false);
  recognizeDrag(app, el.querySelector('.resize-grip'), true);
  windows.append(el);
  running.append(task);
  applications.set(id, app);
  applyBounds(app);
  return app;
}

function esc(value) {
  const substitutions = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value).replace(/[&<>"']/g, character => substitutions[character]);
}

function renderHome() {
  return [
    siteTitle,
    siteName,
    `<div class="landing">
      <h1>Desktop Log</h1>
      <p>${esc(siteName)} · 个人博客</p>
      <nav aria-label="博客导航">
        <a href="${latestRoute}">最新文章</a>
        <a href="#archive">文章归档</a>
        <a href="#categories">分类索引</a>
        <a href="#about">站点栏目</a>
      </nav>
      <nav class="leisure-links" aria-label="桌面应用">
        <a href="#lunar-game">月面接收站</a>
        <a href="#radio">像素电台</a>
        <a href="#archive" data-random-post>随机翻篇</a>
      </nav>
      <a class="mobile-only plain-reading-link" href="${esc(plainArchive)}">普通文章归档 ↗</a>
    </div>`,
  ];
}

function renderFiles(group, selected) {
  const isTagView = group === 'tags';
  const isFilteredView = group !== 'archive';
  const listing = selected ? posts.filter(post =>
    isTagView ? post.tags?.includes(selected) : post.category === selected
  ) : posts;
  const filterLabel = isTagView ? '标签' : '分类';
  const filterNames = isTagView ? tagNames : categoryNames;
  const filterRoute = isTagView ? tagRoute : categoryRoute;
  const filters = isFilteredView ? `
    <nav class="section-links" aria-label="筛选${filterLabel}">
      <a href="#${group}"${selected ? '' : ' aria-current="page"'}>全部</a>
      ${filterNames.map(name => `<a href="${filterRoute(name)}"${name === selected ? ' aria-current="page"' : ''}>${esc(name)}</a>`).join('')}
    </nav>` : '';
  const headline = selected || (isFilteredView ? filterLabel + '索引' : '文章归档');
  return [
    headline + ' - 文件浏览器',
    `${listing.length} 篇文章`,
    `<div class="pane archive-pane">
      <nav class="archive-nav" aria-label="归档导航">
        <a href="#home">${esc(siteName)}</a>
        <a href="#archive"${group === 'archive' ? ' aria-current="page"' : ''}>全部文章</a>
        <a href="#categories"${group === 'categories' ? ' aria-current="page"' : ''}>分类索引</a>
        <a href="#tags"${group === 'tags' ? ' aria-current="page"' : ''}>标签索引</a>
      </nav>
      <div class="archive-heading">
        <h1>${esc(headline)}</h1>
        <a class="mobile-only plain-reading-link" href="${esc(plainArchive)}">普通归档 ↗</a>
      </div>
      ${filters}
      ${listing.length ? `<div class="archive-search">
        <label class="file-search">
          <span>搜索文章</span>
          <input type="search" enterkeyhint="search" placeholder="标题、摘要、分类或标签" autocomplete="off">
        </label>
        <button class="raised mobile-only clear-search" type="button" hidden>清除</button>
      </div>
      <p class="archive-count sr-only" data-search-status role="status">${listing.length} 篇文章</p>
      <div class="file-list">
        <div class="file-head" aria-hidden="true"><span>名称</span><span>分类</span><span>日期</span></div>
        ${listing.map(post => `<a class="file-row" href="${articleRoute(post)}" title="${esc(post.excerpt)}">
          <span class="file-name"><span data-icon="text" aria-hidden="true"></span><span>${esc(post.title)}<small>${esc(post.file)}</small></span></span>
          <span class="file-category">${esc(post.category)}</span>
          <time datetime="${esc(post.date)}">${esc(post.date)}</time>
        </a>`).join('')}
      </div>
      <p class="search-empty" hidden>找不到匹配的文章。</p>` : '<p>暂无文章。</p>'}
    </div>`,
  ];
}

function searchArchive(body) {
  const search = body.querySelector('.file-search input');
  if (!search) return;
  const rows = [...body.querySelectorAll('.file-row')].map(row => {
    const slug = decodeURIComponent(row.hash.split('/')[1]);
    const post = postIndex.get(slug);
    const searchable = [post.title, post.file, post.excerpt, post.category, ...(post.tags ?? [])];
    return { row, text: searchable.join(' ').normalize('NFKC').toLocaleLowerCase() };
  });
  const empty = body.querySelector('.search-empty');
  const list = body.querySelector('.file-list');
  const count = body.querySelector('[data-search-status]');
  const clear = body.querySelector('.clear-search');
  const windowStatus = body.closest('.desk-window').querySelector('.status-text');
  search.addEventListener('input', () => {
    const terms = search.value.normalize('NFKC').toLocaleLowerCase().trim().split(/\s+/);
    let visible = 0;
    for (const { row, text } of rows) {
      row.hidden = !terms.every(term => text.includes(term));
      if (!row.hidden) visible++;
    }
    empty.hidden = visible > 0;
    list.hidden = visible === 0;
    clear.hidden = !search.value;
    count.textContent = search.value.trim() ? `找到 ${visible} 篇文章` : `${visible} 篇文章`;
    windowStatus.textContent = `${visible} 篇文章`;
  });
  clear.addEventListener('click', () => {
    search.value = '';
    search.dispatchEvent(new Event('input'));
    search.focus();
  });
}

function renderArticle(post) {
  if (!post) {
    return [
      '找不到文章',
      '文件不存在',
      '<article class="pane"><nav><a href="#archive">返回文章归档</a></nav><h1>找不到文章</h1><p>请从归档中选择一篇文章。</p></article>',
    ];
  }

  return [
    post.file + ' - 阅读器',
    `${post.minutes} 分钟阅读`,
    `<article class="pane article-pane">
      <nav class="reader-nav" aria-label="文章导航">
        <a href="#archive" data-archive-back>返回归档</a>
        <a class="mobile-only plain-reading-link" href="${esc(post.permalink)}">普通阅读 ↗</a>
        <a href="${categoryRoute(post.category)}">${esc(post.category)}</a>
        ${(post.tags ?? []).map(tag => `<a href="${tagRoute(tag)}" class="article-tag">#${esc(tag)}</a>`).join('')}
      </nav>
      <h1>${esc(post.title)}</h1>
      <p class="byline"><time datetime="${esc(post.date)}">${esc(post.date)}</time> · ${post.minutes} 分钟阅读</p>
      <section class="log-copy">
        <div class="post-body"></div>
        <footer class="reader-footer">
          <button type="button" data-share="${esc(post.slug)}" class="text-button">复制文章链接</button>
          <input type="url" class="share-fallback" aria-label="文章链接" readonly hidden>
        </footer>
      </section>
      ${post.commentPath ? `<details class="post-comments"><summary>评论</summary></details>` : ''}
    </article>`,
  ];
}

function mountArticleComments(details, post) {
  const template = document.querySelector('#desklog-comment-template');
  if (!details || !template) return;
  details.addEventListener('toggle', () => {
    if (!details.open || details.querySelector('desklog-comments')) return;
    const comments = template.content.cloneNode(true);
    const widget = comments.querySelector('desklog-comments');
    widget.dataset.walinePath = post.commentPath;
    if (post.legacyUrl) widget.dataset.walineLegacyUrl = post.legacyUrl;
    details.append(comments);
  });
}

async function readArticle(post) {
  if (articleBodies.has(post.slug)) return articleBodies.get(post.slug);
  const articleUrl = new URL(post.permalink, location.origin);
  const response = await fetch(articleUrl, { mode: 'same-origin' });
  if (!response.ok) throw new Error('文章加载失败');

  const page = new DOMParser().parseFromString(await response.text(), 'text/html');
  const source = page.querySelector('#post-body');
  if (!source) throw new Error('找不到文章正文');

  for (const element of source.querySelectorAll('[href], [src]')) {
    for (const attribute of ['href', 'src']) {
      const value = element.getAttribute(attribute);
      if (value && !value.startsWith('#')) {
        element.setAttribute(attribute, new URL(value, response.url || articleUrl).href);
      }
    }
    if (embedded && element.matches('a[href]:not([href^="#"])')) {
      element.target = '_blank';
      element.relList.add('noopener', 'noreferrer');
    }
  }
  const content = document.createDocumentFragment();
  content.append(...source.childNodes);
  articleBodies.set(post.slug, content);
  return content;
}

async function populateArticle(target, post) {
  const loading = document.createElement('p');
  loading.setAttribute('role', 'status');
  loading.textContent = '正在读取文章…';
  target.setAttribute('aria-busy', 'true');
  target.replaceChildren(loading);

  try {
    const content = await readArticle(post);
    if (target.isConnected) target.replaceChildren(content.cloneNode(true));
  } catch {
    if (target.isConnected) {
      target.innerHTML = `<p role="status">文章暂时无法加载。</p>
        <button type="button" class="text-button" data-retry>重试</button>
        <a href="${esc(post.permalink)}"${embedded ? ' target="_blank" rel="noopener noreferrer"' : ''}>打开文章页面</a>`;
      target.querySelector('[data-retry]').addEventListener('click', () => populateArticle(target, post));
    }
  } finally {
    target.removeAttribute('aria-busy');
  }
}

function renderAbout(isCredits) {
  if (isCredits) {
    return [
      '制作说明.txt - 阅读器',
      '制作说明',
      `<article class="pane">
        <nav><a href="#home">${esc(siteName)}</a><a href="#about">关于这里</a></nav>
        <h1>制作说明</h1>
        <div class="log-copy">
          <p>电脑与桌面交互的设计参考来自 Henry Heffernan 的作品集。这个站点的桌面窗口、像素图标和博客内容为${esc(siteName)}制作。</p>
          <p><a href="https://henryheffernan.com/" target="_blank" rel="noopener noreferrer">查看参考网站</a></p>
        </div>
      </article>`,
    ];
  }
  return [
    '关于' + siteName,
    'README.txt',
    `<article class="pane">
      <nav><a href="#home">${esc(siteName)}</a><a href="#archive">文章归档</a></nav>
      <h1>关于这里</h1>
      <div class="log-copy">
        <p>${esc(siteName)}是一间存放日常、设计与技术文章的博客。你可以在归档中打开一篇文章，从分类索引里按主题浏览，或从阅读器复制文章链接。</p>
        <nav class="site-sections" aria-label="站点栏目">
          ${siteSections.map(({ label, href }) => `<a href="${esc(href)}"${embedded ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(label)}</a>`).join('')}
        </nav>
        <p><a href="#credits">制作说明</a></p>
      </div>
    </article>`,
  ];
}

function populateIcons(container) {
  for (const host of container.querySelectorAll('[data-icon]')) {
    host.replaceChildren(makeIcon(host.dataset.icon));
  }
}

function showPage(id, route, render, moveFocus, onMount) {
  const app = applications.get(id) ?? makeWindow(id);
  if (app.route !== route) {
    const [title, status, markup] = render();
    app.title.textContent = title;
    app.status.textContent = status;
    app.body.innerHTML = markup;
    app.body.scrollTop = 0;
    app.route = route;
    populateIcons(app.body);
    if (onMount) onMount(app.body);
  }
  showWindow(app, moveFocus);
  if (!embedded) {
    const pageTitle = app.body.querySelector('h1')?.textContent;
    document.title = id === 'home' ? siteTitle : pageTitle + ' · ' + siteName;
  }
}

function routeTo(hash, moveFocus) {
  const [page, encoded] = hash.replace(/^#/, '').split('/');
  let value = '';
  try {
    value = decodeURIComponent(encoded ?? '');
  } catch {
    // Invalid hashes display the default view within their route.
  }
  if (page === 'archive' || page === 'categories' || page === 'tags') {
    showPage('files', hash, () => renderFiles(page, value), moveFocus, searchArchive);
    if (!embedded && narrowScreen.matches) restoreArchivePosition(hash);
  } else if (page === 'article') {
    const post = postIndex.get(value) ?? legacyPostIndex.get(value.toLowerCase());
    showPage('read', hash, () => renderArticle(post), moveFocus, post && (body => {
      void populateArticle(body.querySelector('.post-body'), post);
      mountArticleComments(body.querySelector('.post-comments'), post);
    }));
  } else if (page === 'about' || page === 'credits') {
    showPage('about', hash, () => renderAbout(page === 'credits'), moveFocus);
  } else if (Object.hasOwn(utilities, page)) {
    const app = applications.get(page) ?? makeWindow(page);
    showWindow(app, moveFocus);
    if (!embedded) document.title = app.layout.name + ' · ' + siteName;
  } else {
    showPage('home', '#home', renderHome, moveFocus);
  }
}

function restoreArchivePosition(route) {
  const saved = history.state?.archivePosition;
  if (!saved || saved.route !== route) return;
  const body = applications.get('files').body;
  const search = body.querySelector('.file-search input');
  if (search && search.value !== saved.query) {
    search.value = saved.query;
    search.dispatchEvent(new Event('input'));
  }
  body.scrollTop = saved.scroll;
}

function navigate(route) {
  if (location.hash !== route) {
    let destination = null;
    if (!embedded && narrowScreen.matches && active?.id === 'files' && active.route === locationRoute()) {
      const query = active.body.querySelector('.file-search input')?.value ?? '';
      const archivePosition = { route: active.route, query, scroll: active.body.scrollTop };
      history.replaceState({ ...history.state, archivePosition }, '');
      if (route.startsWith('#article/')) destination = { openedFromArchive: true };
    }
    history.pushState(destination, '', route);
  }
  if (!embedded && narrowScreen.matches) window.getSelection()?.removeAllRanges();
  routeTo(route, true);
}

function readRandomPost() {
  if (!posts.length) return navigate('#archive');
  const openSlug = applications.get('read')?.body.querySelector('[data-share]')?.dataset.share;
  if (!randomQueue.length) randomQueue = [...posts];
  const choices = randomQueue.filter(post => post.slug !== openSlug && post !== lastRandomPost);
  const different = choices.length ? choices : randomQueue.filter(post => post.slug !== openSlug);
  const pool = different.length ? different : randomQueue;
  const post = pool[Math.floor(Math.random() * pool.length)];
  randomQueue.splice(randomQueue.indexOf(post), 1);
  lastRandomPost = post;
  navigate(articleRoute(post));
}

function locationRoute() {
  const slug = new URLSearchParams(location.search).get('post');
  return location.hash || (slug ? articleRoute({ slug }) : '');
}

function toggleMenu(open, restoreFocus = false) {
  start.setAttribute('aria-expanded', String(open));
  startMenu.hidden = !open;
  if (open) startMenu.querySelector('.start-item').focus({ preventScroll: true });
  else if (restoreFocus) start.focus({ preventScroll: true });
}

function pauseUtilities() {
  for (const app of applications.values()) {
    if (Object.hasOwn(utilities, app.id) && app.state === 'shown') {
      app.body.dispatchEvent(new Event('desklog:hide'));
    }
  }
}

function activateExit() {
  pauseUtilities();
  if (embedded) sendToParent('desklog:exit');
  else location.assign('../');
}

function finishShutdown(powerOff = false) {
  if (!shutdownSession) return;
  shutdownSession = null;
  terminal.hidden = true;
  terminal.classList.remove('fading');
  shutdown.classList.remove('selected');
  toggleMenu(false);
  desktop.classList.remove('powered-off');
  for (const app of applications.values()) hideWindow(app, 'closed');
  const url = new URL(location.href);
  url.searchParams.delete('post');
  url.hash = '';
  history.replaceState(null, '', url);
  routeTo('', false);
  if (powerOff) sendToParent('desklog:shutdown');
  else announce('桌面已重新开启');
}

async function startShutdown() {
  if (shutdownSession) return;
  const current = {};
  shutdownSession = current;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pause = milliseconds => new Promise(resolve => window.setTimeout(resolve, milliseconds));
  shutdown.classList.add('selected');
  await pause(300);
  if (shutdownSession !== current) return;
  toggleMenu(false);
  pauseUtilities();
  desktop.classList.add('powered-off');
  announce('正在重新启动桌面');
  await pause(reduceMotion ? 130 : 760);
  if (shutdownSession !== current) return;

  const output = terminalOutput.firstElementChild;
  const lines = [
    'DESKLOG OS                 [ SESSION 01 ]',
    'Saving the open reading session ... OK',
    'Parking the file index ............. OK',
    'Closing display connection ... retrying',
    '',
    'DISPLAY LINK ACTIVE',
    'Returning to the desktop ...',
  ];
  output.textContent = '';
  terminal.hidden = false;
  terminal.focus({ preventScroll: true });
  if (reduceMotion) {
    output.textContent = lines.join('\n');
  } else {
    for (const line of lines) {
      if (line) sendToParent('desklog:typing');
      for (const character of line) {
        if (shutdownSession !== current) return;
        output.textContent += character;
        await pause(11);
      }
      if (shutdownSession !== current) return;
      output.textContent += '\n';
      terminalOutput.scrollTop = terminalOutput.scrollHeight;
      await pause(190);
    }
  }
  await pause(reduceMotion ? 780 : 690);
  if (shutdownSession !== current) return;
  terminal.classList.add('fading');
  await pause(160);
  if (shutdownSession === current) finishShutdown();
}

const launchers = [
  ['#home', 'desktop', siteName],
  ['#archive', 'folder', '文章归档'],
  [latestRoute, 'terminal', '最新文章'],
  ['#categories', 'letter', '分类索引'],
  ['#about', 'about', '站点栏目'],
  ['#credits', 'text', '制作说明'],
  ['#lunar-game', 'moon', '月面接收站'],
  ['#radio', 'radio', '像素电台'],
];

for (const [route, icon, label] of launchers) {
  const shortcut = document.createElement('a');
  shortcut.href = route;
  shortcut.className = 'shortcut';
  shortcut.append(...iconLabel(icon, label));
  shortcuts.append(shortcut);
}

populateIcons(document);

const clockFormat = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' });
function updateClock() {
  const now = new Date();
  clock.dateTime = now.toISOString();
  clock.textContent = clockFormat.format(now);
}
updateClock();
setInterval(updateClock, 1_000);

start.addEventListener('click', () => toggleMenu(startMenu.hidden));
shutdown.addEventListener('click', startShutdown);
terminalSkip.addEventListener('click', () => finishShutdown());
terminalPower.hidden = !embedded;
terminalPower.addEventListener('click', () => finishShutdown(true));
function setSound(enabled) {
  if (soundOn === enabled) return;
  soundOn = enabled;
  volume.setAttribute('aria-pressed', String(soundOn));
  document.dispatchEvent(new CustomEvent('desklog:mute', { detail: !soundOn }));
}
volume.addEventListener('click', () => {
  setSound(!soundOn);
  sendToParent('desklog:sound', { enabled: soundOn });
  announce(soundOn ? '已开启桌面提示音' : '已静音');
});
desktop.addEventListener('pointerdown', event => {
  if (!startMenu.hidden && !event.target.closest('#start, #start-menu')) toggleMenu(false);
  if (!event.target.closest('.shortcut')) {
    shortcutSelection?.classList.remove('selected');
    shortcutSelection = null;
  }
});
desktop.addEventListener('click', event => {
  if (event.target.closest('button, a')) playSound();
  const link = event.target.closest('a[href^="#"]');
  if (!link || link.closest('desklog-comments') || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const article = link.closest('.post-body');
  if (article) {
    let fragment = link.hash.slice(1);
    try {
      fragment = decodeURIComponent(fragment);
    } catch {
      // Try the original fragment when it contains incomplete URL escapes.
    }
    const target = fragment ? article.querySelector('#' + CSS.escape(fragment)) : article;
    target?.scrollIntoView({ block: 'nearest' });
    return;
  }
  toggleMenu(false);
  if (link.hasAttribute('data-archive-back') && !embedded && narrowScreen.matches && history.state?.openedFromArchive) {
    history.back();
    return;
  }
  if (link.hasAttribute('data-random-post')) {
    readRandomPost();
    return;
  }
  const keyboardOrTouch = event.detail === 0 || event.pointerType === 'touch' || matchMedia('(pointer: coarse)').matches;
  if (link.classList.contains('shortcut') && !keyboardOrTouch && event.detail === 1) {
    shortcutSelection?.classList.remove('selected');
    shortcutSelection = link;
    link.classList.add('selected');
    return;
  }
  navigate(link.hash);
});
desktop.addEventListener('click', async event => {
  const button = event.target.closest('[data-share]');
  if (!button) return;
  const post = postIndex.get(button.dataset.share);
  if (!post) return;
  const url = new URL(post.permalink, location.origin);
  try {
    await navigator.clipboard.writeText(url.href);
    announce('已复制文章链接');
    button.textContent = '链接已复制';
  } catch {
    const field = button.nextElementSibling;
    field.hidden = false;
    field.value = url.href;
    field.select();
    announce('请选择并复制文章链接');
  }
});

window.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return;
  if (event.target instanceof Element && event.target.closest('input, textarea, [contenteditable]')) return;
  if (shutdownSession) {
    finishShutdown();
    return;
  }
  if (!startMenu.hidden) {
    toggleMenu(false, true);
    return;
  }
  activateExit();
});
window.addEventListener('resize', () => applications.forEach(applyBounds));
narrowScreen.addEventListener('change', updateTasks);
window.addEventListener('hashchange', () => routeTo(locationRoute(), true));
window.addEventListener('message', event => {
  if (!embedded || event.origin !== location.origin || event.source !== window.parent) return;
  if (event.data?.type === 'desklog:open' && typeof event.data.route === 'string') navigate(event.data.route);
  if (event.data?.type === 'desklog:screen-exit') pauseUtilities();
  if (event.data?.type === 'desklog:sound' && typeof event.data.enabled === 'boolean') {
    setSound(event.data.enabled);
  }
});
if (embedded) {
  for (const kind of ['mousemove', 'mousedown', 'mouseup', 'keydown', 'keyup']) {
    window.addEventListener(kind, event => {
      if (event.key === 'Escape') return;
      sendToParent('desklog:input', { kind, x: event.clientX, y: event.clientY });
    });
  }
}

routeTo(locationRoute(), false);
updateTasks();
sendToParent('desklog:ready');
