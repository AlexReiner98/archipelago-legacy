import { PALETTES } from './palette.js'

// The dials, as data: the sections and controls of the panel, each named as the
// real Ridges' panel names it, with its range and the words at its two ends.
// Only controls that change the picture are here (Alex, 2 Nov: leave the rest out).
// The presets, as the kit names the pieces (The ridges kit, e_nqyqgrsb): each a
// set of dial values over the defaults. Share is the defaults themselves.
export const PRESETS = {
  share: {},
  hero: { frame: 'hero', seed: 'hero-1600' },
  masthead: { frame: 'wide', seed: 'masthead', size: 70 },
  emblem: { frame: 'page', text: '', seedLetter: true, letter: 'A', letterSize: 0.9, letterStrength: 0.85, palette: 'Arctic Archipelago' },
}

export const DIALS = [
  { section: 'Presets', open: true, items: [
    { key: 'preset', label: 'Preset', kind: 'select', value: 'share', presets: PRESETS,
      options: [['share', 'Share'], ['hero', 'Hero'], ['masthead', 'Masthead'], ['emblem', 'Emblem']] },
  ] },
  // Palette: a palette's swatches are the picture's colours unless As in the
  // photos is on, so they are shown only while it is off.
  { section: 'Palette', items: [
    { key: 'palette', label: 'Palette', kind: 'palette', value: 'Haida Gwaii' },
    { key: 'swatches', label: 'Swatches', kind: 'swatches', value: null, when: v => !v.photos },
    { key: 'ground', label: 'Background', kind: 'choice', options: ['Neutral dark', 'Paper', 'From palette'], value: 'Neutral dark' },
    { key: 'richness', label: 'Richness', min: 0, max: 3, value: 1, shown: v => '×' + v.toFixed(2) },
    { key: 'photos', label: 'As in the photos', kind: 'check', value: true },
  ] },
  { section: 'Frame', open: true, items: [
    { key: 'frame', label: 'Size', kind: 'select', value: 'share', options: [
      ['share', 'Share image, 1200 × 630'], ['page', 'Page, 800 × 1000'], ['hero', 'Hero, 1600 × 800'], ['wide', 'Wide hero, 2400 × 900']] },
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
  { section: 'Sky', items: [
    { key: 'clouds', label: 'Clouds', min: 0, max: 1, value: 0.35, ends: 'none · overcast' },
    { key: 'cloudSize', label: 'Cloud size', min: 0, max: 1, value: 0.3, ends: 'small · large' },
    { key: 'heart', label: 'Billow at heart', min: 0, max: 1, value: 0.42, ends: 'flat · towering' },
    { key: 'tips', label: 'Billow at tips', min: 0, max: 1, value: 0, ends: 'small · blunt' },
    { key: 'fromPeaks', label: 'From peaks', min: 0, max: 1, value: 0.95, ends: 'spread · mountains' },
    { key: 'spread', label: 'Spread', min: 0, max: 1, value: 0, ends: 'peaks · sky' },
    { key: 'wind', label: 'Wind', min: 0, max: 1, value: 1, ends: 'still · gale' },
    { key: 'opacity', label: 'Opacity', min: 0, max: 1, value: 1, ends: 'veil · solid' },
    { key: 'shadow', label: 'Shadow', min: 0, max: 1, value: 0, ends: 'none · dark' },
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
  // The panel scrolls when its open sections run past the canvas's foot:
  // hits are kept where they are drawn on the panel, before the scroll.
  let scroll = 0, tall = 0, seen = 0
  const clamp = () => { scroll = Math.max(0, Math.min(scroll, tall - seen)) }
  return {
    width,
    toggle(section) { open.has(section) ? open.delete(section) : open.add(section) },
    hit(x, y) { return x < width ? hits.find(h => x >= h.x0 && x <= h.x1 && y + scroll >= h.y0 && y + scroll <= h.y1) : undefined },
    // Scrolls by the wheel's delta, and says whether the panel moved.
    scrollBy(dy) { const was = scroll; scroll += dy; clamp(); return scroll !== was },
    // The text fields the page should lay over the canvas: one per open text dial
    // wholly in sight, where it is on the canvas.
    fields() {
      return hits.filter(h => h.dial?.kind === 'text' && h.y0 - scroll >= 0 && h.y1 - scroll <= seen)
        .map(h => ({ ...h, y0: h.y0 - scroll, y1: h.y1 - scroll }))
    },
    paint(ctx, height) {
      const c = colours
      hits = []
      seen = height
      ctx.save()
      ctx.fillStyle = c.panel
      ctx.fillRect(0, 0, width, height)
      ctx.fillStyle = c.line
      ctx.fillRect(width - 1, 0, 1, height)
      ctx.beginPath()
      ctx.rect(0, 0, width - 1, height)
      ctx.clip()
      ctx.translate(0, -scroll)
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
        for (const d of s.items) if (!d.when || d.when(values)) y = (PICKS[d.kind] ?? item)(ctx, d, values, c, y, width, hits)
        y += 6
      }
      ctx.restore()
      // What is open may have shrunk below the scroll: keep it in reach, and
      // show where the panel stands when it runs past the foot.
      tall = y + ROW.pad
      const was = scroll
      clamp()
      if (scroll !== was) return this.paint(ctx, height)
      if (tall > height) {
        ctx.fillStyle = c.muted
        ctx.fillRect(width - 4, (scroll / tall) * height, 3, (height / tall) * height)
      }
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
    // A preset sets every dial: the defaults, then its own values.
    if (d.presets) Object.assign(values, defaults(), d.presets[values[d.key]], { [d.key]: values[d.key] })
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

// The palette's own controls. Each hit carries what a click does to the values
// (act) and whether the picture must be made again (remake).
const PICKS = {
  // The palettes as a row you click through: left third back, the rest on.
  palette(ctx, d, values, c, y, width, hits) {
    const x0 = ROW.pad, x1 = width - ROW.pad
    const at = Math.max(0, PALETTES.findIndex(p => p.name === values[d.key]))
    label(ctx, d.label, PALETTES[at].group, c, x0, x1, y)
    ctx.fillStyle = c.text
    ctx.font = '13px system-ui, sans-serif'
    ctx.fillText('‹', x0, y + 36)
    ctx.textAlign = 'right'
    ctx.fillText('›', x1, y + 36)
    ctx.textAlign = 'left'
    ctx.fillText(fit(ctx, PALETTES[at].name, x1 - x0 - 36), x0 + 16, y + 36)
    const go = step => values => {
      values[d.key] = PALETTES[(at + step + PALETTES.length) % PALETTES.length].name
      values.swatches = null
      values.editing = null
    }
    const third = x0 + (x1 - x0) / 3
    hits.push({ x0, x1: third, y0: y + 24, y1: y + 48, act: go(-1), remake: true })
    hits.push({ x0: third, x1, y0: y + 24, y1: y + 48, act: go(1), remake: true })
    return y + ROW.text
  },
  // The swatches as squares; a click picks one to type its colour in.
  swatches(ctx, d, values, c, y, width, hits) {
    const x0 = ROW.pad, x1 = width - ROW.pad
    const sw = values.swatches ?? PALETTES.find(p => p.name === values.palette)?.swatches ?? []
    label(ctx, d.label, '', c, x0, x1, y)
    const per = Math.floor((x1 - x0 + 4) / 24)
    sw.forEach((colour, i) => {
      const sx = x0 + (i % per) * 24, sy = y + 24 + Math.floor(i / per) * 24
      ctx.fillStyle = colour
      ctx.fillRect(sx, sy, 20, 20)
      if (values.editing === i) { ctx.strokeStyle = c.text; ctx.lineWidth = 1.5; ctx.strokeRect(sx - 1.5, sy - 1.5, 23, 23) }
      hits.push({ x0: sx, x1: sx + 20, y0: sy, y1: sy + 20, act: v => { v.editing = v.editing === i ? null : i } })
    })
    y += 24 + Math.ceil(sw.length / per) * 24
    if (values.editing == null || !sw[values.editing]) return y + 4
    hits.push({ x0, x1, y0: y, y1: y + 24, dial: { key: `swatch${values.editing}`, kind: 'text', label: 'Swatch colour, as #rrggbb' }, value: sw[values.editing] })
    return y + 32
  },
  // A choice of a few words in a row, the chosen one underlined.
  choice(ctx, d, values, c, y, width, hits) {
    const x0 = ROW.pad
    label(ctx, d.label, '', c, x0, width - ROW.pad, y)
    ctx.font = '12px system-ui, sans-serif'
    let x = x0
    for (const option of d.options) {
      const w = ctx.measureText(option).width
      const on = values[d.key] === option
      ctx.fillStyle = on ? c.text : c.muted
      ctx.fillText(option, x, y + 36)
      if (on) { ctx.fillStyle = c.accent; ctx.fillRect(x, y + 45, w, 2) }
      hits.push({ x0: x, x1: x + w, y0: y + 24, y1: y + 48, act: v => { v[d.key] = option }, remake: true })
      x += w + 14
    }
    return y + ROW.text
  },
  check(ctx, d, values, c, y, width, hits) {
    const x0 = ROW.pad
    ctx.strokeStyle = c.muted
    ctx.lineWidth = 1
    ctx.strokeRect(x0 + 0.5, y + 5.5, 13, 13)
    if (values[d.key]) { ctx.fillStyle = c.accent; ctx.fillRect(x0 + 3, y + 8, 8, 8) }
    ctx.fillStyle = c.text
    ctx.font = '13px system-ui, sans-serif'
    ctx.fillText(d.label, x0 + 22, y + 12)
    hits.push({ x0, x1: width - ROW.pad, y0: y, y1: y + 24, act: v => { v[d.key] = !v[d.key]; v.editing = null }, remake: true })
    return y + 30
  },
}

function label(ctx, text, said, c, x0, x1, y) {
  ctx.fillStyle = c.text
  ctx.font = '13px system-ui, sans-serif'
  ctx.fillText(text, x0, y + 12)
  if (!said) return
  ctx.fillStyle = c.muted
  ctx.font = '11px system-ui, sans-serif'
  ctx.textAlign = 'right'
  ctx.fillText(said, x1, y + 12)
  ctx.textAlign = 'left'
}

function fit(ctx, text, room) {
  if (ctx.measureText(text).width <= room) return text
  while (text.length > 1 && ctx.measureText(text + '…').width > room) text = text.slice(0, -1)
  return text + '…'
}

// A colour typed for a swatch: kept when it is a colour, on a copy of the palette's swatches.
export function typed(values, key, value) {
  const m = /^swatch(\d+)$/.exec(key)
  if (!m) { values[key] = value; return true }
  if (!/^#[0-9a-f]{6}$/i.test(value.trim())) return false
  const sw = [...(values.swatches ?? PALETTES.find(p => p.name === values.palette).swatches)]
  sw[+m[1]] = value.trim().toLowerCase()
  values.swatches = sw
  return true
}
