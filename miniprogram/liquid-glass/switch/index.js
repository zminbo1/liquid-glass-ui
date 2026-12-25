Component({
  options: { addGlobalClass: true, virtualHost: true, multipleSlots: true },
  externalClasses: ['custom-class'],
  behaviors: ['wx://form-field'],
  properties: { checked: Boolean, disabled: Boolean, label: String },
  data: { press: false },
  observers: { checked(v) { this.setData({ value: v }) } },
  methods: {
    dn() { if (!this.data.disabled) this.setData({ press: true }) },
    up() { this.setData({ press: false }) },
    tap() { if (this.data.disabled) return; const checked = !this.data.checked; this.setData({ checked }); wx.vibrateShort && wx.vibrateShort({ type: 'light' }); this.triggerEvent('change', { value: checked }) },
  },
})
