Component({
  options: { addGlobalClass: true, virtualHost: true, multipleSlots: true },
  externalClasses: ['custom-class'],
  behaviors: ['wx://form-field-button'],
  /* type：primary / default / danger；size：sm / 空 / lg；glass：浮在画面上的按钮设为 true，面板内不要设 */
  properties: { type: { type: String, value: 'default' }, size: String, glass: Boolean, disabled: Boolean, loading: Boolean, icon: String, openType: String, label: String },
  methods: { fwd(e) { this.triggerEvent(e.type, e.detail) } },
})
