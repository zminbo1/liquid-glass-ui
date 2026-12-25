# 液态玻璃组件库 · liquid-glass-ui

![首屏：可拖动、会融合的玻璃液滴](docs/preview.jpg)

![同一套组件：手机、平板、电脑，五种皮肤](docs/preview-more.jpg)

> Liquid glass UI kit for the web with real per-pixel refraction, dispersion and merging in WebGL2. 109 components, 20 spring motions, 12 responsive page patterns, 5 skins, zero dependencies, no build step. Includes a WeChat mini-program port and design tokens for iOS and Android. Docs are in Chinese; `AGENTS.md` is written for AI coding tools.

- **109 个组件**，三端通用，写出来就能用
- **20 个动画、6 种弹簧**，网页、小程序、App 共用一份参数
- **12 个页面范式**，登录、首页、看板、聊天、结算等，手机、平板、电脑各有布局
- **5 套皮肤**，换一个词就从玻璃变成扁平、柔和或专业风格
- **微信小程序版** 20 个常用组件，**iOS、Android** 设计参数

## 打开

点页面右上方的 Code，选 Download ZIP，解压后双击 `启动.html`。不用安装，断网也能用。

## 文件

| 位置 | 作用 |
|---|---|
| `dist/` | 网页要引入的两个文件，由 `lib/` 生成 |
| `AGENTS.md` | 给 AI 的使用规则，放进新项目根目录 |
| `patterns/` | 12 个完整页面，做整页时从这里复制 |
| `template.html` | 最小起步页面 |
| `docs/组件手册.md` | 全部组件的代码和说明 |
| `docs/动画手册.md` | 动画名称、参数、使用原则 |
| `docs/页面范式.md` `docs/三端适配.md` `docs/设计规范.md` | 怎么拼页面、怎么适配、怎么保持统一 |
| `docs/小程序.md` `miniprogram/` | 微信小程序版 |
| `docs/App还原说明.md` `native/` | iOS、Android 的参数与还原方法 |
| `docs/引擎原理.md` | 折射公式、渲染流程、性能、限制 |
| `lib/` `tokens/` `tools/` | 源码、设计参数、生成脚本 |
| `index.html` `demo/` | 展示页，复用时不需要 |

## 三种用法

**1. 自己写页面**：复制 `patterns/` 里最接近的一页，改内容。

**2. 让 AI 写页面**：把 `dist`、`patterns`、`docs` 和 `AGENTS.md` 放进项目，然后说：

> 先读 AGENTS.md，再从 patterns 里挑最接近的页面，做一个（你要的页面）。只用现成组件和动画，不要自己写玻璃效果。

只能发文字的 AI：打开展示页最下方的“组件库”，选组件后点“复制给 AI”。

**3. 放进已有项目**：

```html
<link rel="stylesheet" href="dist/liquid-glass.css">
<script src="dist/liquid-glass.js"></script>
```

类名以 `lg-` 开头，变量以 `--lg-` 开头。`glass` 皮肤会接管整页的显示，原有页面里的渐变和阴影不会出现；不想这样，就用 `lite` 或其他皮肤。

## 外观

```html
<html data-skin="flat" data-theme="dark">
<script>LGUI.setHue(150)</script>  <!-- 主题色，0 到 360，默认 227 蓝 -->
```

## 页面里有图片时

直接双击打开的网页，浏览器不允许 WebGL 读取旁边的图片文件（只影响 `glass` 皮肤）。用本地服务器打开即可：在文件夹里运行 `npx serve` 或 `python3 -m http.server`。部署到网站后没有这个问题；图片在别的域名时，对方需要允许跨域，并在 `<img>` 上写 `crossorigin="anonymous"`。

## 修改

- 改颜色、圆角、弹簧、动画：改 `tokens/tokens.json`（网页的颜色和圆角在 `lib/lg.css` 顶部）
- 改组件：改 `lib/`，标准代码在 `lib/catalog.js` 和 `lib/catalog-plus.js`
- 然后运行 `node tools/build.js`，`dist`、手册、小程序和 App 的参数会一起更新

## 测试情况

- 网页：在 Chromium 上逐个操作过。Safari、Firefox 和真机流畅度还没有系统测试，欢迎反馈
- 小程序：20 个组件在模拟环境中渲染和操作通过，还没有在微信开发者工具和真机上验证
- `native/` 里的代码是生成的参数文件，还没有在 Xcode 和 Android Studio 里编译

## 许可证

[MIT](LICENSE)，可以免费使用、修改和商用，保留版权声明即可。

本项目是独立作品，与 Apple、腾讯无关联，不包含它们的代码、图标或字体。
