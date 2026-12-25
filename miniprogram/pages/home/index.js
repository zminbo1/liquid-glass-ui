Page({
  data: { t: 23, devs: [{ icon: 'bulb', name: '吸顶灯', text: '亮度 68%', on: true }, { icon: 'temp', name: '空调', text: '制热，23°', on: true }, { icon: 'wifi', name: '路由器', text: '14 台在线', on: true }, { icon: 'bell', name: '门铃', text: '已开启', on: false }] },
  sw(e) { this.setData({ [`devs[${e.currentTarget.dataset.i}].on`]: e.detail.value }) },
  temp(e) { this.setData({ t: e.detail.value }) },
})
