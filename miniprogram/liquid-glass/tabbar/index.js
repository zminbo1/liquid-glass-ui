Component({
  options: { addGlobalClass: true, virtualHost: true, multipleSlots: true },
  externalClasses: ['custom-class'],
  /* items：[{ icon, text, badge }]。用作自定义 tabBar 时，在 change 里调用 wx.switchTab */
  properties: { items: { type: Array, value: [] }, value: { type: Number, value: 0 } },
  data: { pos: 0, press: false, drag: false },
  observers: { value(v) { this.setData({ pos: v }) } },
  methods: {
    set(i) { if (i === this.data.value) { this.setData({ pos: i }); return } this.setData({ value: i, pos: i }); this.triggerEvent('change', { value: i, item: this.data.items[i] }) },
    tap(e) { this.set(e.currentTarget.dataset.i) },
    st(e) { this._x = e.touches[0].clientX; this._m = false; this.setData({ press: true }); this.createSelectorQuery().select('#g').boundingClientRect(r => { this._r = r }).exec() },
    mv(e) { const x = e.touches[0].clientX; if (!this._r || (!this._m && Math.abs(x - this._x) < 8)) return; this._m = true; const n = this.data.items.length, w = this._r.width / n; this.setData({ drag: true, pos: Math.max(0, Math.min(n - 1, (x - this._r.left) / w - 0.5)) }) },
    end() { const m = this._m; this.setData({ press: false, drag: false }); if (m) this.set(Math.round(this.data.pos)); this._m = false },
  },
})
