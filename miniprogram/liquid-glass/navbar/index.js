Component({
  options: { addGlobalClass: true, virtualHost: true, multipleSlots: true },
  externalClasses: ['custom-class'],
  /* 需要 navigationStyle: custom。show 为 false 时隐藏小标题，配合大标题使用 */
  properties: { title: String, back: Boolean, show: { type: Boolean, value: true } },
  data: { top: 20, h: 44, side: 100 },
  lifetimes: { attached() { const s = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync(), m = wx.getMenuButtonBoundingClientRect(); this.setData({ top: s.statusBarHeight, h: (m.top - s.statusBarHeight) * 2 + m.height, side: s.windowWidth - m.left }) } },
  methods: { bk() { this.triggerEvent('back'); if (getCurrentPages().length > 1) wx.navigateBack() } },
})
