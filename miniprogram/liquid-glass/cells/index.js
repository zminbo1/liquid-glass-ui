Component({
  options: { addGlobalClass: true, virtualHost: true, multipleSlots: true },
  externalClasses: ['custom-class'],
  /* items：[{ icon, color, title, note, value }]，带 switch 字段的行显示开关 */
  properties: { items: { type: Array, value: [] } },
  methods: { noop() {}, tap(e) { const i = e.currentTarget.dataset.i; if (this.data.items[i].switch === undefined) this.triggerEvent('select', { value: i }) }, sw(e) { const i = e.currentTarget.dataset.i; this.setData({ [`items[${i}].switch`]: e.detail.value }); this.triggerEvent('change', { value: i, checked: e.detail.value }) } },
})
