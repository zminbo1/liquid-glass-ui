Component({
  options: { addGlobalClass: true, virtualHost: true, multipleSlots: true },
  externalClasses: ['custom-class'],
  /* value：选中的文字数组；single：单选 */
  properties: { items: { type: Array, value: [] }, value: { type: Array, value: [] }, single: Boolean },
  data: { on: [] },
  observers: { 'items,value'(a, v) { this.setData({ on: a.map(t => v.includes(t)) }) } },
  methods: { tap(e) { const t = this.data.items[e.currentTarget.dataset.i], v = this.data.value, n = this.data.single ? [t] : v.includes(t) ? v.filter(x => x !== t) : v.concat(t); this.setData({ value: n }); this.triggerEvent('change', { value: n }) } },
})
