const icons = require('../icons.js')
const cache = {}
const make = (name, width) => {
  const k = name + width
  if (!cache[k]) cache[k] = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name] || icons.x}"/></svg>`).replace(/'/g, '%27')
  return cache[k]
}
Component({
  options: { addGlobalClass: true, virtualHost: true, multipleSlots: true },
  externalClasses: ['custom-class'],
  properties: { name: String, size: { type: Number, value: 44 }, color: { type: String, value: 'currentColor' }, width: { type: Number, value: 1.75 } },
  data: { src: '' },
  observers: { 'name,width'(n, w) { if (n) this.setData({ src: make(n, w) }) } },
})
