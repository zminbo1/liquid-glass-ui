Component({
  options: { addGlobalClass: true, virtualHost: true, multipleSlots: true },
  externalClasses: ['custom-class'],
  /* actions：[{ text, icon, color }]。组件需要固定高度，默认 144rpx */
  properties: { actions: { type: Array, value: [] } },
  data: { x: 0, w: 0 },
  observers: { actions(a) { this.setData({ w: a.length * 74 }) } },
  methods: { mv(e) { this._x = e.detail.x }, end() { const o = (this._x || 0) < -this.data.w * 0.4; this.setData({ x: this._x }); wx.nextTick(() => this.setData({ x: o ? -this.data.w : 0 })) }, act(e) { this.setData({ x: 0 }); this.triggerEvent('select', { value: e.currentTarget.dataset.i }) } },
})
