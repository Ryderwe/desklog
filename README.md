# DESKLOG · 桌面日志

一个藏在复古电脑里的中文博客。首页从开机进入桌面，也可以直接打开文章档案。

## 本地运行

建议使用 Node.js 22 或更高版本。在项目目录运行以下命令，然后打开 `http://localhost:5173/`。

```sh
npm ci
npm run dev
```

点 **START** 开机，点击场景靠近桌面，再把鼠标移到显示器上进入博客。按 **Esc** 离开屏幕。手机上可以从开机界面直接阅读。

| 路径 | 用途 |
| --- | --- |
| `/` | 进入电脑场景 |
| `/desktop/` | 直接打开博客桌面 |
| `/desktop/#archive` | 浏览文章档案 |
| `/desktop/?post=after-boot` | 直接打开《开机之后》 |

## 新增文章

在 `static/desktop/posts.js` 的 `posts` 数组里复制一篇样稿，再填写自己的内容。按时间倒序排列文章，新文章放在前面。

| 字段 | 填写方式 |
| --- | --- |
| `slug` | 文章网址里的唯一名称，使用小写英文、数字和连字符。发布后沿用原值，已分享的链接就能继续访问。 |
| `title`、`excerpt` | 标题和列表里的短摘要。 |
| `date`、`category` | `YYYY-MM-DD` 格式的发布日期，以及归档分类。 |
| `file`、`minutes` | 档案显示的文件名，以及预计阅读分钟数。 |
| `body` | 由若干小节组成。每节用 `heading` 写小标题，用 `paragraphs` 数组写正文。有引言时可将第一节的小标题设为空字符串。 |

将自己的 `slug` 填到 `/desktop/?post=文章名称` 即可得到可分享的路径。

## 构建与发布

```sh
npm run build
npm run preview
```

在 `http://localhost:4173/` 查看构建结果。可将 `dist/` 里的全部文件发布到静态网站的根目录或子目录。服务器需支持目录首页，让 `desktop/` 返回 `desktop/index.html`，这样读者能从分享链接直接打开文章。

## 致谢

3D 电脑场景改编自 Henry Heffernan 的 MIT 开源项目。[项目源码](https://github.com/henryjeff/portfolio-website) · [原站](https://henryheffernan.com/) · [MIT 许可证](./LICENSE.md)
