// The dials, as data: the panel's sections and controls in the spec's order
// (section 11), each named as the original's panel names it, with its range,
// step and "shown when". Only controls that change the picture are here (11.10).
import { PALETTES } from './palettes.js'
import { PLACE_ORDER, byKey } from './colour.js'
import { PRESETS, FRAMES, FACES, OPENING } from './presets.js'

// The palette menu's order (6.8): Canada, Elsewhere, Canada set aside, By hand.
const GROUPS = ['Canada', 'Elsewhere', 'Canada, set aside', 'By hand']
export const MENU = GROUPS.flatMap(g => PALETTES.filter(p => p.group === g))

// The chosen palette as the panel holds it: raw, with any edits made here.
export function palette(values, key = values.palette) {
  const raw = byKey(key) ?? MENU[0]
  return { ...raw, ...(values.custom?.[raw.key] ?? {}) }
}

const diffusion = v => v.source === 'diffusion' || v.source === 'diffusion-chains'
const slider = (key, label, min, max, step, when) => ({ key, label, min, max, step, ...(when ? { when } : {}) })
const check = (key, label, when) => ({ key, label, kind: 'check', ...(when ? { when } : {}) })

// Sets the ticked list (6.8), kept in panel order.
const tick = keep => v => { v.ticked = PLACE_ORDER.filter(k => keep(byKey(k).group)) }

// Fisher–Yates over the colours and weights from the last index down; accents stay.
function shuffle(values) {
  const p = palette(values)
  const colours = [...p.colours], weights = p.weights ? [...p.weights] : null
  for (let i = colours.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [colours[i], colours[j]] = [colours[j], colours[i]]
    if (weights) [weights[i], weights[j]] = [weights[j], weights[i]]
  }
  values.custom ??= {}
  values.custom[p.key] = { ...(values.custom[p.key] ?? {}), colours, ...(weights ? { weights } : {}) }
}

// Presets saved on the map (local.ridges_setup items), by name, as the page last heard of them.
export const SAVED = {}
// A preset's names: those built in, then those saved on the map.
export const presetNames = () => [...Object.keys(PRESETS), ...Object.keys(SAVED).filter(k => !(k in PRESETS)).sort((a, b) => a.localeCompare(b))]

// Loading a preset sets every value (section 10); a saved one brings its palette edits too.
function load(values, name) {
  const s = PRESETS[name] ?? SAVED[name]
  if (!s) return
  Object.assign(values, structuredClone(s))
  values.custom = structuredClone(s.custom ?? {})
  values.mix = structuredClone(s.mix ?? null)
  values.preset = name
  values.editing = null
}

// What a preset keeps: every value but the panel's own state.
export function captured(values) {
  const { preset, presetName, presetNote, editing, want, ...rest } = values
  return structuredClone(rest)
}

export const DIALS = [
  { section: 'Presets', open: true, items: [
    { key: 'preset', label: 'Preset', kind: 'select', get options() { return presetNames().map(k => [k, k]) }, load },
    { key: 'presetName', label: 'Save as', kind: 'text' },
    { key: 'presetActs', kind: 'buttons', items: [
      { key: 'presetSave', label: 'Save', kind: 'button', do: v => { v.want = 'save' } },
      { key: 'presetDelete', label: 'Delete', kind: 'button', do: v => { v.want = 'delete' } },
    ] },
    { key: 'presetNote', kind: 'note' },
  ] },
  { section: 'Sweep', items: [
    check('sweep', 'Sweep between looks'),
    slider('sweepSeconds', 'Seconds a look', 1, 8, 0.5, v => v.sweep),
    { key: 'sweepWay', label: 'Line runs', kind: 'choice', when: v => v.sweep,
      options: [['down', 'Down'], ['across', 'Across'], ['turns', 'Turns']] },
    check('sweepLine', 'Show the line', v => v.sweep),
  ] },
  { section: 'Palette', items: [
    { key: 'palette', label: 'Palette', kind: 'palette' },
    { key: 'swatches', label: 'Swatches', kind: 'swatches' },
    { key: 'background', label: 'Background', kind: 'choice',
      options: [[null, 'From palette'], ['#161614', 'Neutral dark'], ['#f6f5f2', 'Paper']] },
    slider('richness', 'Richness', 0, 3, 0.05),
    check('photos', 'As in the photos'),
    { key: 'shuffle', label: 'Shuffle colours', kind: 'button', do: shuffle },
  ] },
  { section: 'Type and frame', open: true, items: [
    { key: 'face', label: 'Face', kind: 'select', options: FACES.map(([v, l]) => [v, l]) },
    slider('weight', 'Weight', 400, 900, 50),
    { key: 'frame', label: 'Frame', kind: 'select', options: Object.entries(FRAMES).map(([k, f]) => [k, f.label]) },
    check('name', 'Name'),
    { key: 'nameText', label: 'Name text', kind: 'text' },
    slider('nameSize', 'Name size', 0.04, 0.3, 0.005, v => v.name),
    slider('clearing', 'Clearing', 0, 2, 0.01, v => v.name),
    slider('flow', 'Flow', 0, 1, 0.01, v => v.name && v.swell),
    slider('flowReach', 'Flow reach', 0.1, 3, 0.01, v => v.flow > 0),
    slider('flowRoom', 'Flow room', 0, 1, 0.01, v => v.flow > 0),
    check('wholeName', 'Part round the whole name', v => v.flow > 0),
    check('capitals', 'Capitals'),
    check('italic', 'Italic'),
    check('glow', 'Glow'),
    slider('spacing', 'Spacing', 0, 0.8, 0.01),
    { key: 'position', label: 'Position', kind: 'select',
      options: [['low-left', 'Lower left'], ['low-centre', 'Lower centre'], ['centre', 'Centre']] },
    slider('lineWeight', 'Line weight', 0.3, 2.5, 0.01, v => v.glow),
    slider('thickening', 'Thickening', 0, 2, 0.01, v => v.glow),
    slider('glowAmount', 'Glow', 0, 3, 0.01, v => v.glow),
    slider('halo', 'Halo', 0, 2, 0.01, v => v.glow),
    { key: 'glowColour', label: 'Glow colour', kind: 'select', when: v => v.glow,
      options: [['pale', 'Palest water'], ['shallows', 'Shallows'], ['paper', 'Paper'], ['screen', 'Screen blue']] },
  ] },
  { section: 'Emblem', items: [
    check('emblem', 'Emblem'),
  ] },
  { section: 'Archipelagos', items: [
    { key: 'source', label: 'Source', kind: 'select', options: [
      ['noise', 'Land from noise: one field'], ['chains', 'Land from chains'],
      ['diffusion', 'Land from diffusion'], ['diffusion-chains', 'Diffusion along chains']] },
    check('letterOn', 'Seed with a letter'),
    { key: 'letter', label: 'Letter', kind: 'text' },
    slider('letterSize', 'Letter size', 0.2, 1.4, 0.01),
    slider('letterStrength', 'Letter strength', 0, 1.5, 0.01),
    slider('pattern', 'Pattern', -0.3, 1.5, 0.05, diffusion),
    slider('scale', 'Scale', -0.3, 1.6, 0.05, diffusion),
    slider('variety', 'Variety', 0, 2, 0.05, diffusion),
    slider('warp', 'Warp', 0, 3, 0.01, diffusion),
    slider('noise', 'Noise', 0, 1, 0.01, diffusion),
    slider('archipelagos', 'Archipelagos', 1, 24, 1),
    check('onMap', 'Place them as on a map'),
    { key: 'tick', kind: 'buttons', items: [
      { key: 'all', label: 'All', kind: 'button', do: tick(() => true) },
      { key: 'canada', label: 'Canada', kind: 'button', do: tick(g => g === 'Canada') },
      { key: 'elsewhere', label: 'Elsewhere', kind: 'button', do: tick(g => !g.startsWith('Canada')) },
    ] },
    ...PLACE_ORDER.map(place => ({ key: 'ticked', place, label: byKey(place).name, kind: 'check' })),
  ] },
  { section: 'Land', items: [
    slider('land', 'Land', 0, 1, 0.01),
    slider('islands', 'Islands', 0, 3, 0.01),
    slider('height', 'Height', 0, 3, 0.01),
    slider('maxSlope', 'Max slope', 0, 5, 0.05),
    slider('slopeVariety', 'Slope variety', 0, 2, 0.01),
    slider('peaks', 'Peaks', 0, 2, 0.01),
    slider('rugged', 'Rugged', 0, 2, 0.01),
  ] },
  { section: 'Terraces', items: [
    slider('step', 'Step', 0.05, 5, 0.01),
    slider('soft', 'Soft', 0.01, 1, 0.01),
    slider('bands', 'Bands', 1, 20, 1),
  ] },
  { section: 'Rows', items: [
    slider('rows', 'Rows', 6, 400, 1),
    check('swell', 'Swell lines'),
    slider('swellReach', 'Swell reach', 0, 1, 0.01, v => v.swell),
  ] },
  { section: 'Sky', items: [
    slider('clouds', 'Clouds', 0, 1, 0.01),
    slider('cloudSize', 'Cloud size', 0.2, 3, 0.01, v => v.clouds > 0),
    slider('heart', 'Billow at heart', 0, 6, 0.05),
    slider('tips', 'Billow at tips', 0, 6, 0.05),
    slider('fromPeaks', 'From peaks', 0, 1, 0.01),
    slider('spread', 'Spread', 0, 1, 0.01),
    slider('wind', 'Wind', 0, 2, 0.01),
    slider('windDir', 'Wind direction', 0, 360, 1),
    slider('opacity', 'Opacity', 0.2, 1, 0.01),
    slider('shadow', 'Shadow', 0, 1, 0.01),
  ] },
  { section: 'Geography', items: [
    check('landforms', 'Landforms by place'),
    slider('hierarchy', 'Hierarchy', 0, 1.3, 0.01),
    slider('age', 'Age', 0, 1.2, 0.01),
    slider('relief', 'Relief', 0, 2, 0.01),
    slider('edges', 'Edges', 0, 2, 0.01),
    slider('foothills', 'Foothills', 0, 4, 0.01),
    slider('shallows', 'Shallows', 0, 3, 0.01),
    slider('line', 'Line', 0, 8, 0.05),
    check('repeat', 'Repeat left to right'),
    { key: 'reseed', label: 'Reseed', kind: 'button', do: v => { v.seed += 1 } },
  ] },
]

// The page opens on Share (section 10).
export function defaults() {
  return { ...structuredClone(PRESETS[OPENING]), custom: {}, preset: OPENING }
}

const ROW = { head: 30, slider: 44, text: 52, button: 34, check: 28, top: 48, pad: 16 }

// The panel: paints itself at the left of the canvas and says what is under a point.
export function panel(values, colours, width = 260) {
  const open = new Set(DIALS.filter(s => s.open).map(s => s.section))
  let hits = []
  // The panel scrolls when its open sections run past the canvas's foot:
  // hits are kept where they are drawn on the panel, before the scroll.
  let scroll = 0, tall = 0, seen = 0
  // A select's menu, while it is open: its options under the control (over it
  // when there is more room above), in canvas coordinates, scrolled by off.
  let menu = null
  const clamp = () => { scroll = Math.max(0, Math.min(scroll, tall - seen)) }
  return {
    width,
    toggle(section) { open.has(section) ? open.delete(section) : open.add(section) },
    hit(x, y) {
      if (menu) {
        const m = menu
        if (x < m.x0 || x > m.x1 || y < m.y || y > m.y + m.h) return { close: true }
        const row = m.rows[Math.floor((y - m.y - MENU_PAD + m.off) / MENU_ROW)]
        return row && !row.group ? { dial: m.dial, pick: row.value } : { inside: true }
      }
      return x < width ? hits.find(h => x >= h.x0 && x <= h.x1 && y + scroll >= h.y0 && y + scroll <= h.y1) : undefined
    },
    // Opens a select's menu from its hit, and closes it.
    openMenu(h) { menu = { dial: h.dial, rows: h.rows, x0: h.x0, x1: h.x1, top: h.y0, foot: h.y1, off: 0, y: h.y1 - scroll, h: 0 } },
    closeMenu() { menu = null },
    // Scrolls by the wheel's delta, and says whether anything moved: an open
    // menu scrolls its own options when the wheel is over it, and closes otherwise.
    scrollBy(dy, x, y) {
      if (menu && x != null && x >= menu.x0 && x <= menu.x1 && y >= menu.y && y <= menu.y + menu.h) {
        const was = menu.off
        menu.off = Math.max(0, Math.min(menu.off + dy, menu.rows.length * MENU_ROW + 2 * MENU_PAD - menu.h))
        return menu.off !== was
      }
      const closed = !!menu
      menu = null
      const was = scroll; scroll += dy; clamp(); return scroll !== was || closed
    },
    // The text fields the page should lay over the canvas: one per open text dial
    // wholly in sight, where it is on the canvas.
    fields() {
      // A field an open menu covers is taken away while it is open.
      const covered = h => menu && h.y1 - scroll > menu.y && h.y0 - scroll < menu.y + menu.h
      return hits.filter(h => h.dial?.kind === 'text' && h.y0 - scroll >= 0 && h.y1 - scroll <= seen && !covered(h))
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
      if (menu) paintMenu(ctx, menu, values, c, scroll, height)
    },
  }
}

function item(ctx, d, values, c, y, width, hits) {
  const x0 = ROW.pad, x1 = width - ROW.pad
  if (d.kind === 'select') {
    // A select: its label and option in a box; a click opens its options.
    ctx.strokeStyle = c.line
    ctx.lineWidth = 1
    ctx.strokeRect(x0 + 0.5, y + 4.5, x1 - x0 - 1, 24)
    ctx.font = '11px system-ui, sans-serif'
    ctx.fillStyle = c.muted
    const lw = ctx.measureText(d.label).width
    ctx.fillText(d.label, x0 + 6, y + 17)
    ctx.fillStyle = c.text
    ctx.font = '12px system-ui, sans-serif'
    ctx.textAlign = 'right'
    ctx.fillText('▾', x1 - 6, y + 17)
    const said = d.options.find(([v]) => v === values[d.key])?.[1] ?? ''
    ctx.fillText(fit(ctx, said, x1 - x0 - lw - 36), x1 - 20, y + 17)
    ctx.textAlign = 'left'
    hits.push({ x0, x1, y0: y + 4, y1: y + 28, dial: d, rows: d.options.map(([value, said]) => ({ value, said })) })
    return y + ROW.button
  }
  if (d.kind === 'check') {
    const on = d.place ? values.ticked?.includes(d.place) : values[d.key]
    ctx.strokeStyle = c.muted
    ctx.lineWidth = 1
    ctx.strokeRect(x0 + 0.5, y + 7.5, 12, 12)
    if (on) { ctx.fillStyle = c.accent; ctx.fillRect(x0 + 3, y + 10, 7, 7) }
    ctx.fillStyle = c.text
    ctx.font = '13px system-ui, sans-serif'
    ctx.fillText(fit(ctx, d.label, x1 - x0 - 20), x0 + 20, y + 14)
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
  if (d.kind === 'text') {
    ctx.fillStyle = c.text
    ctx.font = '13px system-ui, sans-serif'
    ctx.fillText(d.label, x0, y + 12)
    hits.push({ x0, x1, y0: y + 24, y1: y + 48, dial: d })
    return y + ROW.text
  }
  // A slider: label and value on one line, the track below.
  const v = values[d.key]
  ctx.fillStyle = c.muted
  ctx.font = '11px system-ui, sans-serif'
  const said = String(round(v))
  const sw = ctx.measureText(said).width
  ctx.textAlign = 'right'
  ctx.fillText(said, x1, y + 12)
  ctx.textAlign = 'left'
  ctx.fillStyle = c.text
  ctx.font = '13px system-ui, sans-serif'
  ctx.fillText(fit(ctx, d.label, x1 - x0 - sw - 10), x0, y + 12)
  const ty = y + 30, t = Math.max(0, Math.min(1, (v - d.min) / (d.max - d.min)))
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

// A click on a control: picks or steps a select, flips a tick, runs a button or a pick.
// Says whether the picture must be made again.
export function press(hit, values) {
  if (hit.act) { hit.act(values); return !!hit.remake }
  const d = hit.dial
  if (d?.kind === 'check') {
    if (d.place) {
      const had = new Set(values.ticked ?? [])
      had.has(d.place) ? had.delete(d.place) : had.add(d.place)
      values.ticked = PLACE_ORDER.filter(k => had.has(k))
    } else values[d.key] = !values[d.key]
  } else if (d?.kind === 'select' && 'pick' in hit) {
    if (d.load) d.load(values, hit.pick)
    else values[d.key] = hit.pick
  } else if (d?.kind === 'palette' && 'pick' in hit) {
    values[d.key] = hit.pick
    values.editing = null
  } else if (d?.kind === 'select') {
    const n = d.options.length
    const i = d.options.findIndex(([v]) => v === values[d.key])
    const next = d.options[((i < 0 ? (hit.step < 0 ? 0 : -1) : i) + (hit.step ?? 1) + n) % n][0]
    if (d.load) d.load(values, next)
    else values[d.key] = next
  } else if (d?.kind === 'button') d.do(values)
  else return false
  return true
}

// A value from a point along a slider's track, snapped to the step counted from
// the minimum, with as many decimals as the step or the minimum has (11).
export function valueAt(hit, x) {
  const d = hit.dial, [x0, x1] = hit.track
  const t = Math.max(0, Math.min(1, (x - x0) / (x1 - x0)))
  return snap(d, d.min + t * (d.max - d.min))
}

export function snap(d, v) {
  const places = Math.max(decimals(d.step), decimals(d.min))
  const s = d.min + Math.round((v - d.min) / d.step) * d.step
  return +Math.max(d.min, Math.min(d.max, s)).toFixed(places)
}
const decimals = n => (String(n).split('.')[1] ?? '').length

const spaced = s => s.toUpperCase().split('').join(' ')
const round = v => (Math.abs(v) >= 10 ? Math.round(v) : +v.toFixed(3))

// The palette's own controls. Each hit carries what a click does to the values
// (act) and whether the picture must be made again (remake).
const PICKS = {
  // The palette in force, its group beside the label; a click opens every palette, by group.
  palette(ctx, d, values, c, y, width, hits) {
    const x0 = ROW.pad, x1 = width - ROW.pad
    const at = Math.max(0, MENU.findIndex(p => p.key === values[d.key]))
    label(ctx, d.label, MENU[at].group, c, x0, x1, y)
    ctx.fillStyle = c.text
    ctx.font = '13px system-ui, sans-serif'
    ctx.strokeStyle = c.line
    ctx.lineWidth = 1
    ctx.strokeRect(x0 + 0.5, y + 24.5, x1 - x0 - 1, 24)
    ctx.textAlign = 'right'
    ctx.fillText('▾', x1 - 6, y + 37)
    ctx.textAlign = 'left'
    ctx.fillText(fit(ctx, MENU[at].name, x1 - x0 - 30), x0 + 6, y + 37)
    const rows = GROUPS.flatMap(g => [{ group: g }, ...MENU.filter(p => p.group === g).map(p => ({ value: p.key, said: p.name }))])
    hits.push({ x0, x1, y0: y + 24, y1: y + 48, dial: d, rows })
    return y + ROW.text
  },
  // Paper, ink and the colours as squares; a click picks one to type its colour in.
  swatches(ctx, d, values, c, y, width, hits) {
    const x0 = ROW.pad, x1 = width - ROW.pad
    const p = palette(values)
    const sw = [p.paper, p.ink, ...p.colours]
    label(ctx, d.label, '', c, x0, x1, y)
    const per = Math.floor((x1 - x0 + 4) / 24)
    sw.forEach((colour, i) => {
      const sx = x0 + (i % per) * 24, sy = y + 24 + Math.floor(i / per) * 24
      ctx.fillStyle = colour
      ctx.fillRect(sx, sy, 20, 20)
      if (values.editing === i) { ctx.strokeStyle = c.text; ctx.lineWidth = 1.5; ctx.strokeRect(sx - 1.5, sy - 1.5, 23, 23); ctx.lineWidth = 1 }
      hits.push({ x0: sx, x1: sx + 20, y0: sy, y1: sy + 20, act: v => { v.editing = v.editing === i ? null : i } })
    })
    y += 24 + Math.ceil(sw.length / per) * 24
    if (values.editing == null || !sw[values.editing]) return y + 4
    const which = values.editing === 0 ? 'Paper' : values.editing === 1 ? 'Ink' : `Colour ${values.editing - 1}`
    hits.push({ x0, x1, y0: y, y1: y + 24, dial: { key: `swatch${values.editing}`, kind: 'text', label: `${which}, as #rrggbb` }, value: sw[values.editing] })
    return y + 32
  },
  // A choice of a few words in a row, the one in force underlined.
  choice(ctx, d, values, c, y, width, hits) {
    const x0 = ROW.pad, x1 = width - ROW.pad
    const now = values[d.key] ?? null
    const known = d.options.some(([v]) => v === now)
    label(ctx, d.label, known ? '' : now, c, x0, x1, y)
    ctx.font = '12px system-ui, sans-serif'
    let x = x0
    for (const [value, said] of d.options) {
      const w = ctx.measureText(said).width
      const on = now === value
      ctx.fillStyle = on ? c.text : c.muted
      ctx.fillText(said, x, y + 36)
      if (on) { ctx.fillStyle = c.accent; ctx.fillRect(x, y + 45, w, 2) }
      hits.push({ x0: x, x1: x + w, y0: y + 24, y1: y + 48, act: v => { v[d.key] = value }, remake: true })
      x += w + 14
    }
    return y + ROW.text
  },
  // A line of what just happened (Saved, Waits for approval), or nothing.
  note(ctx, d, values, c, y) {
    if (!values[d.key]) return y
    ctx.fillStyle = c.muted
    ctx.font = '12px system-ui, sans-serif'
    ctx.fillText(values[d.key], ROW.pad, y + 9)
    return y + 20
  },
  // A few buttons on one row.
  buttons(ctx, d, values, c, y, width, hits) {
    ctx.fillStyle = c.text
    ctx.font = '13px system-ui, sans-serif'
    let x = ROW.pad
    for (const b of d.items) {
      const w = ctx.measureText(b.label).width
      ctx.fillText(b.label, x, y + ROW.button / 2)
      ctx.fillRect(x, y + ROW.button / 2 + 9, w, 1)
      hits.push({ x0: x, x1: x + w, y0: y + 4, y1: y + ROW.button - 4, dial: b })
      x += w + 18
    }
    return y + ROW.button
  },
}

const MENU_ROW = 22, MENU_PAD = 4

// An open menu: a box of its options under its control, or over it when the
// room is above, as tall as fits in sight; the option in force marked.
function paintMenu(ctx, m, values, c, scroll, height) {
  const want = m.rows.length * MENU_ROW + 2 * MENU_PAD
  const below = height - (m.foot - scroll) - 8, above = (m.top - scroll) - 8
  const up = below < want && above > below
  m.h = Math.max(MENU_ROW + 2 * MENU_PAD, Math.min(want, up ? above : below))
  m.y = up ? m.top - scroll - m.h : m.foot - scroll
  m.off = Math.max(0, Math.min(m.off, want - m.h))
  const now = values[m.dial.key]
  ctx.save()
  ctx.fillStyle = c.panel
  ctx.fillRect(m.x0, m.y, m.x1 - m.x0, m.h)
  ctx.strokeStyle = c.muted
  ctx.lineWidth = 1
  ctx.strokeRect(m.x0 + 0.5, m.y + 0.5, m.x1 - m.x0 - 1, m.h - 1)
  ctx.beginPath()
  ctx.rect(m.x0 + 1, m.y + 1, m.x1 - m.x0 - 2, m.h - 2)
  ctx.clip()
  ctx.textBaseline = 'middle'
  m.rows.forEach((r, i) => {
    const ry = m.y + MENU_PAD + i * MENU_ROW - m.off
    if (ry + MENU_ROW < m.y || ry > m.y + m.h) return
    if (r.group) {
      ctx.fillStyle = c.muted
      ctx.font = '600 11px system-ui, sans-serif'
      ctx.fillText(fit(ctx, r.group, m.x1 - m.x0 - 16), m.x0 + 8, ry + MENU_ROW / 2)
      return
    }
    if (r.value === now) { ctx.fillStyle = c.accent; ctx.fillRect(m.x0 + 1, ry, 3, MENU_ROW) }
    ctx.fillStyle = r.value === now ? c.text : c.muted
    ctx.font = '13px system-ui, sans-serif'
    ctx.fillText(fit(ctx, r.said, m.x1 - m.x0 - 20), m.x0 + 10, ry + MENU_ROW / 2)
  })
  if (want > m.h) {
    ctx.fillStyle = c.muted
    ctx.fillRect(m.x1 - 4, m.y + (m.off / want) * m.h, 2, (m.h / want) * m.h)
  }
  ctx.restore()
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

// A typed value: text fields as typed; a swatch kept when it is a colour,
// written into the chosen palette's edits (values.custom).
export function typed(values, key, value) {
  const m = /^swatch(\d+)$/.exec(key)
  if (!m) { values[key] = value; return true }
  const hex = value.trim().toLowerCase()
  if (!/^#[0-9a-f]{6}$/.test(hex)) return false
  const p = palette(values), i = +m[1]
  const out = { paper: p.paper, ink: p.ink, colours: [...p.colours], weights: p.weights ? [...p.weights] : p.weights }
  if (i === 0) out.paper = hex
  else if (i === 1) out.ink = hex
  else if (i - 2 < out.colours.length) out.colours[i - 2] = hex
  else return false
  values.custom ??= {}
  values.custom[p.key] = out
  return true
}
