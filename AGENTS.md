# 液态玻璃组件库：AI 使用规则

本项目的界面必须使用 `lib/` 里的液态玻璃组件库。写任何界面代码前先读完本文件，再到 `docs/组件手册.md` 找到需要的组件，复制它的标准代码。

## 一分钟理解

- 普通 HTML 负责布局、文字和交互；`glass.js` 在最上层盖一张不挡鼠标的 WebGL 画布，把整页重新画一遍，玻璃的折射在画布里计算。
- 所以：**元素的位置、圆角、背景色、文字色照常用 CSS 写；玻璃质感只能用 `data-g` 属性得到。**
- 组件写出来就会自动初始化，动态插入的也会。不要写初始化代码。

## 引入

```html
<link rel="stylesheet" href="lib/lg.css">
<script src="lib/glass.js"></script>   <!-- 必须在 lg-ui.js 之前 -->
<script src="lib/lg-ui.js"></script>
```

新页面从 `template.html` 复制开始。

## 必须遵守

1. **只用现成组件。** 手册里有的，不要重写。手册里没有的，用基础类和 `data-g`、`data-f` 拼。
2. **不要写这些 CSS，画布不会显示它们：** `backdrop-filter`、`box-shadow`、`filter`、渐变或图片背景、伪元素内容、`text-decoration`、`text-transform`、`text-overflow: ellipsis`、`rotate`/`skew` 变换、`mix-blend-mode`、`clip-path`。可以用的变换只有 `translate` 和 `scale`。
3. **元素有背景色或边框时，必须加 `data-f`**，否则看不到。文字、图标、输入框、图片不需要标记。
4. **玻璃不叠玻璃。** 面板（`data-g="panel"`）里的按钮用 `lg-flat` 加 `data-f`，输入框用 `lg-field` 加 `data-f`。例外：滑杆旋钮、标签镜片、播放键等组件自带的小玻璃。
5. **会裁切内容的容器加 `data-clip`**（`overflow: hidden` 或 `auto` 的元素）。
6. **固定在页面上层的元素加 `data-base="20"`**（顶栏、底栏）。弹窗、菜单、通知由组件自己处理。
7. **颜色只用变量**：`--lg-ink`、`--lg-ink2`、`--lg-accent`、`--lg-on`、`--lg-fill`、`--lg-fill2`、`--lg-hair`、`--lg-red`、`--lg-green`、`--lg-amber`。它们自动适配深色模式。要换主题色，调用 `LGUI.setHue(0 到 360)`。
8. **用 `opacity` 做淡入淡出时，在该元素上加 `data-fade`。**
9. **图标写 `<svg data-i="名称"></svg>`**，不要用 emoji 或外部图标库。名称见本文末尾。
10. **图标按钮必须有 `aria-label`。** 每个滑杆、开关、输入框都要有 `aria-label` 或可见标签。
11. **SVG 只支持 `<path>`**，颜色取 `currentColor`，每个 SVG 一种颜色。实心路径写 `data-solid`。
12. 直接写在场景画面上的小字加 `data-halo`，保证看得清。

## 选哪种玻璃

| `data-g` | 用在哪 | 特点 |
|---|---|---|
| `panel` | 卡片、菜单、弹窗、侧栏等有文字的面板 | 模糊强，文字清楚 |
| `bar` | 顶栏、标签栏、分段控件、程序坞 | 中等模糊 |
| `btn` | 直接浮在画面上的按钮 | 较通透 |
| `clear` | 图片上的手柄、少量图标 | 几乎不模糊 |
| `lens`、`knob`、`loupe`、`drop`、`mini` | 组件内部使用 | 一般不用手写 |

加 `data-tint` 后，玻璃用元素自己的 `background-color` 着色，用于主按钮。一屏只放一个主按钮。

## 读写和事件

```js
const s = document.querySelector('.lg-slider');
s.lg.value;                                              // 读
s.lg.value = 40;                                         // 写，会带动画，不触发事件
s.addEventListener('lg:input',  e => e.detail.value);    // 拖动过程中
s.addEventListener('lg:change', e => e.detail.value);    // 操作完成

LGUI.open(el); LGUI.close(el);                           // 弹窗、面板、菜单
LGUI.setHue(150);                                        // 换主题色
LGUI.toast({ title: '已保存', text: '', icon: 'check' }); // 通知
```

各组件 `value` 的类型写在手册里。事件会冒泡，可以在父元素上统一监听。

浮层最省事的写法：触发按钮加 `data-open`，浮层元素紧跟在按钮后面并带 `hidden`。浮层内加 `data-close` 的元素会关闭它。打开后浮层会被移到 `<body>` 末尾，不要用父级选择器给它写样式。

## 满屏场景

```html
<section data-scene="first" data-art="silk" data-seed="0.3">第一屏</section>
<section data-scene data-art="dunes" data-seed="0">第二屏，上沿自动变成折射的液面</section>
```

画面名称：`pleats` 折扇、`dunes` 沙丘、`arcs` 圆弧、`water` 水面、`balls` 球体、`blinds` 百叶、`silk` 绸缎、`paper` 纸（取元素背景色）。换 `data-seed` 得到同风格的另一张。
`data-art` 不带 `data-scene` 时，就是一张普通图片大小的画面，可以当封面和占位图。
场景里直接写的文字用白色；放进玻璃后自动变回 `--lg-ink`。每个场景上下各留 120px 以上的内边距，给液面留位置。

## 新增组件

```js
LGUI.define('.lg-hello', el => {                          // 每个元素只执行一次
  const { tick, drag, emit, val, spring, clamp } = LGUI.helpers;
  const x = spring(0, 260, 24);                           // 初值、刚度、阻尼
  val(el, () => x.t, v => { x.t = v; });                  // 提供 el.lg.value
  drag(el, {                                              // 指针拖动，鼠标和触屏通用
    start: e => ({ x0: e.clientX - x.x }),                // 返回值传给 move 和 end
    move: (e, c) => { x.t = e.clientX - c.x0; emit(el, 'input', { value: x.t }); },
    end: () => emit(el, 'change', { value: x.t }),
  });
  tick(el, dt => { x.step(dt); el.style.transform = `translateX(${x.x}px)`; });  // 每帧
});
```

约定：动画用 `spring`，不用 CSS 关键帧；拖动时内部的玻璃设 `el._p = 1`（0 到 1，越大越通透），松手回 0；类名以 `lg-` 开头；同时支持键盘方向键和 `aria-` 属性；写完把标准代码加进 `lib/catalog.js`，运行 `node docs/build.js`。

## React 和 Vue

组件是普通 HTML，直接写在 JSX 或模板里即可，在应用入口引入一次三个文件。

- 这些组件会自己生成内部结构：滑杆、分页、滚轮、图表、日历、评分、验证码、旋钮、仪表等。对它们只渲染最外层标签，不要让框架管理里面的内容。
- 监听事件用 `ref`：React 在 `useEffect` 里 `ref.current.addEventListener('lg:change', fn)`；Vue 可以直接写 `@lg:change="fn"`。
- 框架更新属性不会改变组件的值，要改值请写 `ref.current.lg.value = v`。
- 浮层会被移到 `<body>`。在框架里请把浮层放在 `<body>` 下（React 用 `createPortal`），给它 `id`，再用 `data-open="#id"` 打开。
- 只在浏览器端运行，服务端渲染时跳过。

## 交付前检查

- [ ] 没有第 2 条里的 CSS
- [ ] 有背景色的元素都有 `data-f`，面板里没有多余的 `data-g`
- [ ] 裁切容器有 `data-clip`，固定元素有 `data-base`
- [ ] 深色模式（`<html data-theme="dark">`）下看过一遍
- [ ] 390px 宽度下没有横向滚动
- [ ] 图标按钮都有 `aria-label`

## 图标名称

`left` `right` `up` `down` `chev` `chevup` `arrowdown` `updown` `x` `plus` `minus` `check` `more` `dot` `grip` `resize` `tune` `home` `compass` `lib` `grid` `user` `camera` `image` `pen` `search` `copy` `share` `star` `starf` `heart` `trash` `cal` `msg` `map` `sun` `moon` `cloud` `vol` `mail` `link` `bell` `gear` `lock` `eye` `wifi` `info` `send` `cmd` `chart` `box` `code` `music` `play` `pause` `prev` `next`
