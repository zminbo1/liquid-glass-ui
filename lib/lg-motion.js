/* 动画库 lg-motion.js（依赖 glass.js 与 lg-ui.js）
   全部由弹簧驱动，参数来自 tokens/tokens.json，三端共用同一份定义。

   写在 HTML 上：
   data-motion="rise"            进入视野时播放一次进场动画
   data-motion="rise" data-gap   加在容器上，子元素依次进场（data-gap 是间隔毫秒，默认 55）
   data-hit="jelly"              点击时播放反馈动画
   data-spin                     持续旋转，可写每秒圈数

   写在脚本里（都返回 Promise，结束后继续下一步）：
   LGMotion.play(元素, 'shake')
   LGMotion.stagger(元素列表, 'rise', { gap: 55 })
   LGMotion.count(元素, 1280, { format: n => '¥' + n })
   LGMotion.draw(svg 元素)                    描线，用于对勾、签名
   LGMotion.flip(容器, () => 改动 DOM)        布局变化时平滑移动
   LGMotion.morph(起点元素, 终点元素)         卡片展开成详情
   LGMotion.page(旧页, 新页, 'push')          push / pop / modal / dismiss / fade
   LGMotion.replay(根元素)                    重播 data-motion                         */
(() => {
const { drag, clamp, $, $$, make, tick } = LGUI.helpers, S = LG.spring, T = window.LGTokens || { motion: {} }, defs = T.motion;
const REST = { x: 0, y: 0, s: 1, sx: 1, sy: 1, r: 0, o: 1 };
const apply = (el, v) => { el.style.transform = `translate(${v.x.toFixed(2)}px,${v.y.toFixed(2)}px) scale(${Math.max(.001, v.s * v.sx).toFixed(4)},${Math.max(.001, v.s * v.sy).toFixed(4)})`; if (v._r) { el.dataset.turn = v.r.toFixed(2); el.style.rotate = LG.on ? '' : v.r + 'deg'; } if (v._o) { el.dataset.fade = ''; el.style.opacity = clamp(v.o, 0, 1); } };
const clear = (el, keepO) => { el.style.transform = ''; el.style.rotate = ''; if (!keepO) el.style.opacity = ''; if ('turn' in el.dataset) el.dataset.turn = 0; };
const running = new WeakMap();
/* 每帧执行 f，返回 true 表示结束 */
const run = (el, f) => new Promise(ok => { running.get(el)?.(); let t = 0; const g = dt => { t += dt * LG.speed; if (f(dt, t) || t > 6 || !el.isConnected) stop(); }; const stop = () => { LG.offTick(g); if (running.get(el) === stop) running.delete(el); ok(); }; running.set(el, stop); LG.onTick(g); });

const play = (el, name, { delay = 0, keep, scale = 1, spring } = {}) => {
  const d = defs[name]; if (!d || !el) return Promise.resolve(); const out = d.kind === 'out', sp = spring || d.spring;
  if (LG.calm()) { if (out) { el.dataset.fade = ''; el.style.opacity = 0; } else clear(el); return Promise.resolve(); }
  const use = { ...d.from, ...d.to, ...d.vel, ...(d.wave ? { [d.wave.ch]: 0 } : {}) }, v = { ...REST, _r: 'r' in use, _o: 'o' in use }, ch = {};
  for (const k in use) { const a = d.from ? REST[k] + (d.from[k] - REST[k]) * (k === 'o' ? 1 : scale) : REST[k]; ch[k] = S(a, k === 'o' ? 'standard' : sp); ch[k].t = d.to ? d.to[k] : REST[k]; if (d.vel) ch[k].v = d.vel[k] * scale; v[k] = a; }
  if (d.from) apply(el, v); let wait = delay / 1000;
  return run(el, (dt, t) => { if (wait > 0) { wait -= dt * LG.speed; return false; }
    if (d.wave) { const w = d.wave, q = t - delay / 1000; v[w.ch] = w.amp * scale * Math.sin(q * w.hz * 6.283) * Math.exp(-q * w.decay); apply(el, v); if (Math.exp(-q * w.decay) < .01) { clear(el); return true; } return false; }
    let done = true; for (const k in ch) { v[k] = ch[k].step(dt); if (Math.abs(ch[k].t - ch[k].x) > (k === 'x' || k === 'y' || k === 'r' ? .2 : .004) || Math.abs(ch[k].v) > (k === 'x' || k === 'y' || k === 'r' ? 4 : .05)) done = false; } apply(el, v); if (done) { if (out) { v.o = 0; if (v._o) el.style.opacity = 0; if (!keep) el.style.transform = ''; } else clear(el); } return done; }); };
const stagger = (els, name = 'rise', { gap = 55, ...o } = {}) => Promise.all([...els].map((e, i) => play(e, name, { ...o, delay: (o.delay || 0) + Math.min(i, 14) * gap })));

/* 数字滚动 */
const count = (el, to, { from, format = n => n.toLocaleString('zh-CN'), digits = 0 } = {}) => { const a = from ?? (parseFloat(el.textContent.replace(/[^\d.-]/g, '')) || 0), x = S(a, 'liquid'); x.t = to; if (LG.calm()) { el.textContent = format(to); return Promise.resolve(); } let s = ''; return run(el, dt => { x.step(dt); const n = +x.x.toFixed(digits), q = format(n); if (q !== s) el.textContent = s = q; if (Math.abs(x.x - to) < Math.pow(10, -digits) * .4 && Math.abs(x.v) < Math.max(1, Math.abs(to - a)) * .02) { el.textContent = format(to); return true; } }); };
/* 描线 */
const draw = (svg, { delay = 0 } = {}) => { const ps = $$('path', svg), put = q => ps.forEach(p => { p.dataset.draw = q; const n = p.getTotalLength(); p.style.strokeDasharray = `${n * q} ${n * 2}`; }); if (LG.calm()) { put(1); return Promise.resolve(); } const x = S(0, 'gentle'); x.c = 24; x.t = 1; put(0); let w = delay / 1000; return run(svg, dt => { if (w > 0) { w -= dt; return; } x.step(dt); put(clamp(x.x, 0, 1).toFixed(3)); if (x.x > .995) { put(1); return true; } }); };
/* 布局变化：先记录位置，改完后从旧位置滑过去 */
const flip = (box, change, { spring = 'standard' } = {}) => { const a = new Map([...box.children].map(e => [e, e.getBoundingClientRect()])); change(); if (LG.calm()) return Promise.resolve(); return Promise.all([...box.children].map(e => { const p = a.get(e), q = e.getBoundingClientRect(); if (!p || !p.width) return p ? 0 : play(e, 'zoom'); const dx = p.left - q.left, dy = p.top - q.top; if (Math.abs(dx) + Math.abs(dy) < 1) return 0; const x = S(dx, spring), y = S(dy, spring); x.t = y.t = 0; e.style.transform = `translate(${dx}px,${dy}px)`; return run(e, dt => { x.step(dt); y.step(dt); e.style.transform = `translate(${x.x}px,${y.x}px)`; if (Math.abs(x.x) + Math.abs(y.x) < .4 && Math.abs(x.v) + Math.abs(y.v) < 6) { e.style.transform = ''; return true; } }); })); };
/* 共享元素：终点从起点的位置和大小长出来 */
const morph = (from, to, { spring = 'gentle' } = {}) => { const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(); if (LG.calm() || !b.width) return Promise.resolve(); const w = S(a.width / b.width, spring), h = S(a.height / b.height, spring), x = S(a.left - b.left, spring), y = S(a.top - b.top, spring); w.t = h.t = 1; x.t = y.t = 0; to.style.transformOrigin = '0 0'; const put = () => to.style.transform = `translate(${x.x}px,${y.x}px) scale(${w.x},${h.x})`; put(); return run(to, dt => { for (const s of [w, h, x, y]) s.step(dt); put(); if (Math.abs(x.x) + Math.abs(y.x) < .5 && Math.abs(w.x - 1) + Math.abs(h.x - 1) < .003 && Math.abs(x.v) + Math.abs(y.v) < 6) { to.style.transform = ''; to.style.transformOrigin = ''; return true; } }); };
/* 页面切换：两页都要是绝对定位、铺满同一容器 */
const page = (a, b, kind = 'push') => { b.hidden = false; a.inert = true; b.inert = false; const done = () => { a.hidden = true; for (const p of [a, b]) { p.style.transform = p.style.opacity = p.style.zIndex = ''; } }; if (LG.calm()) { done(); return Promise.resolve(); } const W = b.offsetWidth || a.offsetWidth, H = b.offsetHeight || a.offsetHeight, x = S(0, kind === 'fade' ? 'standard' : 'gentle'); if (kind !== 'fade') x.c = 26; x.t = 1; for (const p of [a, b]) p.dataset.fade = ''; const top = kind === 'pop' || kind === 'dismiss' ? a : b; a.style.zIndex = top === a ? 2 : 1; b.style.zIndex = top === b ? 2 : 1;
  const put = q => { if (kind === 'push') { b.style.transform = `translateX(${(1 - q) * W}px)`; a.style.transform = `translateX(${-q * W * .28}px)`; a.style.opacity = 1 - q * .5; } else if (kind === 'pop') { a.style.transform = `translateX(${q * W}px)`; b.style.transform = `translateX(${(q - 1) * W * .28}px)`; b.style.opacity = .5 + q * .5; } else if (kind === 'modal') { b.style.transform = `translateY(${(1 - q) * H}px)`; a.style.transform = `scale(${1 - q * .06})`; a.style.opacity = 1 - q * .5; } else if (kind === 'dismiss') { a.style.transform = `translateY(${q * H}px)`; b.style.transform = `scale(${.94 + q * .06})`; b.style.opacity = .5 + q * .5; } else { a.style.opacity = 1 - q; b.style.opacity = q; b.style.transform = `scale(${.97 + .03 * q})`; } }; put(0); return run(b, dt => { x.step(dt); put(clamp(x.x, 0, 1)); if (x.x > .998) { done(); return true; } }); };

/* ---------- HTML 标记 ---------- */
const seen = new WeakSet(); let marks = []; const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !seen.has(e.target)) { seen.add(e.target); io.unobserve(e.target); go(e.target); } }), { rootMargin: '0px 0px -8% 0px' }) : null;
const go = el => 'gap' in el.dataset ? stagger(el.children, el.dataset.motion, { gap: +el.dataset.gap || 55 }) : play(el, el.dataset.motion, { delay: +el.dataset.delay || 0 });
LGUI.define('[data-motion]', el => { if (io) io.observe(el); else go(el); });
LGUI.define('[data-hit]', el => el.addEventListener('click', () => play(el, el.dataset.hit)));
LGUI.define('[data-spin]', el => { el.dataset.turn = 0; let a = 0; tick(el, dt => { if (LG.calm()) return; a = (a + dt * 360 * (+el.dataset.spin || .8)) % 360; el.dataset.turn = a.toFixed(1); el.style.rotate = LG.on ? '' : a + 'deg'; }); });
const replay = (root = document) => $$('[data-motion]', root).concat(root.matches?.('[data-motion]') ? [root] : []).map(go);

window.LGMotion = { play, stagger, count, draw, flip, morph, page, replay, run, list: defs };
})();
