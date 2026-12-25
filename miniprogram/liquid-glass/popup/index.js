Component({
  options: { addGlobalClass: true, virtualHost: true, multipleSlots: true },
  externalClasses: ['custom-class'],
  /* position：bottom 底部面板 / center 弹窗。用 show 控制，关闭时触发 close */
  properties: { show: Boolean, position: { type: String, value: 'bottom' }, title: String, maskClose: { type: Boolean, value: true } },
  data: { mounted: false, open: false },
  observers: { show(v) { if (v) { this.setData({ mounted: true }); setTimeout(() => this.setData({ open: true }), 30) } else if (this.data.mounted) { this.setData({ open: false }); setTimeout(() => { if (!this.data.open) this.setData({ mounted: false }) }, 380) } } },
  methods: {
    noop() {}, done() {},
    mask() { if (this.data.maskClose) this.close() },
    close() { this.setData({ show: false }); this.triggerEvent('close') },
    gs(e) { this._y = e.touches[0].clientY }, ge(e) { if (e.changedTouches[0].clientY - this._y > 40) this.close() },
  },
})
