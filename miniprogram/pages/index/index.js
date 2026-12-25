Page({
  data: {
    small: false, sheet: false, dialog: false, ring: 64, err: '',
    tabs: [{ icon: 'grid', text: '组件' }, { icon: 'home', text: '范式' }, { icon: 'star', text: '动画' }],
    cells: [{ icon: 'wifi', title: '无线局域网', switch: true }, { icon: 'bell', color: '#e0451b', title: '通知', note: '横幅、声音', value: '已开启' }, { icon: 'lock', color: '#12131a', title: '隐私与安全' }],
    acts: [{ text: '收藏', icon: 'star', color: '#1b49e0' }, { text: '删除', icon: 'trash' }],
  },
  onPageScroll(e) { const small = e.scrollTop > 40; if (small !== this.data.small) this.setData({ small }) },
  open(e) { this.setData({ [e.currentTarget.dataset.k]: true }) },
  shut(e) { this.setData({ [e.currentTarget.dataset.k]: false }) },
  toast() { this.selectComponent('#toast').show({ title: '下载完成', text: '素材包已存入下载文件夹' }) },
  check() { this.setData({ err: '请填写密码' }) },
  more() { this.setData({ ring: Math.round(Math.random() * 100) }) },
  tab(e) { const u = ['', '/pages/home/index', '/pages/motion/index'][e.detail.value]; if (u) wx.navigateTo({ url: u }) },
})
