# 液态玻璃组件库 · liquid-glass-ui

![首屏：可拖动、会融合的玻璃液滴](docs/preview.jpg)

![导航、控件和桌面场景](docs/preview-more.jpg)

> Liquid glass UI components for the web with real per-pixel refraction, dispersion and merging, rendered in WebGL2. 67 components, zero dependencies, no build step. Docs are in Chinese; `AGENTS.md` is written for AI coding tools.

一套会真实折射的网页界面组件，共 67 个。没有依赖，不需要安装和编译，引入三个文件就能用。

## 打开

点页面右上方的 Code，选 Download ZIP，解压后双击 `启动.html`。建议使用新版 Chrome、Edge 或 Safari。

## 文件

| 文件 | 作用 | 复用时要不要带走 |
|---|---|---|
| `lib/glass.js` | 渲染引擎：折射、融合、色散、场景 | 要 |
| `lib/lg.css` | 组件样式和颜色变量 | 要 |
| `lib/lg-ui.js` | 组件行为，自动初始化 | 要 |
| `lib/catalog.js` | 每个组件唯一的标准代码 | 不用，查阅和生成手册用 |
| `template.html` | 最小起步页面，从这里开始新项目 | 复制一份改 |
| `AGENTS.md` | 给 AI 的使用规则 | 要，放进新项目根目录 |
| `docs/组件手册.md` | 全部组件的代码和说明 | 建议带上 |
| `docs/设计规范.md` | 颜色、字号、间距、什么时候用哪种玻璃 | 建议带上 |
| `docs/引擎原理.md` | 折射公式、渲染流程、性能、限制 | 改引擎时看 |
| `index.html`、`demo/` | 展示页 | 不用 |

## 三种用法

**1. 自己写页面**：复制 `template.html`，从 `docs/组件手册.md` 里挑代码粘贴进去。

**2. 让 AI 写页面**：把 `lib` 文件夹、`AGENTS.md`、`docs/组件手册.md`、`docs/设计规范.md` 放进项目，然后说：

> 先读 AGENTS.md 和 docs/组件手册.md，再用这套液态玻璃组件做一个（你要的页面）。只用现成组件，不要自己写玻璃效果。

只能发文字的 AI（网页聊天）：打开展示页最下方的“组件库”，选组件后点“复制给 AI”，规则和代码会一起复制。

**3. 放进已有项目**：

```html
<link rel="stylesheet" href="lib/lg.css">
<script src="lib/glass.js"></script>
<script src="lib/lg-ui.js"></script>
```

所有类名以 `lg-` 开头，变量以 `--lg-` 开头，不会影响原有样式。注意引擎会接管整页的显示，原有页面里的渐变和阴影不会出现，详见 `docs/引擎原理.md` 的“限制”。React 和 Vue 的用法见 `AGENTS.md`。

## 改主题色

```html
<script>LGUI.setHue(150)</script>  <!-- 0 到 360，例如 12 朱红、150 绿、290 紫，默认 227 蓝 -->
```

它会自动压低明度，保证按钮上的白字看得清。

## 页面里有图片时

直接双击打开的网页，浏览器不允许 WebGL 读取旁边的图片文件。两种办法：

- 用本地服务器打开：在文件夹里运行 `npx serve` 或 `python3 -m http.server`，再访问它给出的地址
- 把图片转成 `data:` 格式写进页面

部署到网站以后没有这个问题；图片在别的域名时，对方需要允许跨域，并在 `<img>` 上写 `crossorigin="anonymous"`。

## 修改或新增组件

标准代码都在 `lib/catalog.js`。改完运行 `node docs/build.js`，`docs/组件手册.md` 会重新生成。

## 浏览器

需要 WebGL2。不支持时自动退回 CSS 模糊。目前只在 Chromium 上测试过，欢迎反馈 Safari 和 Firefox 的情况。

## 许可证

[MIT](LICENSE)，可以免费使用、修改和商用，保留版权声明即可。

本项目是独立作品，与 Apple 无关联，不包含 Apple 的代码、图标或字体。
