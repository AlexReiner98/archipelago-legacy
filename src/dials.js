// The dials, as data: the sections and controls of the panel, each named as the
// real Ridges' panel names it, with its range and the words at its two ends.
// Only controls that change the picture are here (Alex, 2 Nov: leave the rest out).
export const DIALS = [
  { section: 'Frame', open: true, items: [
    { key: 'text', label: 'Name', kind: 'text', value: 'Archipelago' },
    { key: 'size', label: 'Name size', min: 40, max: 160, step: 1, value: 86, ends: 'small · large' },
    { key: 'clear', label: 'Clearing', min: 0, max: 0.15, value: 0.06, ends: 'none · wide' },
    { key: 'track', label: 'Spacing', min: 0, max: 0.6, value: 0.26, ends: 'none · wide' },
    { key: 'weight', label: 'Line weight', min: 0.6, max: 3.2, value: 1.6, ends: 'thin · thick' },
  ] },
  { section: 'Archipelagos', items: [
    { key: 'archipelagos', label: 'Archipelagos', min: 1, max: 24, step: 1, value: 7 },
    { key: 'grain', label: 'Scale', min: 1.2, max: 3.6, value: 2.1, ends: 'fine · broad' },
    { key: 'warp', label: 'Warp', min: 0, max: 2, value: 0.5, ends: 'calm · wild' },
  ] },
  { section: 'Land', items: [
    { key: 'land', label: 'Land', min: 0.08, max: 0.8, value: 0.3, ends: 'sea · land' },
    { key: 'lift', label: 'Height', min: 40, max: 520, value: 260, ends: 'low · tall' },
    { key: 'slope', label: 'Max slope', min: 0.25, max: 5, value: 0.75 },
  ] },
  { section: 'Terraces', items: [
    { key: 'band', label: 'Step', min: 6, max: 60, value: 20, ends: 'fine · coarse' },
  ] },
  { section: 'Rows', items: [
    { key: 'rows', label: 'Rows', min: 30, max: 240, step: 1, value: 2520 / (64 / 3), shown: v => Math.round(v) },
  ] },
  { section: 'Sky', items: [
    { key: 'clouds', label: 'Clouds', min: 0, max: 1, value: 0.35, ends: 'none · overcast' },
    { key: 'cloudSize', label: 'Cloud size', min: 0, max: 1, value: 0.3, ends: 'small · large' },
    { key: 'heart', label: 'Billow at heart', min: 0, max: 1, value: 0.42, ends: 'flat · towering' },
    { key: 'tips', label: 'Billow at tips', min: 0, max: 1, value: 0, ends: 'small · blunt' },
    { key: 'peaks', label: 'From peaks', min: 0, max: 1, value: 0.95, ends: 'spread · mountains' },
    { key: 'spread', label: 'Spread', min: 0, max: 1, value: 0, ends: 'peaks · sky' },
    { key: 'wind', label: 'Wind', min: 0, max: 1, value: 1, ends: 'still · gale' },
    { key: 'opacity', label: 'Opacity', min: 0, max: 1, value: 1, ends: 'veil · solid' },
    { key: 'shadow', label: 'Shadow', min: 0, max: 1, value: 0, ends: 'none · dark' },
  ] },
  { section: 'Geography', items: [
    { key: 'shallows', label: 'Shallows', min: 0, max: 5, step: 1, value: 3, ends: 'none · many' },
    { key: 'edges', label: 'Edges', min: 0, max: 1, value: 0.35, ends: 'narrow · wide' },
    { key: 'seed', label: 'Reseed', kind: 'button', value: 'hero' },
  ] },
]

export function defaults() {
  const out = {}
  for (const s of DIALS) for (const d of s.items) out[d.key] = d.value
  return out
}

const ROW = { head: 30, slider: 44, text: 52, button: 34, top: 48, pad: 16 }

// The panel: paints itself at the left of the canvas and says what is under a point.
export function panel(values, colours, width = 248) {
  const open = new Set(DIALS.filter(s => s.open).map(s => s.section))
  let hits = []
  return {
    width,
    toggle(section) { open.has(section) ? open.delete(section) : open.add(section) },
    hit(x, y) { return hits.find(h => x >= h.x0 && x <= h.x1 && y >= h.y0 && y <= h.y1) },
    // The text fields the page should lay over the canvas: one per open text dial.
    fields() { return hits.filter(h => h.dial?.kind === 'text') },
    paint(ctx, height) {
      const c = colours
      hits = []
      ctx.save()
      ctx.fillStyle = c.panel
      ctx.fillRect(0, 0, width, height)
      ctx.fillStyle = c.line
      ctx.fillRect(width - 1, 0, 1, height)
      ctx.textBaseline = 'middle'
      ctx.fillStyle = c.text
      ctx.font = '600 15px system-ui, sans-serif'
      ctx.fillText('Ridges, rebuilt', ROW.pad, 26)
      let y = ROW.top
      for (const s of DIALS) {
        const isOpen = open.has(s.section)
        ctx.fillStyle = c.muted
        ctx.font = '600 11px system-ui, sans-serif'
        ctx.fillText(`${isOpen ? '▾' : '▸'}  ${spaced(s.section)}`, ROW.pad, y + ROW.head / 2)
        hits.push({ x0: 0, x1: width, y0: y, y1: y + ROW.head, section: s.section })
        y += ROW.head
        if (!isOpen) continue
        for (const d of s.items) y = item(ctx, d, values, c, y, width, hits)
        y += 6
      }
      ctx.restore()
    },
  }
}

function item(ctx, d, values, c, y, width, hits) {
  const x0 = ROW.pad, x1 = width - ROW.pad
  if (d.kind === 'button') {
    ctx.fillStyle = c.text
    ctx.font = '13px system-ui, sans-serif'
    ctx.fillText(d.label, x0, y + ROW.button / 2)
    const w = ctx.measureText(d.label).width
    ctx.fillRect(x0, y + ROW.button / 2 + 9, w, 1)
    hits.push({ x0, x1: x0 + w, y0: y + 4, y1: y + ROW.button - 4, dial: d })
    return y + ROW.button
  }
  ctx.fillStyle = c.text
  ctx.font = '13px system-ui, sans-serif'
  ctx.fillText(d.label, x0, y + 12)
  if (d.kind === 'text') {
    hits.push({ x0, x1, y0: y + 24, y1: y + 48, dial: d })
    return y + ROW.text
  }
  const v = values[d.key]
  ctx.fillStyle = c.muted
  ctx.font = '11px system-ui, sans-serif'
  const said = d.ends ?? (d.shown ? d.shown(v) : round(v))
  ctx.textAlign = 'right'
  ctx.fillText(d.ends ? `${d.shown ? d.shown(v) : round(v)}  ${said}` : String(said), x1, y + 12)
  ctx.textAlign = 'left'
  const ty = y + 30, t = (v - d.min) / (d.max - d.min)
  ctx.fillStyle = c.line
  ctx.fillRect(x0, ty - 1.5, x1 - x0, 3)
  ctx.fillStyle = c.accent
  ctx.fillRect(x0, ty - 1.5, (x1 - x0) * t, 3)
  ctx.beginPath()
  ctx.arc(x0 + (x1 - x0) * t, ty, 7, 0, 2 * Math.PI)
  ctx.fill()
  hits.push({ x0: x0 - 8, x1: x1 + 8, y0: ty - 12, y1: ty + 12, dial: d, track: [x0, x1] })
  return y + ROW.slider
}

// A value from a point along a slider's track, kept to its step.
export function valueAt(hit, x) {
  const d = hit.dial, [x0, x1] = hit.track
  const t = Math.max(0, Math.min(1, (x - x0) / (x1 - x0)))
  const v = d.min + t * (d.max - d.min)
  return d.step ? Math.round(v / d.step) * d.step : v
}

const spaced = s => s.toUpperCase().split('').join(' ')
const round = v => (Math.abs(v) >= 10 ? Math.round(v) : +v.toFixed(2))
