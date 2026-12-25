# 液态玻璃组件库：AI 使用规则

本项目的界面必须使用这套组件库。按这个顺序工作：

1. 读完本文件
2. 做整页：先到 `patterns/` 找最接近的页面，复制它再改内容（说明见 `docs/页面范式.md`）
3. 做局部：到 `docs/组件手册.md` 复制组件的标准代码
4. 需要动效：到 `docs/动画手册.md` 选名称，不要自己写关键帧
5. 微信小程序项目用 `miniprogram/liquid-glass`，先读 `docs/小程序.md`；原生 App 读 `docs/App还原说明.md`

## 一分钟理解

- 普通 HTML 负责布局、文字和交互；`glass.js` 在最上层盖一张不挡鼠标的 WebGL 画布，把整页重新画一遍，玻璃的折射在画布里计算。
- 所以：**元素的位置、圆角、背景色、文字色照常用 CSS 写；玻璃质感只能用 `data-g` 属性得到。**
- 组件写出来就会自动初始化，动态插入的也会。不要写初始化代码。

## 引入

```html
<link rel="stylesheet" href="dist/liquid-glass.css">
<script src="dist/liquid-glass.js"></script>   <!-- 放在 body 末尾，页面自己的脚本之前 -->
```

新页面从 `patterns/` 里最接近的一页，或 `template.html` 复制开始。

## 必须遵守

1. **只用现成组件。** 手册里有的，不要重写。手册里没有的，用基础类和 `data-g`、`data-f` 拼。
2. **不要写这些 CSS，画布不会显示它们：** `backdrop-filter`、`box-shadow`、`filter`、渐变或图片背景、伪元素内容、`text-decoration`、`text-transform`、`text-overflow: ellipsis`、CSS 的 `rotate`/`skew` 变换（旋转用 `data-turn="度数"`）、`mix-blend-mode`、`clip-path`。可以用的变换只有 `translate` 和 `scale`。
3. **元素有背景色或边框时，必须加 `data-f`**，否则看不到。文字、图标、输入框、图片不需要标记。
4. **玻璃不叠玻璃。** 面板（`data-g="panel"`）里的按钮用 `lg-flat` 加 `data-f`，输入框用 `lg-field` 加 `data-f`。例外：滑杆旋钮、标签镜片、播放键等组件自带的小玻璃。
5. **会裁切内容的容器加 `data-clip`**（`overflow: hidden` 或 `auto` 的元素）。
6. **固定在页面上层的元素加 `data-base="20"`**（顶栏、底栏）。弹窗、菜单、通知由组件自己处理。
7. **颜色只用变量**：`--lg-ink`、`--lg-ink2`、`--lg-accent`、`--lg-on`、`--lg-fill`、`--lg-fill2`、`--lg-hair`、`--lg-red`、`--lg-green`、`--lg-amber`。它们自动适配深色模式。不要写死白字：直接写在场景画面上的文字用 `var(--lg-on-scene)`，换皮肤时会自动变色。要换主题色，调用 `LGUI.setHue(0 到 360)`。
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
场景里直接写的文字用 `var(--lg-on-scene)`；放进玻璃后自动变回 `--lg-ink`。每个场景上下各留 120px 以上的内边距，给液面留位置。

## 三端布局

整页用这个结构，导航会自己变形：手机和平板是底部悬浮标签栏，电脑是左侧栏。不要在平板上放左侧导航。

```html
<div class="lg-app" data-scene="first" data-art="silk" data-seed="0.3">
  <nav class="lg-nav" data-g="bar" data-base="20" aria-label="主导航">
    <div class="hd">拾物</div>                       <!-- 只在电脑显示 -->
    <button aria-selected="true"><svg data-i="home"></svg><span>首页</span></button>
    <button><svg data-i="user"></svg><span>我的</span></button>
  </nav>
  <main class="lg-main">…</main>
</div>
```

- 断点：600px 起是平板，1200px 起且支持鼠标悬停的是电脑（横屏平板仍用底部导航）；内容分栏从 1024px 开始。不要另加
- 自己算整屏高度时减去 `var(--lg-navh)`，它是底部导航占的高度，电脑上为 0
- 列表加详情用 `lg-two`，列表项写 `data-detail`，详情里放 `lg-back` 按钮
- 只在某端显示：`lg-only-phone`、`lg-hide-phone`、`lg-only-desktop`
- 等宽卡片用 `lg-auto-grid`，`style="--min:260px"` 控制最小宽度
- 不需要导航的整页（登录、商品、结算）参考 `patterns/product.html` 的 `.one`

## 皮肤

`<html data-skin="名称">` 或 `LGUI.setSkin('名称')`，组件代码不用改。

| 皮肤 | 样子 | 适合 |
|---|---|---|
| `glass`（默认） | 真折射玻璃 | 展示、消费类、需要氛围的产品 |
| `lite` | 半透明加模糊，不耗显卡 | 低端手机、长列表、内嵌网页 |
| `flat` | 纯白底、极轻投影、小圆角 | 工具、后台 |
| `soft` | 纯白底、扩散的轻投影、大圆角 | 生活、健康、儿童 |
| `pro` | 纯白底、细线、直角感 | 专业工具、数据密集 |

显卡跟不上时会从 `glass` 自动换成 `lite`，触发 `lg:skin` 事件；写 `<html data-tier="full">` 可关闭。
新增皮肤：在 `lib/lg.css` 的“皮肤”一节复制一段 `[data-skin=…]` 改变量，再运行 `node tools/build.js`。
深浅色：`LGUI.setTheme('dark' | 'light' | '')`，空为跟随系统。

## 动画

```html
<div data-motion="rise">进入视野时上浮</div>
<div data-motion="rise" data-gap="55">子元素依次进场</div>
<button data-hit="jelly">点击有反馈</button>
```

```js
await LGMotion.play(el, 'shake');                 // 名称见 docs/动画手册.md
await LGMotion.flip(box, () => item.remove());    // 改动布局时平滑补位
await LGMotion.page(oldPage, newPage, 'push');    // push / pop / modal / dismiss / fade
LGMotion.count(el, 1280); LGMotion.morph(card, detail); LGMotion.draw(svg);
```

- 弹簧只能选六种：`follow` `snappy` `standard` `gentle` `bouncy` `liquid`，写成 `spring(0, 'standard')`，不要写数字
- 动画会改写元素的 `transform`。自己用 `transform` 定位的元素，请在外面包一层再加动画

## 新增组件

```js
LGUI.define('.lg-hello', el => {                          // 每个元素只执行一次
  const { tick, drag, emit, val, spring, clamp } = LGUI.helpers;
  const x = spring(0, 'standard');                        // 初值、弹簧名称
  val(el, () => x.t, v => { x.t = v; });                  // 提供 el.lg.value
  drag(el, {                                              // 指针拖动，鼠标和触屏通用
    start: e => ({ x0: e.clientX - x.x }),                // 返回值传给 move 和 end
    move: (e, c) => { x.t = e.clientX - c.x0; emit(el, 'input', { value: x.t }); },
    end: () => emit(el, 'change', { value: x.t }),
  });
  tick(el, dt => { x.step(dt); el.style.transform = `translateX(${x.x}px)`; });  // 每帧
});
```

约定：动画用 `spring` 和 `LGMotion`，不用 CSS 关键帧；拖动时内部的玻璃设 `el._p = 1`（0 到 1，越大越通透），松手回 0；类名以 `lg-` 开头；同时支持键盘方向键和 `aria-` 属性；写完放进 `lib/lg-plus.js`，把标准代码加进 `lib/catalog-plus.js`，运行 `node tools/build.js`。`dist/` 是生成的，不要直接改。

## React 和 Vue

组件是普通 HTML，直接写在 JSX 或模板里即可，在应用入口引入一次这两个文件。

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
- [ ] 390、820、1440 三种宽度都看过，没有横向滚动
- [ ] 换成 `flat` 皮肤后文字仍然清楚（说明没有写死颜色）
- [ ] 图标按钮都有 `aria-label`

## 图标名称

`left` `right` `up` `down` `chev` `chevup` `arrowdown` `updown` `x` `plus` `minus` `check` `more` `dot` `grip` `resize` `tune` `home` `compass` `lib` `grid` `user` `camera` `image` `pen` `search` `copy` `share` `star` `starf` `heart` `trash` `cal` `msg` `map` `sun` `moon` `cloud` `vol` `mail` `link` `bell` `gear` `lock` `eye` `wifi` `info` `send` `cmd` `chart` `box` `code` `music` `play` `pause` `prev` `next` `undo` `refresh` `folder` `file` `back` `del` `cart` `phone` `tablet` `desktop` `filter` `wallet` `bulb` `temp` `door`
