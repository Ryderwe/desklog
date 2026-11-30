# DESKLOG · 桌面日志

一个 Astro 博客主题。访客可以从 3D 电脑进入 CRT 桌面，也可以直接阅读由同一份 Markdown 生成的静态文章。

## 写文章和发布

1. 复制 [文章模板](templates/post.md)，保存为 `src/content/posts/my-first-post.md`。也可以直接在 GitHub 的 `src/content/posts/` 中新建 Markdown 文件。
2. 填写 `title`、`description` 和带引号的 `date`。页面路径由文件名决定，文件名用小写英文字母、数字和连字符。
3. 在分隔线下写 Markdown。可插入标题、列表、链接、图片和带语言标记的代码块。图片放到 `src/content/posts/images/`，在正文写 `![图片说明](./images/example.png)`。
4. 写好后删掉 `draft: true`，或改成 `draft: false`。提交到 `main`，GitHub Actions 会自动发布。文章按日期倒序出现在桌面归档、静态归档和 RSS。

`category` 用于桌面分类。可选的 `filename` 指定桌面档案中的文件名，`minutes` 指定阅读时间。这些字段省略时，主题会使用默认分类、文件名和估算阅读时间。

草稿从构建产物、归档和 RSS 隐藏。当前 GitHub 仓库公开，留在本地的草稿私密性更好，公开提交里的 Markdown 源文可以被访问。

## 本地预览

使用 Node.js 22.12 或更新版本。

```sh
npm ci
npm run dev
```

打开 `http://localhost:5173/`。首页点击 **START**，再点击场景靠近桌面，移动鼠标到显示器上进入博客。文章也可以从静态归档直接打开。

| 路径 | 用途 |
| --- | --- |
| `/` | 3D 开机画面 |
| `/desktop/` | 复古博客桌面 |
| `/posts/` | 静态文章归档 |
| `/posts/after-boot/` | 《开机之后》的永久链接 |
| `/rss.xml` | RSS 订阅 |

之前分享的 `/desktop/?post=after-boot` 和 `/desktop/#article/after-boot` 仍可打开桌面阅读器。

## 复用主题

克隆或 fork 仓库，替换 `src/content/posts/` 中的文章。在 `src/theme.config.ts` 修改静态页面和 RSS 使用的站点名称、描述和语言。3D 开机及桌面中的界面文案位于 `src/Application/UI/`、`src/pages/desktop/` 和 `static/desktop/desktop.js`。

```sh
npm run build
npm run preview
```

生产文件在 `dist/`。GitHub Pages 的发布来源选 **GitHub Actions**，现有工作流会按仓库名设置子路径。部署到其他站点时，可在构建前用 `ASTRO_SITE` 设置站点域名，用 `ASTRO_BASE` 设置路径前缀。发布到域名根目录时，`ASTRO_BASE` 使用 `/`。自建静态文件服务器时，启用目录首页 `index.html`。

## 致谢

3D 电脑场景改编自 Henry Heffernan 的 MIT 开源项目。[项目源码](https://github.com/henryjeff/portfolio-website) · [原站](https://henryheffernan.com/) · [MIT 许可证](./LICENSE.md)
