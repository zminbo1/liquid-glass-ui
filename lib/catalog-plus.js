/* 组件清单（续）：三端骨架与扩展组件。格式与 catalog.js 相同 */
(() => {
const C = typeof window !== 'undefined' && window.LGCatalog || require('./catalog.js'), g = i => `<svg data-i="${i}"></svg>`, add = C.add; let c;
const av = (i, k) => `<span class="lg-av" data-f style="background-color:${k}">${g(i)}</span>`;

c = '三端骨架';
add(c, 'nav', '自适应主导航', '放进 lg-app 后自动换形态：手机是底部标签栏，平板是窄侧栏，电脑是带文字的侧栏。hd 和 ft 只在平板以上显示，里面 mini 给窄侧栏、full 给电脑。单独使用时是一条横向标签栏。', `
<nav class="lg-nav" data-g="bar" aria-label="主导航">
  <button aria-selected="true">${g('home')}<span>首页</span></button>
  <button>${g('compass')}<span>发现</span></button>
  <button>${g('msg')}<span>消息</span><i class="dot" data-f>3</i></button>
  <button>${g('user')}<span>我的</span></button>
</nav>`, `nav.addEventListener('lg:change', e => console.log(e.detail.value, e.detail.label));`);
add(c, 'app', '应用骨架', '整页结构。main 会按设备自动让出导航的位置。完整例子见 patterns 文件夹。', `
<div class="lg-card" data-g="panel"><p>整页使用，不能放进卡片里预览。结构是：</p><p class="lg-mut lg-s">&lt;div class="lg-app" data-scene="first" data-art="silk"&gt;<br>&lt;nav class="lg-nav" data-g="bar" data-base="20"&gt;…&lt;/nav&gt;<br>&lt;main class="lg-main"&gt;…&lt;/main&gt;<br>&lt;/div&gt;</p></div>`);
add(c, 'two-pane', '列表加详情', '768px 以上左右并排；手机一次只看一栏，点击带 data-detail 的元素进入详情，lg-back 返回。', `
<div class="lg-two" style="width:100%">
  <div class="lg-cells" data-g="panel"><button data-detail>设计评审</button><i></i><button data-detail>周末计划</button><i></i><button data-detail>旅行照片</button></div>
  <div class="lg-card" data-g="panel"><button class="lg-flat lg-back" data-f>${g('left')}返回</button><h3>设计评审</h3><p class="lg-mut">右侧显示选中项的内容。</p></div>
</div>`);
add(c, 'large-title', '大标题栏', '内容向上滚动后，小标题在栏里浮现。', `
<div class="lg-large" data-f style="width:100%"><div class="vw" tabindex="0"><h2 class="lg-h1">笔记</h2><p>向上滚动这块内容，看看顶部的标题。</p><p>大标题属于内容，跟着一起滚走。</p><p>滚过之后，小标题在玻璃栏里浮现，告诉你在哪一页。</p><p>往回滚，它又会消失。</p><p>手机和平板的主页面都适合用它。</p><p>电脑端通常直接用侧栏标明位置。</p></div>
  <div class="bar"><button class="lg-ic" data-g="bar" aria-label="返回">${g('back')}</button><span class="tt" data-g="bar">笔记</span><button class="lg-ic" data-g="bar" aria-label="新建">${g('plus')}</button></div></div>`);

c = '导航';
add(c, 'anchor', '页内目录', '链接写 #区块id，滚动时自动高亮所在的一项。', `
<nav class="lg-anchor" aria-label="目录"><a href="#">概览</a><a href="#">安装</a><a href="#">使用方法</a><a href="#">常见问题</a></nav>`);
add(c, 'marquee', '滚动公告', '一条较长的通知。鼠标移上去会暂停。data-speed 是每秒像素。', `
<div class="lg-marquee" data-g="bar">${g('bell')}<div class="tr"><span class="tx">今晚 23:00 到 23:30 进行系统维护，期间可以浏览，暂时不能提交订单。</span></div></div>`);

c = '表单';
add(c, 'form', '表单校验', '输入框写 data-rule，可用 required、email、phone、min:8、same:#id，用空格组合。通过后触发 lg:submit，值是各字段；不通过会摇头并聚焦第一个错误。', `
<form class="lg-form">
  <div><label class="lg-field" data-f>${g('user')}<input type="text" name="name" placeholder="姓名" aria-label="姓名" data-rule="required"></label></div>
  <div><label class="lg-field" data-f>${g('mail')}<input type="text" name="email" placeholder="邮箱" aria-label="邮箱" data-rule="required email"></label></div>
  <button class="lg-flat lg-pri" data-f data-submit>提交</button>
</form>`, `form.addEventListener('lg:submit', e => console.log(e.detail.value)); // { name, email }`);
add(c, 'autocomplete', '输入联想', '候选写在 data-options，用 | 分隔。上下键选择，回车确认。', `
<label class="lg-field lg-auto" data-f data-options="厦门|厦门北|上海|上海虹桥|杭州|杭州东|深圳|深圳北|成都|重庆">${g('map')}<input type="text" placeholder="输入城市，例如 上" aria-label="城市"></label>`);
add(c, 'strength', '密码强度', '按长度和字符种类给出 1 到 4 级，并说明怎样更强。', `
<div class="lg-strength"><label class="lg-field" data-f>${g('lock')}<input type="password" value="seaside7" aria-label="设置密码"><button class="lg-ic" data-eye aria-label="显示或隐藏密码">${g('eye')}</button></label></div>`);
add(c, 'date-range', '日期范围', '点两次选起止。值是 [开始, 结束]。', `
<div class="lg-daterange"></div>`);
add(c, 'cascade', '级联选择', '数据写成 JSON：对象是有下级的项，数组是末级。data-value 用 / 分隔初始路径。选到末级触发 lg:change。', `
<div class="lg-cascade" data-value="福建/厦门"><script type="application/json">{"福建":{"厦门":["思明区","湖里区","集美区"],"福州":["鼓楼区","台江区"]},"浙江":{"杭州":["西湖区","滨江区"],"宁波":["海曙区"]}}</script></div>`);
add(c, 'keypad', '数字键盘', '默认是密码，data-total 位数，填满触发 lg:change；data-mode="amount" 是金额。出错时调用 el.lg.error()。', `
<div class="lg-keypad" data-total="4" aria-label="输入密码"></div>`, `pad.addEventListener('lg:change', e => { if (e.detail.value !== '1234') pad.lg.error(); });`);
add(c, 'signature', '手写签名', 'el.lg.value 是 PNG 图片（data: 格式），没签时为空。', `
<div class="lg-sign" data-placeholder="在这里签名"></div>`);
add(c, 'uploads', '上传列表', '真实上传时用脚本更新进度。', `
<div class="lg-uploads" data-value="海边.jpg:100|行程安排.pdf:64|片段.mp4:18"></div>`, `const i = list.lg.add('新文件.zip');  // 返回序号
list.lg.set(i, 45);                     // 更新到 45%，到 100 自动显示已完成`);
add(c, 'swatches', '颜色选择', '颜色写在 data-options，用 | 分隔。', `
<div class="lg-swatches" data-options="#1a43e0|#e0451b|#11783f|#c23a5e|#12131a|#a86400" data-value="#1a43e0" aria-label="颜色"></div>`);

c = '浮层';
add(c, 'action-sheet', '操作列表', '手机上从底部弹出的一组操作，取消单独一块。', `
<button class="lg-btn" data-g="btn" data-open>更换头像</button>
<div class="lg-ov" data-kind="sheet" hidden><div class="lg-actions">
  <div data-g="panel"><p>选择新的头像</p><button data-f data-close>拍照</button><button data-f data-close>从相册选择</button><button data-f data-close class="bad">移除当前头像</button></div>
  <div data-g="panel"><button data-f data-close>取消</button></div>
</div></div>`);
add(c, 'popconfirm', '气泡确认', '影响不大的删除用它，不必打断整页。', `
<button class="lg-btn" data-g="btn" data-open>${g('trash')}删除标签</button>
<div class="lg-pop lg-confirm" data-g="panel" hidden><b>删除“旅行”标签？</b><p class="lg-mut lg-s">照片不会被删除。</p><div class="lg-row"><button class="lg-flat" data-f data-close>保留</button><button class="lg-flat lg-bad" data-f data-close data-say="标签已删除">删除</button></div></div>`);
add(c, 'coach', '新手引导', '依次高亮页面上的元素并说明。返回 Promise。一次不超过 4 步。', `
<div class="lg-wrap" id="coach-demo"><button class="lg-btn" data-g="btn" data-tint onclick="LGUI.coach([{el:this,title:'从这里开始',text:'点这个按钮可以随时重看引导。'},{el:this.nextElementSibling,title:'然后试试它',text:'高亮框会平滑移动到下一个位置。'}])">开始引导</button><button class="lg-btn" data-g="btn">另一个按钮</button></div>`, `LGUI.coach([
  { el: '#new', title: '新建笔记', text: '点这里开始写第一篇。' },
  { el: '#search', title: '搜索', text: '标题和正文都能搜到。' },
]);`);
add(c, 'gallery', '相册与大图', '点开后从原位置放大，可滑动、可用方向键切换。放 <img> 或 data-art，aria-label 作为标题。', `
<div class="lg-gallery" style="width:100%"><button aria-label="落日"><i data-art="dunes" data-seed="0.3" style="height:150px"></i></button><button aria-label="浅水"><i data-art="water" data-seed="0.5" style="height:110px"></i></button><button aria-label="悬浮"><i data-art="balls" data-seed="0.8" style="height:180px"></i></button><button aria-label="绸缎"><i data-art="silk" data-seed="0.2" style="height:120px"></i></button><button aria-label="折扇"><i data-art="pleats" data-seed="0.6" style="height:160px"></i></button><button aria-label="圆弧"><i data-art="arcs" data-seed="0.9" style="height:130px"></i></button></div>`);
add(c, 'detent', '半屏面板', '可以停在几个高度的底部面板，适合地图、播放器。父元素要有 position:relative 和高度。', `
<div style="position:relative;height:400px;width:100%;max-width:390px;border-radius:34px;overflow:hidden" data-clip><i data-art="water" data-seed="0.35" style="position:absolute;inset:0;border-radius:34px"></i>
  <div class="lg-detent" data-g="panel" data-stops=".30,.62,.95"><div class="bd"><h3 class="lg-h2">鼓浪屿东侧</h3><p class="lg-mut">步行 12 分钟，今天日落 17:24</p><div class="lg-wrap" style="margin:14px 0"><button class="lg-flat lg-pri" data-f>路线</button><button class="lg-flat" data-f>收藏</button></div><p>退潮后可以走到礁石上，记得穿防滑的鞋。东侧观景台人少，适合等日落。</p><p class="lg-mut">向上拖动可以看到更多内容。</p></div></div></div>`);

c = '数据与反馈';
add(c, 'number', '数字滚动', '进入视野时从 0 滚动到目标；改 el.lg.value 会继续滚动。可写 data-prefix、data-suffix、data-digits。', `
<div class="lg-stat"><span class="lg-mut">本月收入</span><b class="lg-num" data-value="128640" data-prefix="¥ "></b><span class="up">比上月多 8.2%</span></div>`);
add(c, 'spark', '迷你折线', '放在数字旁边表示趋势，不带坐标。', `
<div class="lg-stat"><span class="lg-mut">每日访问</span><b>4,218</b><span class="lg-spark" data-values="12,18,14,22,19,28,31,27,36,42"></span></div>`);
add(c, 'donut', '环形占比', '不超过 5 段。data-center 是中间的文字。', `
<div class="lg-donut" data-values="46,28,16,10" data-labels="照片|视频|文档|其他" data-center="128 GB"></div>`);
add(c, 'heat', '热力图', '每列 7 格，表示一周。不写 data-values 时显示示例数据。', `
<div class="lg-heat" data-total="112" aria-label="最近 16 周的活跃程度"></div>`);
add(c, 'countdown', '倒计时', 'data-to 写结束时间，或 data-seconds 写剩余秒数。结束时触发 lg:change。', `
<div class="lg-count" data-seconds="5400"></div>`);
add(c, 'timeline', '时间线', '已完成的写 class="on"，最新的放最上面。', `
<ul class="lg-timeline"><li class="on"><b>已送达驿站</b><span>今天 14:20</span></li><li class="on"><b>派送中</b><span>今天 08:05</span></li><li class="on"><b>到达厦门</b><span>昨天 21:40</span></li></ul>`);
add(c, 'desc', '键值列表', '订单、资料这类“名称：内容”。', `
<dl class="lg-desc"><div><dt>订单号</dt><dd>2612 0418</dd></div><div><dt>付款方式</dt><dd>微信支付</dd></div><div><dt>配送</dt><dd>次日达</dd></div></dl>`);
add(c, 'tree', '树形列表', '嵌套的 ul。方向键可以移动、展开和收起。', `
<ul class="lg-tree"><li><button aria-expanded="true">设计</button><ul><li><button aria-selected="true">首页.fig</button></li><li><button>图标</button><ul><li><button>线性.svg</button></li><li><button>实心.svg</button></li></ul></li></ul></li><li><button>文档</button><ul><li><button>需求.md</button></li></ul></li><li><button>说明.txt</button></li></ul>`);
add(c, 'datagrid', '数据表格', '带筛选、排序、多选、分页。数据写成 JSON，num 表示数字列。data-per 是每页行数。', `
<div class="lg-grid" data-per="4"><script type="application/json">{"cols":[{"k":"n","n":"名称"},{"k":"t","n":"类型"},{"k":"s","n":"销量","num":true}],"rows":[{"n":"玻璃杯","t":"器皿","s":1280},{"n":"亚麻桌布","t":"织物","s":640},{"n":"陶土花瓶","t":"器皿","s":412},{"n":"棉麻抱枕","t":"织物","s":903},{"n":"橡木托盘","t":"木作","s":355},{"n":"黄铜烛台","t":"金属","s":188},{"n":"羊毛毯","t":"织物","s":720}]}</script></div>`);
add(c, 'vlist', '长列表', '上万行也只创建看得见的几行。data-total 行数，data-row 行高。', `
<div class="lg-vlist" data-total="10000" data-row="58"></div>`, `list.lg.render = (i, row) => { row.textContent = data[i].name; };`);
add(c, 'result', '结果页', '对勾会描出来。data-kind="bad" 是失败。给一个下一步。', `
<div class="lg-result"><b>付款成功</b><p class="lg-mut">预计明天下午送达</p><button class="lg-flat" data-f style="margin-top:10px">查看订单</button></div>`);
add(c, 'skeleton-card', '列表骨架', '列表加载时，按真实结构占位。', `
<div class="lg-col"><div class="lg-skelcard"><i class="c"></i><i style="width:46%"></i><i style="width:78%"></i></div><div class="lg-skelcard"><i class="c"></i><i style="width:38%"></i><i style="width:64%"></i></div></div>`);

c = '容器';
add(c, 'cells', '设置列表', '设置、个人中心最常用。每行之间放一个空的 <i>。', `
<div class="lg-cells" data-g="panel" style="width:100%;max-width:440px">
  <div>${av('wifi', '#1b49e0')}<span>无线局域网</span><button class="lg-switch" aria-checked="true" aria-label="无线局域网" style="margin-inline-start:auto"></button></div><i></i>
  <button>${av('bell', '#e0451b')}<span class="tx">通知<small>横幅、声音</small></span><span class="vl">已开启${g('right')}</span></button><i></i>
  <button>${av('lock', '#12131a')}<span>隐私与安全</span><span class="vl">${g('right')}</span></button>
</div>`);
add(c, 'swipe', '滑动操作', '向左滑出操作，也可以用方向键。按钮加 data-remove 会移除这一行。', `
<div class="lg-col" style="width:100%;max-width:420px"><div class="lg-swipe"><div class="ac"><button style="background-color:#1b49e0">${g('star')}收藏</button><button style="background-color:#c92a12" data-remove>${g('trash')}删除</button></div><div class="fr">${av('msg', '#5b86d6')}<div><b>林夏</b><p class="lg-mut lg-s">向左滑动这一行</p></div></div></div></div>`);
add(c, 'refresh', '下拉刷新', '在顶部向下拉。监听 lg:refresh，加载完调用 done()。', `
<div class="lg-refresh" style="width:100%;max-width:390px"><div class="vw"><div class="lg-cells"><div>今天的第一条动态</div><i></i><div>按住这里向下拉</div><i></i><div>松手后开始刷新</div><i></i><div>完成后自动收起</div></div></div></div>`, `list.addEventListener('lg:refresh', async e => { await load(); e.detail.done(); });`);
add(c, 'stack', '页面栈', '手机上的层级页面。data-to 进入，data-back 返回，从左边缘右滑也能返回。', `
<div class="lg-stack" style="width:100%;max-width:370px">
  <section data-page="home"><div class="lg-topbar"><h3 class="lg-h1" style="font-size:30px">设置</h3></div><div class="lg-cells" data-f style="background-color:var(--lg-fill);margin-top:10px"><button data-to="display"><span>显示与亮度</span><span class="vl">${g('right')}</span></button><i></i><button data-to="about"><span>关于本机</span><span class="vl">${g('right')}</span></button></div></section>
  <section data-page="display"><div class="lg-topbar"><button class="lg-ic" data-back aria-label="返回">${g('back')}</button><b class="tt">显示与亮度</b><span style="width:46px"></span></div><div class="lg-row" style="padding:14px 6px">${g('sun')}<span class="lg-slider" data-value="60" aria-label="亮度"></span></div></section>
  <section data-page="about"><div class="lg-topbar"><button class="lg-ic" data-back aria-label="返回">${g('back')}</button><b class="tt">关于本机</b><span style="width:46px"></span></div><dl class="lg-desc" style="padding:8px"><div><dt>名称</dt><dd>我的手机</dd></div><div><dt>容量</dt><dd>256 GB</dd></div></dl></section>
</div>`);
add(c, 'split', '可调分栏', '拖动中间的把手调整宽度，适合平板和电脑。', `
<div class="lg-split" data-f data-value="38" style="width:100%"><div class="p"><b>目录</b><p class="lg-mut">左栏内容</p></div><div class="p"><b>正文</b><p class="lg-mut">拖动把手，两栏会一起变化。</p></div></div>`);
add(c, 'board', '看板', '卡片可以在列之间拖动，也可以用左右方向键移动。', `
<div class="lg-board" style="width:100%"><div><h4>待办</h4><article>整理图标网格</article><article>写更新说明</article></div><div><h4>进行中</h4><article>三端导航走查</article></div><div><h4>完成</h4><article>确认主题色</article></div></div>`);
add(c, 'product', '商品卡片', '图片在上，价格最大，只放一个动作。', `
<div class="lg-product" data-g="panel" style="width:250px"><i data-art="balls" data-seed="0.62"></i><div class="bd"><b>海雾玻璃杯</b><span class="lg-mut lg-s">手工吹制，320 ml</span><div class="lg-row"><span class="pr">¥ 128</span><button class="lg-ic" data-f data-hit="pulse" style="background-color:var(--lg-accent);color:var(--lg-on)" aria-label="加入购物车">${g('plus')}</button></div></div></div>`);
add(c, 'comment', '评论', '点赞会跳动并改变数字。', `
<div class="lg-comment"><span class="lg-av" data-f style="background-color:#e0451b">陈</span><div><b>陈屿</b><span class="mt">　2 小时前</span><p>杯口很薄，倒冰水的时候特别好看。</p><div class="lk"><button aria-pressed="false">${g('heart')}<span>12</span></button><button>${g('msg')}回复</button></div></div></div>`);
add(c, 'keys', '快捷键', '电脑端说明操作时使用。', `
<div class="lg-row"><span>打开命令面板</span><span class="lg-keys"><kbd data-f>⌘</kbd><kbd data-f>K</kbd></span></div>`);
add(c, 'code', '代码块', '自带复制按钮。', `
<div class="lg-code"><pre><code>const n = document.querySelector('.lg-num');
n.lg.value = 2048;</code></pre></div>`);
})();
