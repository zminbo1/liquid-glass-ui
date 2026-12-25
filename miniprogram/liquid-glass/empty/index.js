Component({
  options: { addGlobalClass: true, virtualHost: true, multipleSlots: true },
  externalClasses: ['custom-class'],
  properties: { icon: { type: String, value: 'search' }, title: String, text: String },
})
