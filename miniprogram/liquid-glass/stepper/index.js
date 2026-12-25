Component({
  options: { addGlobalClass: true, virtualHost: true, multipleSlots: true },
  externalClasses: ['custom-class'],
  properties: { value: { type: Number, value: 1 }, min: { type: Number, value: 0 }, max: { type: Number, value: 99 } },
  methods: { put(v) { v = Math.max(this.data.min, Math.min(this.data.max, v)); if (v === this.data.value) return; this.setData({ value: v }); this.triggerEvent('change', { value: v }) }, dec() { this.put(this.data.value - 1) }, inc() { this.put(this.data.value + 1) } },
})
