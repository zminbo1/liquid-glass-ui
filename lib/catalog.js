/* 组件清单：每个组件唯一的一份标准代码。
   展示页、组件库面板、docs/组件手册.md 都由它生成。新增组件时在这里加一条，
   然后运行 node docs/build.js 重新生成手册。
   字段：id 标识 / n 名称 / cat 分类 / html 标准代码 / note 用法说明 / js 常用脚本（可选） */
(() => {
const g = i => `<svg data-i="${i}"></svg>`;
const L = [];
const add = (cat, id, n, note, html, js = '') => L.push({ id, n, cat, note, html: html.trim(), js });

/* ---------- 按钮 ---------- */
let c = '按钮';
add(c, 'button', '按钮', '浮在内容之上用 lg-btn 加 data-g；主按钮再加 data-tint，一个区域只放一个。尺寸：lg-sm、默认、lg-lg。', `
<div class="lg-wrap">
  <button class="lg-btn" data-g="btn" data-tint>主要操作</button>
  <button class="lg-btn" data-g="btn">次要操作</button>
  <button class="lg-btn lg-sm" data-g="btn">${g('plus')}小号</button>
</div>`);
add(c, 'flat', '面板内按钮', '放在玻璃面板里面的按钮用 lg-flat 加 data-f，不要再叠一层玻璃。lg-pri 主要、lg-bad 危险、lg-line 描边。', `
<div class="lg-wrap">
  <button class="lg-flat lg-pri" data-f>存储</button>
  <button class="lg-flat" data-f>取消</button>
  <button class="lg-flat lg-line" data-f>更多选项</button>
  <button class="lg-flat lg-bad" data-f>删除</button>
</div>`);
add(c, 'icon-button', '图标按钮', '必须写 aria-label；data-tip 会显示悬停提示。', `
<div class="lg-wrap">
  <button class="lg-ic" data-g="btn" aria-label="收藏" data-tip="收藏">${g('heart')}</button>
  <button class="lg-ic" data-g="btn" aria-label="共享" data-tip="共享">${g('share')}</button>
  <button class="lg-ic" data-g="btn" data-tint aria-label="新建" data-tip="新建">${g('plus')}</button>
</div>`);
add(c, 'button-group', '按钮组', '一组相关操作放进同一块玻璃，用 <i data-f> 分隔。', `
<div class="lg-pill" data-g="bar">
  <button class="lg-ic" aria-label="后退">${g('left')}</button><i data-f></i>
  <button class="lg-ic" aria-label="前进">${g('right')}</button>
</div>`);
add(c, 'fab', '液滴展开菜单', '最后一个按钮是开关，其余的会从它身上分离出来。data-k 越大越容易粘连。', `
<div class="lg-fab" data-group="mini" data-k="34">
  <button data-s aria-label="拍照">${g('camera')}</button>
  <button data-s aria-label="图片">${g('image')}</button>
  <button data-s aria-label="便笺">${g('pen')}</button>
  <button data-s aria-label="展开新建菜单">${g('plus')}</button>
</div>`, `fab.addEventListener('lg:change', e => console.log(e.detail.label));`);

/* ---------- 导航 ---------- */
c = '导航';
add(c, 'segmented', '分段控件', '2 到 5 个互斥选项。镜片自动生成，可点击、拖动或用方向键切换。放在面板里时把 data-g="bar" 换成 data-f。', `
<div class="lg-seg" data-g="bar" aria-label="时间范围">
  <button>日</button>
  <button aria-selected="true">周</button>
  <button>月</button>
</div>`, `seg.addEventListener('lg:change', e => console.log(e.detail.value, e.detail.label));`);
add(c, 'tabbar', '标签栏', '应用的主导航，放在屏幕底部。3 到 5 项，图标加两到三个字。', `
<div class="lg-seg lg-tabbar" data-g="bar" aria-label="主导航">
  <button>${g('home')}首页</button>
  <button aria-selected="true">${g('compass')}发现</button>
  <button>${g('lib')}资料库</button>
  <button>${g('user')}我的</button>
</div>`);
add(c, 'rail', '竖向导航', '桌面端的窄侧栏，只放图标。', `
<div class="lg-seg lg-rail" data-g="bar" aria-label="侧边导航">
  <button aria-label="首页" data-tip="首页" aria-selected="true">${g('home')}</button>
  <button aria-label="日历" data-tip="日历">${g('cal')}</button>
  <button aria-label="信息" data-tip="信息">${g('msg')}</button>
  <button aria-label="设置" data-tip="设置">${g('gear')}</button>
</div>`);
add(c, 'dock', '程序坞', '鼠标经过时按距离放大，点击会跳动。图标底色直接写在 style 里。', `
<div class="lg-dock" data-g="bar" role="toolbar" aria-label="程序坞">
  <button data-f style="background-color:#1b49e0" aria-label="浏览器" data-tip="浏览器">${g('compass')}</button>
  <button data-f style="background-color:#e0451b" aria-label="信息" data-tip="信息">${g('msg')}</button>
  <button data-f style="background-color:#12131a" aria-label="日历" data-tip="日历">${g('cal')}</button>
  <button data-f style="background-color:#5b86d6" aria-label="照片" data-tip="照片">${g('image')}</button>
  <button data-f style="background-color:#c23a5e" aria-label="音乐" data-tip="音乐">${g('music')}</button>
  <button data-f style="background-color:#6a6f80" aria-label="废纸篓" data-tip="废纸篓">${g('trash')}</button>
</div>`);
add(c, 'breadcrumb', '面包屑', '层级超过两层时使用，最后一级不加链接。', `
<nav class="lg-crumb" data-g="bar" aria-label="当前位置">
  <a href="#">资料库</a>${g('right')}<a href="#">相簿</a>${g('right')}<span aria-current="page">海边</span>
</nav>`);
add(c, 'pagination', '分页', 'data-total 总页数，data-value 当前页（从 1 开始）。事件里的 value 从 0 开始。', `
<div class="lg-seg lg-pages" data-g="bar" data-total="5" data-value="2" aria-label="分页"></div>`);
add(c, 'dots', '圆点指示器', '轮播或引导页的位置，不超过 8 个。', `
<div class="lg-dots" data-g="bar" data-total="5" data-value="1" aria-label="页面位置"></div>`);
add(c, 'steps', '步骤条', '有先后顺序的流程。手机上自动隐藏文字，只留数字。', `
<div class="lg-wiz" data-g="bar" data-value="1" aria-label="下单步骤">
  <button><b data-f>1</b><span>选择</span></button><i data-f></i>
  <button><b data-f>2</b><span>填写</span></button><i data-f></i>
  <button><b data-f>3</b><span>完成</span></button>
</div>`);

/* ---------- 表单 ---------- */
c = '表单';
add(c, 'field', '输入框', '支持 text、search、email、password、number、tel、url。校验结果写 data-state="ok" 或 "bad"。', `
<div class="lg-col">
  <label class="lg-field" data-f>${g('search')}<input type="search" placeholder="搜索" aria-label="搜索"><button class="lg-ic" data-clear aria-label="清除">${g('x')}</button></label>
  <label class="lg-field" data-f>${g('lock')}<input type="password" value="seaside" aria-label="密码"><button class="lg-ic" data-eye aria-label="显示或隐藏密码">${g('eye')}</button></label>
  <label class="lg-field" data-f data-state="bad">${g('mail')}<input type="email" value="linxia@" aria-label="邮箱"></label>
</div>`);
add(c, 'textarea', '多行输入', '高度固定，内容超出后在内部滚动。', `
<label class="lg-area" data-f><textarea aria-label="备注" placeholder="写点什么">周末去海边，记得带上相机和一条薄毯子。</textarea></label>`);
add(c, 'select', '选择框', '选项写在 data-options，用 | 分隔。读写 el.lg.value。', `
<button class="lg-select" data-options="最近添加|名称|文件大小|拍摄日期" data-value="最近添加" aria-label="排序方式"></button>`);
add(c, 'date', '日期选择', '值的格式是 YYYY-MM-DD，不写则为今天。', `
<button class="lg-date" aria-label="出发日期"></button>`);
add(c, 'wheel', '滚轮选择器', '一列内用 | 分隔选项，多列用 ; 分隔。data-value 是每列的初始序号。支持拖动、滚轮、方向键。', `
<div class="lg-wheel" data-options="上午|下午;1|2|3|4|5|6|7|8|9|10|11|12;00|05|10|15|20|25|30|35|40|45|50|55" data-value="1,3,6" aria-label="时间"></div>`, `wheel.addEventListener('lg:change', e => console.log(e.detail.value)); // ['下午','4','30']`);
add(c, 'slider', '滑杆', 'data-min、data-max、data-step、data-value。拖动中触发 lg:input，松手触发 lg:change。', `
<div class="lg-row">${g('sun')}<span class="lg-slider" data-value="68" aria-label="亮度"></span></div>`);
add(c, 'range', '区间滑杆', '两个旋钮选一段范围，值是 [小, 大]。', `
<div class="lg-row"><span class="lg-s">价格</span><span class="lg-range" data-min="0" data-max="1000" data-step="10" data-value="240,680" aria-label="价格区间"></span></div>`);
add(c, 'fader', '竖向推杆', '控制中心风格的大推杆，图标放在里面。拉过头会有弹性。', `
<div class="lg-row">
  <div class="lg-fader" data-g="btn" data-value="62" aria-label="亮度">${g('sun')}</div>
  <div class="lg-fader" data-g="btn" data-value="34" aria-label="音量">${g('vol')}</div>
</div>`);
add(c, 'dial', '旋钮', '绕圈拖动调节，data-unit 是单位。', `
<div class="lg-dial" data-min="16" data-max="30" data-value="23" data-unit="°" aria-label="温度"></div>`);
add(c, 'switch', '开关', '立即生效的设置用开关，需要提交的用勾选。', `
<div class="lg-row"><span class="lg-grow">无线局域网</span><button class="lg-switch" aria-checked="true" aria-label="无线局域网"></button></div>
<div class="lg-row"><span class="lg-grow">夜览</span><button class="lg-switch" aria-label="夜览"></button></div>`);
add(c, 'check', '勾选与单选', '单选加 role="radio"，同一组写相同的 data-name。', `
<div class="lg-wrap" style="gap:0 26px">
  <button class="lg-check" aria-checked="true">自动保存</button>
  <button class="lg-check">离线可用</button>
</div>
<div class="lg-wrap" style="gap:0 26px" role="radiogroup" aria-label="画质">
  <button class="lg-check" role="radio" data-name="quality" aria-checked="true">标准画质</button>
  <button class="lg-check" role="radio" data-name="quality">原始画质</button>
</div>`);
add(c, 'stepper', '步进器', 'data-min、data-max、data-value。适合 20 以内的小数量。', `
<div class="lg-row"><span class="lg-grow">份数</span><div class="lg-stepper" data-value="2" data-min="1" data-max="20" aria-label="份数"></div></div>`);
add(c, 'chips', '筛选标签', '默认多选，加 data-single 变单选。值是选中文字的数组。', `
<div class="lg-chips" aria-label="筛选"><button aria-pressed="true">全部</button><button>海边</button><button>城市</button><button aria-pressed="true">夜景</button><button>人像</button></div>`);
add(c, 'tags', '标签输入', '回车添加，退格删除最后一个。', `
<div class="lg-tags" data-value="旅行,胶片" data-placeholder="添加标签"></div>`);
add(c, 'otp', '验证码', 'data-total 位数。填满后触发 lg:change，支持整段粘贴。', `
<div class="lg-otp" data-total="6" aria-label="验证码"></div>`);
add(c, 'rating', '评分', 'data-total 总数，data-value 当前值。', `
<div class="lg-rating" data-value="4" aria-label="评分"></div>`);
add(c, 'hue', '色相条', '值是 0 到 360 的色相。', `
<div class="lg-hue" data-value="227" aria-label="主题色"></div>`, `// 用它改变整页主题色
hue.addEventListener('lg:input', e => LGUI.setHue(e.detail.value));`);
add(c, 'drop', '拖放上传', '图片会立即预览。事件里的 value 是 File 对象，上传由你处理。', `
<label class="lg-drop">${g('image')}<span>拖入图片，或点击选择</span><span class="lg-mut lg-s">只在本机预览，不会上传</span><input type="file" accept="image/*" aria-label="选择图片"></label>`);

/* ---------- 浮层 ---------- */
c = '浮层';
add(c, 'alert', '警告框', 'data-open 留空时，打开紧跟在按钮后面的浮层。标题写成问句，按钮写动作。data-say 关闭后顺带发一条通知。', `
<button class="lg-btn" data-g="btn" data-open>删除草稿</button>
<div class="lg-ov" hidden><div class="lg-dialog" data-g="panel">
  <h3>要删除这份草稿吗？</h3><p>它会从所有设备上移除，此操作无法撤销。</p>
  <div class="lg-acts"><button class="lg-flat" data-f data-close>取消</button><button class="lg-flat lg-bad" data-f data-close data-say="草稿已删除">删除</button></div>
</div></div>`, `LGUI.open(document.querySelector('#myDialog')); // 也可以用脚本打开`);
add(c, 'prompt', '输入弹窗', '打开后焦点自动落在第一个输入框。', `
<button class="lg-btn" data-g="btn" data-open>新建相簿</button>
<div class="lg-ov" hidden><div class="lg-dialog" data-g="panel">
  <h3>新建相簿</h3><p>给它起个名字</p>
  <label class="lg-field" data-f style="margin-top:16px"><input type="text" value="冬天的海" aria-label="相簿名称"></label>
  <div class="lg-acts"><button class="lg-flat" data-f data-close>取消</button><button class="lg-flat lg-pri" data-f data-close data-say="相簿已创建">创建</button></div>
</div></div>`);
add(c, 'sheet', '底部面板', '手机上的次级操作。向下拖把手可以关闭。', `
<button class="lg-btn" data-g="btn" data-open>共享图片</button>
<div class="lg-ov" data-kind="sheet" hidden><div class="lg-sheet" data-g="panel">
  <i class="grab" data-f></i>
  <div class="lg-hd"><h3>共享</h3><button class="lg-ic" data-close aria-label="关闭">${g('x')}</button></div>
  <div class="lg-apps">
    <button data-close data-say="已发送到信息"><span class="lg-av" data-f style="background-color:#1b49e0">${g('msg')}</span>信息</button>
    <button data-close data-say="已添加到邮件"><span class="lg-av" data-f style="background-color:#e0451b">${g('mail')}</span>邮件</button>
    <button data-close data-say="已存入便笺"><span class="lg-av" data-f style="background-color:#12131a">${g('pen')}</span>便笺</button>
    <button data-close data-say="链接已复制"><span class="lg-av" data-f style="background-color:#4a76c9">${g('link')}</span>链接</button>
  </div>
  <button class="lg-flat lg-pri" data-f data-close data-say="图片已存储" style="width:100%;height:50px;border-radius:25px">存储图片</button>
</div></div>`);
add(c, 'drawer', '侧边抽屉', '桌面端的详情或设置，不离开当前页面。', `
<button class="lg-btn" data-g="btn" data-open>打开设置</button>
<div class="lg-ov" data-kind="drawer" hidden><div class="lg-drawer" data-g="panel">
  <div class="lg-hd"><h3>设置</h3><button class="lg-ic" data-close aria-label="关闭">${g('x')}</button></div>
  <div class="lg-row"><span class="lg-grow">推送通知</span><button class="lg-switch" aria-checked="true" aria-label="推送通知"></button></div>
  <div class="lg-row"><span class="lg-grow">声音</span><button class="lg-switch" aria-label="声音"></button></div>
  <div class="lg-row"><span>字号</span><span class="lg-slider" data-value="40" aria-label="字号"></span></div>
  <div class="lg-row"><span class="lg-grow">语言</span><button class="lg-select" data-options="简体中文|繁体中文|English" aria-label="语言"></button></div>
  <span class="lg-grow"></span><button class="lg-flat lg-pri" data-f data-close data-say="设置已保存">完成</button>
</div></div>`);
add(c, 'menu', '下拉菜单', 'lg-pop 会自动找位置，空间不够时翻到上方。', `
<button class="lg-ic" data-g="btn" data-open aria-label="更多操作">${g('more')}</button>
<div class="lg-pop lg-menu" data-g="panel" hidden role="menu">
  <button data-f data-close>${g('copy')}拷贝<span class="k">⌘C</span></button>
  <button data-f data-close>${g('pen')}重新命名</button>
  <button data-f data-close>${g('star')}加入收藏<span class="k">⌘D</span></button>
  <hr data-f><button data-f data-close class="lg-bad">${g('trash')}移到废纸篓</button>
</div>`);
add(c, 'context', '右键菜单', '在元素上写 data-context，菜单紧跟在后面。', `
<div class="lg-card" data-g="panel" data-context tabindex="0" style="padding:22px 30px;text-align:center">在这里点右键</div>
<div class="lg-pop lg-menu" data-g="panel" hidden role="menu">
  <button data-f data-close>${g('plus')}新建文件夹</button>
  <button data-f data-close>${g('info')}显示简介</button>
  <button data-f data-close>${g('share')}共享…</button>
</div>`);
add(c, 'popover', '气泡卡片', '同样是 lg-pop，里面放任意内容。', `
<button class="lg-btn" data-g="btn" data-open>${g('map')}查看地点</button>
<div class="lg-pop lg-peek" data-g="panel" hidden><i data-art="dunes" data-seed="0.3"></i><div><b>鼓浪屿东侧</b><p class="lg-mut lg-s">日落约在下午五点半，退潮后可以走到礁石上。</p></div></div>`);
add(c, 'command', '命令面板', 'data-hotkey="k" 会绑定 ⌘K 或 Ctrl+K。data-key 是额外的搜索关键字，例如拼音。', `
<button class="lg-btn" data-g="bar" data-open data-hotkey="k">${g('search')}搜索命令<span class="lg-mut lg-s">⌘K</span></button>
<div class="lg-ov" data-kind="cmd" hidden><div class="lg-cmd" data-g="panel">
  <label class="lg-field" data-f>${g('search')}<input type="text" placeholder="输入命令" aria-label="输入命令"></label>
  <div class="lg-menu" data-clip>
    <button data-f data-close data-key="xinjian new">${g('plus')}新建文稿<span class="k">⌘N</span></button>
    <button data-f data-close data-key="dakai open">${g('lib')}打开资料库<span class="k">⌘O</span></button>
    <button data-f data-close data-key="gongxiang share">${g('share')}共享当前页面</button>
    <button data-f data-close data-key="shezhi setting">${g('gear')}偏好设置<span class="k">⌘,</span></button>
    <button data-f data-close data-key="waiguan theme">${g('moon')}切换外观</button>
  </div>
</div></div>`);
add(c, 'toast', '通知', '用脚本触发，3.6 秒后自动离开，最多同时显示 3 条。', `
<button class="lg-btn" data-g="btn" onclick="LGUI.toast({title:'下载完成',text:'素材包已存入下载文件夹',icon:'down'})">发送通知</button>`, `LGUI.toast({ title: '下载完成', text: '素材包已存入下载文件夹', icon: 'down', color: '#1b49e0' });`);
add(c, 'notice', '通知卡片', '固定显示在页面里的通知列表。', `
<div class="lg-col">
  <div class="lg-note" data-g="panel"><span class="lg-av" data-f style="background-color:#1b49e0">${g('cal')}</span><div><b>设计评审</b><p>15 分钟后开始，三楼靠窗会议室</p></div></div>
  <div class="lg-note" data-g="panel"><span class="lg-av" data-f style="background-color:#e0451b">${g('msg')}</span><div><b>林夏</b><p>新版图标我放到共享文件夹了</p></div></div>
</div>`);
add(c, 'tooltip', '悬停提示', '任何元素写 data-tip 即可，键盘聚焦时也会出现。', `
<button class="lg-btn" data-g="btn" data-tip="快捷键 ⌘S">把鼠标移上来</button>`);

/* ---------- 镜片与滚动 ---------- */
c = '镜片与滚动';
add(c, 'loupe', '放大镜', '放进 position:relative 的容器里。data-zoom 倍率，data-at 初始位置（0 到 1）。容器里的文字加 data-ss="2" 放大后更清晰。', `
<div class="lg-card" data-f data-ss="2" style="position:relative;background-color:var(--lg-win);color:var(--lg-ink);height:240px;line-height:1.9">
  平整的玻璃几乎不改变你看到的东西。只有在表面弯曲的地方，像水滴的边缘、镜片的斜面，画面才会被压缩、翻转、拉出彩色的细边。
  <div class="lg-loupe" data-zoom="1.6" data-at=".42,.45" style="width:150px;height:150px"></div>
</div>`, `loupe.lg.value = 2.2; // 改变倍率。同一屏只能有一个放大镜`);
add(c, 'compare', '前后对比', '第一个子元素在左，第二个在右。可以放 <img>，也可以放 data-art 画面。', `
<div class="lg-compare" data-value="46"><i data-art="water" data-seed="0.4"></i><i data-art="silk" data-seed="0.4"></i></div>`);
add(c, 'carousel', '轮播', '滑动、箭头、圆点、方向键都能切换。每一项放 <img> 或 data-art。', `
<div class="lg-carousel"><div class="rail" data-clip aria-label="精选画面">
  <figure style="margin:0"><i data-art="dunes" data-seed="0.1"></i><figcaption data-g="bar">晨雾沙丘</figcaption></figure>
  <figure style="margin:0"><i data-art="balls" data-seed="0.8"></i><figcaption data-g="bar">悬浮</figcaption></figure>
  <figure style="margin:0"><i data-art="silk" data-seed="0.2"></i><figcaption data-g="bar">绸缎</figcaption></figure>
  <figure style="margin:0"><i data-art="arcs" data-seed="0.9"></i><figcaption data-g="bar">圆弧练习</figcaption></figure>
  <figure style="margin:0"><i data-art="water" data-seed="0.5"></i><figcaption data-g="bar">浅水</figcaption></figure>
</div></div>`);
add(c, 'scroll', '滚动容器', '外层定高，内层 vw 滚动，玻璃滚动条自动生成。内层会自动加 data-clip。', `
<div class="lg-scroll" data-f style="height:230px;background-color:var(--lg-win);color:var(--lg-ink)"><div class="vw" tabindex="0" style="padding:20px 28px 20px 22px;line-height:1.9">
  <p>光在真空里最快，进入玻璃后慢下来，大约只剩三分之二。</p><p>斜着射入时，波前的一侧先减速，整束光便转了方向。</p><p>入射角与折射角的正弦之比，恰好等于两种介质的折射率之比。</p><p>常见玻璃的折射率约为 1.5，水约为 1.33，钻石约为 2.42。</p><p>彩边来自色散：蓝光的折射率略高于红光，偏折得更多一点。</p><p>于是白色边缘被分成几层颜色。</p>
</div></div>`);

/* ---------- 数据与反馈 ---------- */
c = '数据与反馈';
add(c, 'chart', '折线图', 'data-values 数值，data-labels 标签。玻璃游标跟随指针停在最近的点。', `
<div class="lg-chart" data-values="3.2,4.1,3.6,5.4,6.8,8.2,7.1" data-labels="周一|周二|周三|周四|周五|周六|周日" data-unit=" km"></div>`, `chart.lg.value = [4, 6, 5, 9, 7, 8, 10]; // 更新数据`);
add(c, 'bars', '柱状图', '最大值自动高亮。不超过 12 根。', `
<div class="lg-bars" data-values="42,58,36,71,64,88" data-labels="7月|8月|9月|10月|11月|12月"></div>`);
add(c, 'gauge', '仪表', 'data-value 是 0 到 100。', `
<div class="lg-gauge" data-value="72" data-unit="%"></div>`);
add(c, 'stat', '数字指标', '一个大数字加一句变化说明。变化方向用文字写出来，不只靠颜色。', `
<div class="lg-stat"><span class="lg-mut">本周步行</span><b>38.4 km</b><span class="up">比上周多 12%</span></div>`);
add(c, 'table', '表格', '表头写 data-sort 可以排序；单元格写 data-v 指定排序用的数值；数字列加 class="n"。宽表格外面套一层 lg-scroll。', `
<table class="lg-table">
  <thead><tr><th data-sort>名称</th><th data-sort>修改日期</th><th class="n" data-sort>大小</th></tr></thead>
  <tbody><tr><td>海边.jpg</td><td>12 月 20 日</td><td class="n" data-v="4.2">4.2 MB</td></tr>
  <tr><td>行程.pdf</td><td>12 月 18 日</td><td class="n" data-v="0.8">820 KB</td></tr>
  <tr><td>片段.mp4</td><td>12 月 15 日</td><td class="n" data-v="96">96 MB</td></tr></tbody>
</table>`);
add(c, 'progress', '进度条', '设置 el.lg.value（0 到 100）会平滑过渡。', `
<div class="lg-progress" data-value="64" aria-label="上传进度"></div>`, `bar.lg.value = 90;`);
add(c, 'ring', '进度圆环', '用法与进度条相同。', `
<div class="lg-ring" data-value="64"></div>`);
add(c, 'loader', '融合加载', '等待时间未知时使用。', `
<div class="lg-loader"></div>`);
add(c, 'skeleton', '骨架屏', '内容结构已知、数据还没到时使用。', `
<div class="lg-skel"><i style="width:55%"></i><i></i><i style="width:82%"></i></div>`);
add(c, 'badge', '徽标', 'ok、warn、bad 三种状态；num 是数字角标。', `
<div class="lg-wrap"><span class="lg-badge ok" data-f><i data-f></i>运行中</span><span class="lg-badge warn" data-f><i data-f></i>等待审核</span><span class="lg-badge bad" data-f><i data-f></i>已中断</span><span class="lg-badge num" data-f>12</span></div>`);
add(c, 'avatars', '头像组', '最多显示 4 个，剩下的用数字。', `
<div class="lg-avatars" data-g="bar"><span data-f style="background-color:#1b49e0">林</span><span data-f style="background-color:#e0451b">陈</span><span data-f style="background-color:#12131a">苏</span><span data-f style="background-color:#6a6f80">+5</span></div>`);
add(c, 'banner', '横幅提示', '说清发生了什么、能做什么。data-dismiss 的按钮会关掉它。', `
<div class="lg-banner" data-g="panel">${g('wifi')}<span>网络已断开，修改会在恢复后自动同步。</span><button class="lg-ic" data-dismiss aria-label="关闭提示">${g('x')}</button></div>`);
add(c, 'empty', '空状态', '一句说明加一个可以马上做的动作。', `
<div class="lg-empty"><div class="em" data-g="btn">${g('image')}</div><b>还没有照片</b><p class="lg-mut lg-s">导入第一张，从这里开始整理。</p></div>`);

/* ---------- 容器 ---------- */
c = '容器';
add(c, 'card', '卡片', '最常用的容器。里面的控件用 data-f 填充，不再叠玻璃。', `
<div class="lg-card" data-g="panel"><h3>卡片标题</h3><p class="lg-mut">正文放在这里。长文本保持在每行 35 个汉字以内。</p></div>`);
add(c, 'accordion', '折叠面板', 'aria-expanded="true" 的项默认展开。', `
<ul class="lg-acc">
  <li><button aria-expanded="true">玻璃能叠在玻璃上吗</button><div class="bd"><p>可以。引擎按嵌套深度分层，上层会折射下层的最终画面。</p></div></li>
  <li><button>文字太多怎么办</button><div class="bd"><p>改用 panel 材质，它的模糊和着色更强。</p></div></li>
  <li><button>什么时候不该用</button><div class="bd"><p>正文区域、密集表格和大面积底板。</p></div></li>
</ul>`);
add(c, 'calendar', '日历', '值的格式是 YYYY-MM-DD。', `
<div class="lg-cal"></div>`);
add(c, 'player', '播放器', '只负责界面。监听 lg:change 接入真实音频，value 是 play、pause、prev、next。', `
<div class="lg-player" data-len="214" data-value="82"><i class="cov" data-art="dunes" data-seed="0.35"></i><div class="lg-in"><h3>潮汐表</h3><p class="lg-mut">海岸电台</p><div class="sk"></div><div class="ctl"></div></div></div>`);
add(c, 'list', '拖动排序', '按住右侧把手拖动，拿起的一行会变成玻璃。', `
<ul class="lg-list"><li>整理图标网格</li><li>确认深色模式配色</li><li>回复设计评审意见</li><li>给绿萝浇水</li></ul>`);
add(c, 'chat', '对话', '自己的消息加 class="me" 和 data-tint。脚本追加用 el.lg.add(文字, 是否自己)。', `
<div class="lg-chat"><div class="log" style="height:210px">
  <p data-g="btn">周末去海边吗？</p><p class="me" data-g="btn" data-tint>去！几点出发</p><p data-g="btn">早上八点，我来接你</p>
</div><div class="bar" data-g="bar"><label class="lg-field" data-f><input type="text" placeholder="输入消息" aria-label="输入消息"><button class="lg-ic" aria-label="发送">${g('send')}</button></label></div></div>`, `chat.addEventListener('lg:change', e => { // 用户发出一条消息
  setTimeout(() => chat.lg.add('收到'), 800);
});`);
add(c, 'window', '窗口', '放进 position:relative 的 lg-desk 容器。拖标题栏移动，点击置顶。el.lg.value = true 重新打开。', `
<div class="lg-desk" style="position:relative;height:270px;width:100%">
  <div class="lg-win" data-g="panel" style="left:4%;top:14px;width:240px"><header>便笺</header><p>带相机、薄毯子，还有一壶热茶。</p></div>
  <div class="lg-win" data-g="panel" style="left:34%;top:96px;width:240px"><header>天气</header><div class="lg-stat"><b>19°</b><span class="lg-mut">厦门，多云转晴</span></div></div>
</div>`);
add(c, 'scene', '满屏场景', '整页背景。画面固定在视口，内容从上面滑过，两个场景之间是一道会折射的液面。第一屏写 data-scene="first"。', `
<div class="lg-card" data-g="panel"><p>场景用在整页，见 template.html：</p><p class="lg-mut lg-s">&lt;section data-scene data-art="dunes" data-seed="0"&gt;…&lt;/section&gt;</p></div>`);

const o = { list: L, add, get cats() { return [...new Set(L.map(i => i.cat))]; }, get: id => L.find(i => i.id === id) };
if (typeof window !== 'undefined') window.LGCatalog = o; if (typeof module !== 'undefined') { module.exports = o; require('./catalog-plus.js'); }
})();
