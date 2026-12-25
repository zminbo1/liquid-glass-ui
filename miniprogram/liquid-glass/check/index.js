Component({
  options: { addGlobalClass: true, virtualHost: true, multipleSlots: true },
  externalClasses: ['custom-class'],
  properties: { checked: Boolean, radio: Boolean },
  methods: { tap() { if (this.data.radio && this.data.checked) return; const checked = !this.data.checked; this.setData({ checked }); this.triggerEvent('change', { value: checked }) } },
})
