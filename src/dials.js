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
    { key: 'mode', label: 'Land', kind: 'select', value: 'diffusion', options: [
      ['noise', 'Land from noise: one field'], ['chains', 'Land from chains'],
      ['diffusion', 'Land from diffusion'], ['along', 'Diffusion along chains']] },
    { key: 'seedLetter', label: 'Seed with a letter', kind: 'check', value: false },
    { key: 'letter', label: 'Letter', kind: 'text', value: 'A', when: v => v.seedLetter },
    { key: 'letterSize', label: 'Letter size', min: 0.5, max: 1.1, value: 0.8, ends: 'small · full', when: v => v.seedLetter },
    { key: 'letterStrength', label: 'Letter strength', min: 0, max: 1, value: 0.65, ends: 'hint · clear', when: v => v.seedLetter },
    { key: 'pattern', label: 'Pattern', min: 0, max: 1, value: 0.7, ends: 'spots · worms · coral', when: grown },
    { key: 'grain', label: 'Scale', min: 1.2, max: 3.6, value: 2.1, ends: 'fine · broad', when: grown },
    { key: 'variety', label: 'Variety', min: 0, max: 1, value: 0.25, ends: 'one · many', when: grown },
    { key: 'warp', label: 'Warp', min: 0, max: 2, value: 0.5, ends: 'calm · wild', when: grown },
    { key: 'noise', label: 'Noise', min: 0, max: 1, value: 0.2, ends: 'pure · mixed', when: grown },
    { key: 'archipelagos', label: 'Archipelagos', min: 1, max: 24, step: 1, value: 7, when: v => v.mode !== 'noise' },
  ] },
  { section: 'Land', items: [
    { key: 'land', label: 'Land', min: 0.08, max: 0.8, value: 0.3, ends: 'sea · land' },
    { key: 'islands', label: 'Islands', min: 0, max: 1, value: 0, ends: 'few, large · many, small' },
    { key: 'lift', label: 'Height', min: 40, max: 520, value: 260, ends: 'low · tall' },
    { key: 'slope', label: 'Max slope', min: 0.25, max: 5, value: 0.75 },
    { key: 'slopeVariety', label: 'Slope variety', min: 0, max: 1, value: 0.3, ends: 'steady · varied' },
    { key: 'peaks', label: 'Peaks', min: 0, max: 1, value: 0, ends: 'bands · summits' },
    { key: 'rugged', label: 'Rugged', min: 0, max: 1, value: 0.8, ends: 'hills · peaks' },
  ] },
  { section: 'Terraces', items: [
    { key: 'band', label: 'Step', min: 6, max: 60, value: 20, ends: 'fine · coarse' },
  ] },
  { section: 'Rows', items: [
    { key: 'rows', label: 'Rows', min: 30, max: 240, step: 1, value: 2520 / (64 / 3), shown: v => Math.round(v) },
  ] },
  { section: 'Geography', items: [
    { key: 'hierarchy', label: 'Hierarchy', min: 0, max: 1, value: 0, ends: 'even · few large', when: v => v.mode === 'chains' },
    { key: 'age', label: 'Age', min: 0, max: 1, value: 0, ends: 'none · strong', when: v => v.mode === 'chains' },
    { key: 'relief', label: 'Relief', min: 0, max: 1, value: 1, ends: 'even · varied' },
    { key: 'shallows', label: 'Shallows', min: 0, max: 5, step: 1, value: 3, ends: 'none · many' },
    { key: 'edges', label: 'Edges', min: 0, max: 1, value: 0.35, ends: 'narrow · wide' },
    { key: 'foothills', label: 'Foothills', min: 0, max: 1, value: 0.5, ends: 'none · many' },
    { key: 'repeat', label: 'Repeat left to right', kind: 'check', value: false },
    { key: 'seed', label: 'Reseed', kind: 'button', value: 'hero' },
  ] },
]

// The dials a grown pattern has: not in "one field" or "from chains".
function grown(v) { return v.mode === 'diffusion' || v.mode === 'along' }

export function defaults() {
  const out = {}
  for (const s of DIALS) for (const d of s.items) out[d.key] = d.value
  return out
}

const ROW = { head: 30, slider: 44, text: 52, button: 34, check: 28, top: 48, pad: 16 }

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
        for (const d of s.items) if (!d.when || d.when(values)) y = item(ctx, d, values, c, y, width, hits)
        y += 6
      }
      ctx.restore()
    },
  }
}

function item(ctx, d, values, c, y, width, hits) {
  const x0 = ROW.pad, x1 = width - ROW.pad
  if (d.kind === 'select') {
    // A select: its option in a box, stepping to the next with a click.
    ctx.strokeStyle = c.line
    ctx.strokeRect(x0 + 0.5, y + 4.5, x1 - x0 - 1, 24)
    ctx.fillStyle = c.text
    ctx.font = '12px system-ui, sans-serif'
    ctx.fillText(d.options.find(([v]) => v === values[d.key])?.[1] ?? '', x0 + 6, y + 17)
    ctx.textAlign = 'right'
    ctx.fillText('▾', x1 - 6, y + 17)
    ctx.textAlign = 'left'
    hits.push({ x0, x1, y0: y + 4, y1: y + 28, dial: d })
    return y + ROW.button
  }
  if (d.kind === 'check') {
    ctx.strokeStyle = c.muted
    ctx.strokeRect(x0 + 0.5, y + 7.5, 12, 12)
    if (values[d.key]) { ctx.fillStyle = c.accent; ctx.fillRect(x0 + 3, y + 10, 7, 7) }
    ctx.fillStyle = c.text
    ctx.font = '13px system-ui, sans-serif'
    ctx.fillText(d.label, x0 + 20, y + 14)
    hits.push({ x0, x1, y0: y + 2, y1: y + ROW.check - 2, dial: d })
    return y + ROW.check
  }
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

// A click on a select or a checkbox: steps or flips its value, and says whether it did.
export function press(hit, values) {
  const d = hit.dial
  if (d?.kind === 'check') values[d.key] = !values[d.key]
  else if (d?.kind === 'select') {
    const i = d.options.findIndex(([v]) => v === values[d.key])
    values[d.key] = d.options[(i + 1) % d.options.length][0]
  } else return false
  return true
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
