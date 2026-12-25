const { spring } = require('../styles/motion.js')
Component({
  options: { addGlobalClass: true, virtualHost: true, multipleSlots: true },
  externalClasses: ['custom-class'],
  properties: { value: Number, size: { type: Number, value: 220 }, width: { type: Number, value: 24 }, showText: { type: Boolean, value: true } },
  data: { p: 0 },
  observers: { value() { this.run() } },
  lifetimes: { attached() { this.run() }, detached() { clearInterval(this._t) } },
  methods: {
    run() { clearInterval(this._t); const s = spring.liquid; let x = this.data.p, v = 0; this._t = setInterval(() => { for (let i = 0; i < 4; i++) { v += ((this.data.value - x) * s.k - v * s.c) * 0.008; x += v * 0.008 } const done = Math.abs(this.data.value - x) < 0.4 && Math.abs(v) < 2, p = Math.max(0, Math.min(100, Math.round(done ? this.data.value : x))); if (p !== this.data.p) this.setData({ p }); if (done) clearInterval(this._t) }, 32) },
  },
})
