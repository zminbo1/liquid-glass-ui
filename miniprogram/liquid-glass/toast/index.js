Component({
  options: { addGlobalClass: true, virtualHost: true, multipleSlots: true },
  externalClasses: ['custom-class'],
  data: { open: false, title: '', text: '', icon: 'check' },
  methods: {
    /* this.selectComponent('#toast').show({ title, text, icon }) */
    show({ title = '', text = '', icon = 'check', time = 2600 }) { clearTimeout(this._t); this.setData({ title, text, icon, open: true }); this._t = setTimeout(() => this.setData({ open: false }), time) },
  },
  lifetimes: { detached() { clearTimeout(this._t) } },
})
