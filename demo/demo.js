/* 展示页脚本：把清单里的标准代码填进页面，并处理首屏液滴、材质面板和组件库面板。
   复用组件时不需要这个文件。 */
{
const { tick, drag, clamp, spring: S, $, $$ } = LGUI.helpers, C = LGCatalog, calm = () => LG.calm();

/* 填充组件 */
$$('[data-use]').forEach(el => { const its = el.dataset.use.split(',').map(C.get), hold = document.createElement('div'); hold.className = 'hold'; hold.innerHTML = its.map(i => i.html).join(''); const cap = document.createElement('span'); cap.className = 'cap'; cap.textContent = its.map(i => i.n).join('、'); el.classList.contains('box') ? el.append(cap, hold) : el.append(hold, cap); });
$$('[data-raw]').forEach(el => el.innerHTML = C.get(el.dataset.raw).html);
$$('a[href="#"]').forEach(a => a.addEventListener('click', e => e.preventDefault()));
$$('.lg-chat').forEach(c => c.addEventListener('lg:change', () => setTimeout(() => c.lg.add('好，到时候见'), 900)));

/* 大标题：吸顶后随内容推进变淡；导语碰到标题前先淡出 */
$$('.sc').forEach(sc => { const h = $('.big', sc), l = $('.lead', sc), g = l.nextElementSibling; h.dataset.fade = l.dataset.fade = ''; if (sc.dataset.art !== 'paper') { l.dataset.halo = ''; $$('.free>.cap', sc).forEach(c => c.dataset.halo = ''); }
  tick(sc, () => { const b = h.getBoundingClientRect().bottom, t = l.getBoundingClientRect().top; l.style.opacity = clamp((t - b + 60) / 60, 0, 1); const q = b - g.getBoundingClientRect().top; h.style.opacity = sc.dataset.art === 'paper' ? clamp(1 - (q + 110) / 100, 0, 1) : clamp(1 - (q + 90) / (innerHeight * .30), .16, 1); }); });

/* 图库 */
$('#row2').innerHTML = [['dunes', .1, '晨雾沙丘'], ['water', .5, '浅水'], ['pleats', .6, '折扇'], ['balls', .8, '悬浮'], ['arcs', .9, '圆弧练习'], ['silk', .7, '绸缎']].map(([a, s, n]) => `<div><i data-art="${a}" data-seed="${s}"></i><b>${n}</b></div>`).join('');
$('#tiles').innerHTML = ['落日', '涟漪', '纸褶', '弹珠', '拼格', '窗影', '褶皱', '远山', '泳池', '扇面', '卫星', '年轮', '栅栏', '红绸', '红土', '潮间带', '折纸', '果盘', '唱片', '斑马线', '晚风'].map((n, i) => `<div><i data-art="${['dunes', 'water', 'pleats', 'balls', 'arcs', 'blinds', 'silk'][i % 7]}" data-seed="${(i * .137 + .21) % 1}"></i><b>${n}</b><small>12 月 ${21 - i} 日</small></div>`).join('');
{ const v = $('#view'), beh = () => calm() ? 'auto' : 'smooth'; $('#toTop').onclick = () => v.scrollTo({ top: 0, behavior: beh() }); $('#rl').onclick = () => $('#row2').scrollBy({ left: -316, behavior: beh() }); $('#rr').onclick = () => $('#row2').scrollBy({ left: 316, behavior: beh() }); if (innerWidth > 820) $('#row2').scrollLeft = 170; $$('.side button').forEach(b => b.onclick = () => { $$('.side button').forEach(x => x.setAttribute('aria-current', x === b)); $('h3', v).textContent = b.textContent.trim(); v.scrollTo({ top: 0, behavior: beh() }); }); }
$('#zoom').addEventListener('lg:input', e => { $('#loupe').lg.value = e.detail.value; $('#zoomv').textContent = e.detail.value.toFixed(1) + '×'; });

/* 首屏液滴：三块可拖动，一颗跟随指针 */
{ const hero = $('#hero'), b = ['b1', 'b2', 'b3', 'b0'].map(i => $('#' + i)), st = b.map(() => ({ x: S(0, 60, 9), y: S(0, 60, 9), ox: null, drag: 0 })); let ready = false, mx = null, pw = 0;
  const spec = (W, H) => { const u = Math.min(W * .21, H * .32); return W < 700 ? [[.30, .30, W * .50, W * .50], [.64, .55, W * .56, W * .25], [.80, .25, W * .22, W * .22], [.62, .45, 44, 44]] : [[.355, .42, u * 1.34, u * 1.34], [.655, .60, u * 1.62, u * .66], [.845, .30, u * .66, u * .66], [.50, .42, 74, 74]]; };
  hero.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { const r = hero.getBoundingClientRect(); mx = e.target.closest('a,button') ? null : [e.clientX - r.left, e.clientY - r.top]; } }); hero.addEventListener('pointerleave', () => mx = null);
  b.slice(0, 3).forEach((el, i) => drag(el, { start: e => { e.preventDefault(); const s = st[i]; s.drag = 1; return { dx: e.clientX - s.x.x, dy: e.clientY - s.y.x }; }, move: (e, c) => { st[i].ox = [clamp(e.clientX - c.dx, 0, hero.clientWidth), clamp(e.clientY - c.dy, 60, hero.clientHeight - 60)]; }, end: () => { st[i].drag = 0; } }));
  tick(hero, (dt, now) => { const W = hero.clientWidth, H = hero.clientHeight; if (W !== pw) { pw = W; ready = false; st.forEach(s => s.ox = null); } const sp = spec(W, H), t = calm() ? 0 : now;
    st.forEach((s, i) => { const [hx, hy, w, h] = sp[i]; let tx = s.ox ? s.ox[0] : hx * W, ty = s.ox ? s.ox[1] : hy * H; if (!s.drag) { tx += Math.sin(t * .42 + i * 2.1) * W * .013; ty += Math.cos(t * .36 + i * 1.7) * H * .018; } if (i === 3) { if (mx && !st.some(q => q.drag)) [tx, ty] = mx; else { tx = W * (.5 + .11 * Math.sin(t * .33)); ty = H * (.47 + .06 * Math.cos(t * .47)); } }
      s.x.k = s.y.k = s.drag ? 210 : i === 3 ? 70 : 46; s.x.c = s.y.c = s.drag ? 20 : i === 3 ? 13 : 9; s.x.t = tx; s.y.t = ty; if (!ready) { s.x.set(tx); s.y.set(ty); } s.x.step(dt); s.y.step(dt); const q = clamp((Math.abs(s.x.v) - Math.abs(s.y.v)) / 5200, -.17, .17), ww = w * (1 + q), hh = h * (1 - q); b[i].style.cssText = `width:${ww}px;height:${hh}px;transform:translate(${s.x.x - ww / 2}px,${s.y.x - hh / 2}px)`; }); ready = true; }); }

/* 桌面：程序坞控制窗口 */
$('#dk').addEventListener('lg:change', e => { const w = $$('#desk .lg-win')[e.detail.value]; w.lg.value = !w.lg.value; });

/* 顶栏跟随滚动 */
{ const seg = $('#topseg'), as = $$('a', seg), secs = as.map(a => $(a.getAttribute('href'))); let was = -2; const upd = () => { let k = -1; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .45) k = i; }); if (k !== was && seg.lg) { was = k; seg.lg.value = k; $('#nowt').textContent = k < 0 ? '液态玻璃' : as[k].textContent; } }; addEventListener('scroll', upd, { passive: true }); addEventListener('DOMContentLoaded', () => setTimeout(upd)); const m = $('#jump'); as.forEach(a => { const b = document.createElement('button'); b.dataset.f = ''; b.dataset.close = ''; b.textContent = a.textContent; b.onclick = () => a.click(); m.append(b); }); }

/* 材质调校 */
$('#knobs').innerHTML = [['refract', '折射', 0, 2], ['thick', '厚度', .3, 1.8], ['ca', '色散', 0, 3], ['frost', '模糊', 0, 1.6], ['light', '光线', -180, 0]].map(([k, n, a, b]) => `<div class="lg-row"><span>${n}</span><span class="lg-slider" data-k="${k}" data-min="${a}" data-max="${b}" data-step="${k === 'light' ? 1 : .01}" data-value="${LG.tune[k]}" aria-label="${n}"></span><output></output></div>`).join('');
const put = (k, v) => { LG.tune[k] = v; $(`#knobs [data-k=${k}]`).nextElementSibling.textContent = k === 'light' ? Math.round(v + 180) + '°' : Math.round(v * 100) + '%'; };
$$('#knobs .lg-slider').forEach(s => { put(s.dataset.k, +s.dataset.value); s.addEventListener('lg:input', e => put(s.dataset.k, e.detail.value)); });
$('#preset').addEventListener('lg:change', e => { const q = [{ refract: 1.35, thick: 1.15, ca: 1.3, frost: .35 }, { refract: 1, thick: 1, ca: 1, frost: 1 }, { refract: .8, thick: .9, ca: .6, frost: 1.45 }][e.detail.value]; for (const k in q) { put(k, q[k]); $(`#knobs [data-k=${k}]`).lg.value = q[k]; } });
document.addEventListener('lg:input', e => { if (e.target.matches('.lg-hue')) { LGUI.setHue(e.detail.value); $$('.lg-hue').forEach(h => h !== e.target && (h.lg.value = e.detail.value)); } });

/* 组件库 */
{ const list = $('#klist'), live = $('#live'); const onArt = new Set(['button', 'icon-button', 'button-group', 'fab', 'segmented', 'tabbar', 'rail', 'dock', 'breadcrumb', 'pagination', 'dots', 'steps', 'fader', 'alert', 'prompt', 'sheet', 'drawer', 'menu', 'context', 'popover', 'command', 'toast', 'notice', 'tooltip', 'loupe', 'compare', 'carousel', 'scroll', 'banner', 'avatars', 'card', 'window', 'scene']); let cur = null;
  const code = i => i.html + (i.js ? '\n\n<script>\n' + i.js + '\n<\/script>' : '');
  const show = i => { cur = i; live.className = 'live' + (onArt.has(i.id) ? '' : ' pan'); onArt.has(i.id) ? delete live.dataset.g : live.dataset.g = 'panel'; live.innerHTML = i.html; $('#kn').textContent = i.n; $('#kd').textContent = i.note; $('#kcode').textContent = code(i); $$('button', list).forEach(b => b.setAttribute('aria-current', b.dataset.id === i.id)); $('#pick').lg && ($('#pick').lg.value = i.n); };
  const paint = q => { q = q.trim().toLowerCase(); list.innerHTML = C.cats.map(c => { const its = C.list.filter(i => i.cat === c && (i.n + i.id + c).toLowerCase().includes(q)); return its.length ? `<p>${c}</p>` + its.map(i => `<button data-f data-id="${i.id}" aria-current="${cur?.id === i.id}">${i.n}</button>`).join('') : ''; }).join('') || '<p>没有找到，换个词试试</p>'; }; paint('');
  $('#kq').addEventListener('input', e => paint(e.target.value)); list.onclick = e => { const b = e.target.closest('button'); if (b) show(C.get(b.dataset.id)); }; $('#pick').dataset.options = C.list.map(i => i.n).join('|'); $('#pick').addEventListener('lg:change', e => show(C.list.find(i => i.n === e.detail.value)));
  $('#sseg').addEventListener('lg:change', e => { const b = $('#sbg'), [a, s] = [['silk', .4], ['dunes', .3], ['water', .3], ['paper', 0]][e.detail.value]; b.dataset.art = a; b.dataset.seed = s; b.style.backgroundColor = a === 'paper' ? 'var(--lg-win)' : ''; });
  const ai = i => `请使用我的「液态玻璃」组件库完成界面，保持风格统一。\n\n引入（路径按项目调整）：\n<link rel="stylesheet" href="lib/lg.css">\n<script src="lib/glass.js"></script>\n<script src="lib/lg-ui.js"></script>\n\n必须遵守：\n1. 只用 lg- 开头的现成类名和下面的标准结构，不要自己写 backdrop-filter、box-shadow 或渐变背景，引擎不会显示它们。\n2. data-g 表示玻璃，data-f 表示纯色填充。玻璃面板内部的按钮和输入框用 data-f，不要再叠玻璃。\n3. 颜色只用 --lg-ink、--lg-ink2、--lg-accent、--lg-fill、--lg-fill2 等变量，自动适配深色模式。\n4. 组件自动初始化。读写值用 el.lg.value，监听 lg:change 和 lg:input 事件，值在 event.detail.value。\n5. 图标写 <svg data-i="名称"></svg>；图标按钮必须有 aria-label。\n6. 会滚动的容器加 data-clip。\n\n组件：${i.n}\n说明：${i.note}\n标准代码：\n${code(i)}\n\n我要做的界面是：`;
  const copy = async (b, t) => { const was = b.textContent; try { await navigator.clipboard.writeText(t); b.textContent = '已复制'; } catch { getSelection().selectAllChildren($('#kcode')); b.textContent = '请按复制键'; } setTimeout(() => b.textContent = was, 1600); }; $('#cpCode').onclick = e => copy(e.currentTarget, code(cur)); $('#cpAi').onclick = e => copy(e.currentTarget, ai(cur)); show(C.get('tabbar')); }
}
