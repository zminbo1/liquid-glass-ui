Component({
  options: { addGlobalClass: true, virtualHost: true, multipleSlots: true },
  externalClasses: ['custom-class'],
  behaviors: ['wx://form-field'],
  /* error 有文字时显示红框和说明 */
  properties: { value: String, icon: String, type: { type: String, value: 'text' }, password: Boolean, placeholder: String, label: String, error: String, clearable: Boolean, glass: Boolean, maxlength: { type: Number, value: 140 }, confirmType: { type: String, value: 'done' } },
  data: { eye: false },
  methods: { inp(e) { this.setData({ value: e.detail.value }); this.triggerEvent('input', { value: e.detail.value }) }, fwd(e) { this.triggerEvent(e.type, e.detail) }, clr() { this.setData({ value: '' }); this.triggerEvent('input', { value: '' }) }, tog() { this.setData({ eye: !this.data.eye }) } },
})
