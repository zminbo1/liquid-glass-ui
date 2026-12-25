Component({
  options: { addGlobalClass: true, virtualHost: true, multipleSlots: true },
  externalClasses: ['custom-class'],
  /* motion：进场动画名，见 docs/动画手册.md；delay：1 到 8，依次进场 */
  properties: { title: String, motion: String, delay: Number },
})
