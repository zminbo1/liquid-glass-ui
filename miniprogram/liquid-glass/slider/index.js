Component({
  options: { addGlobalClass: true, virtualHost: true, multipleSlots: true },
  externalClasses: ['custom-class'],
  properties: { value: { type: Number, value: 0 }, min: { type: Number, value: 0 }, max: { type: Number, value: 100 }, step: { type: Number, value: 1 }, label: String },
  data: { q: 0, press: false },
  observers: { 'value,min,max'(v, a, b) { this.setData({ q: Math.max(0, Math.min(1, (v - a) / (b - a || 1))) }) } },
  methods: {
    at(x) { const r = this._r; if (!r) return; const { min, max, step } = this.data, k = 19, q = Math.max(0, Math.min(1, (x - r.left - k) / (r.width - k * 2))), v = +(Math.round((min + q * (max - min)) / step) * step).toFixed(4); if (v !== this.data.value) { this.setData({ value: v }); this.triggerEvent('input', { value: v }) } },
    st(e) { const x = e.touches[0].clientX; this.setData({ press: true }); this.createSelectorQuery().select('#s').boundingClientRect(r => { this._r = r; this.at(x) }).exec() },
    mv(e) { this.at(e.touches[0].clientX) },
    end() { this.setData({ press: false }); this.triggerEvent('change', { value: this.data.value }) },
  },
})
