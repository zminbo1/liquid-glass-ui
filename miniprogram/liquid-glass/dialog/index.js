Component({
  options: { addGlobalClass: true, virtualHost: true, multipleSlots: true },
  externalClasses: ['custom-class'],
  /* 标题写成问句，按钮写动作 */
  properties: { show: Boolean, title: String, content: String, confirmText: { type: String, value: '好' }, cancelText: { type: String, value: '取消' }, danger: Boolean },
  methods: { no() { this.setData({ show: false }); this.triggerEvent('cancel') }, ok() { this.setData({ show: false }); this.triggerEvent('confirm') } },
})
