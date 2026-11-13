// The style's drawing: the panel at the left, the picture beside it at
// k = min(room / W, room / H, 1) (spec 1.4), never larger than 1:1. With Emblem
// ticked, a row of icons at 16 to 128 px sits under it (9). Moving a dial redraws
// the panel at once and the picture once the hand rests.
import { picture } from './picture.js'
import { paint, icon } from './paint.js'
import { text } from './text.js'
import { panel, defaults, valueAt, typed, press, SAVED, captured } from './dials.js'
import { sweepLooks, dressed, sweepAt } from './sweep.js'
import { PRESETS, OPENING } from './presets.js'

const ICONS = [16, 24, 32, 48, 64, 128]

export default function draw({ canvas, theme, size, on, field, cursor, answer, change }) {
  const ctx = canvas.getContext('2d')
  const values = defaults()
  const colours = {
    panel: theme?.inner ?? '#1d1d1b', line: theme?.line ?? '#3a3a36', text: theme?.text ?? '#e7e4e0',
    muted: theme?.muted ?? '#9a978f',
    // The page's sea is its ground (#161614 on dark), so the accent is the drawing's own water blue.
    accent: '#3198e8',
  }
  const around = theme?.dark === false ? '#f6f5f2' : '#161614'
  const dials = panel(values, colours)
  let made = picture(values, text)
  let drag = null, pending = 0, shownFields = new Set(), noteTimer = 0
  // The sweep: the picture painted once in each look, then a line crossing it with the next behind.
  let area = null, cache = null, sweepTimer = 0
  const t0 = Date.now()
  function looksPainted() {
    const { dpr = 1 } = size, key = [values.palette, values.richness, values.background, values.photos, area.k, dpr].join('|')
    if (cache && cache.made === made && cache.key === key) return cache.looks
    const looks = sweepLooks(values).map(look => {
      const m = dressed(made, values, look)
      const c = new OffscreenCanvas(Math.max(1, Math.round(made.W * area.k * dpr)), Math.max(1, Math.round(made.H * area.k * dpr)))
      const cx = c.getContext('2d')
      cx.setTransform(dpr, 0, 0, dpr, 0, 0)
      paint(cx, m, values, { x: 0, y: 0, k: area.k, dpr })
      return { c, line: m.light ? m.base.ink : m.base.paper }
    })
    cache = { made, key, looks }
    return looks
  }
  function paintSweep() {
    const looks = looksPainted(), { x, y, k } = area, w = made.W * k, h = made.H * k
    const s = sweepAt(Date.now() - t0, looks.length, values)
    ctx.drawImage(looks[s.now].c, x, y, w, h)
    if (s.moved <= 0) return
    const down = s.way === 'down', at = (down ? h : w) * s.moved
    ctx.save()
    ctx.beginPath()
    down ? ctx.rect(x, y, w, at) : ctx.rect(x, y, at, h)
    ctx.clip()
    ctx.drawImage(looks[s.next].c, x, y, w, h)
    ctx.restore()
    if (!values.sweepLine || s.moved >= 1) return
    ctx.fillStyle = looks[s.next].line
    down ? ctx.fillRect(x, y + at - 1, w, 2) : ctx.fillRect(x + at - 1, y, 2, h)
  }
  function tick() {
    if (!values.sweep || !area) { sweepTimer = 0; return }
    const { dpr = 1 } = size
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    paintSweep()
    sweepTimer = setTimeout(tick, 33)
  }

  // Presets kept on the map: one local.ridges_setup item each, its title the name,
  // its setup the values (the layout's writes let the page make them as the person looking).
  const TYPE = 'local.ridges_setup'
  const items = () => (answer?.items ?? []).filter(it => it.type === TYPE)
  function heard() {
    for (const k of Object.keys(SAVED)) delete SAVED[k]
    for (const it of items()) if (it.fields?.setup && typeof it.fields.setup === 'object') SAVED[it.title] = it.fields.setup
  }
  heard()
  function say(text) {
    values.presetNote = text
    render()
    clearTimeout(noteTimer)
    noteTimer = setTimeout(() => { values.presetNote = ''; render() }, 4000)
  }
  async function keep(what) {
    if (!change) return say('Saving needs the map')
    const name = String((what === 'save' ? values.presetName : values.preset) ?? '').trim()
    if (!name) return say(what === 'save' ? 'Name it first' : 'Choose one first')
    if (name in PRESETS) return say('A built-in preset stays as it is')
    const it = items().find(i => i.title === name)
    if (what === 'delete' && !it) return say('Not on the map')
    const setup = captured(values)
    const ops = what === 'save'
      ? [it ? { op: 'update', id: it.id, props: { setup } } : { op: 'create', type: TYPE, title: name, props: { setup } }]
      : [{ op: 'archive', id: it.id }]
    say(what === 'save' ? 'Saving…' : 'Deleting…')
    const done = await change(ops, what === 'save' ? `Saved the ridges preset "${name}"` : `Deleted the ridges preset "${name}"`)
    if (done?.error) return say(String(done.error))
    if (done?.status === 'proposed') return say('Waits for approval')
    if (what === 'save') { SAVED[name] = setup; values.preset = name }
    else { delete SAVED[name]; if (values.preset === name) values.preset = OPENING }
    say(what === 'save' ? `Saved "${name}"` : `Deleted "${name}"`)
  }

  function render() {
    const { width, height, dpr = 1 } = size
    if (canvas.width !== Math.round(width * dpr)) canvas.width = Math.round(width * dpr)
    if (canvas.height !== Math.round(height * dpr)) canvas.height = Math.round(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = around
    ctx.fillRect(0, 0, width, height)
    const roomW = width - dials.width - 40, roomH = height - 40 - (values.emblem ? 300 : 0)
    const k = Math.max(0.01, Math.min(roomW / made.W, roomH / made.H, 1))
    const x = dials.width + 20 + (roomW - made.W * k) / 2, y = 20 + (roomH - made.H * k) / 2
    area = { x, y, k }
    if (values.sweep) { paintSweep(); if (!sweepTimer) sweepTimer = setTimeout(tick, 33) }
    else paint(ctx, made, values, { x, y, k, dpr })
    if (values.emblem) {
      let ix = dials.width + 20
      for (const px of ICONS) {
        const c = icon(made, values, Math.round(px * dpr))
        ctx.drawImage(c, ix, height - 300 + 20 + (128 - px), px, px)
        ix += px + 16
      }
    }
    dials.paint(ctx, height)
    lay()
  }

  // Lay the page's text fields over the open text dials, and take away the rest.
  function lay() {
    if (!field) return
    const now = new Set()
    for (const h of dials.fields()) {
      now.add(h.dial.key)
      field(h.dial.key, { x: h.x0, y: h.y0, width: h.x1 - h.x0, height: h.y1 - h.y0, value: h.value ?? values[h.dial.key] ?? '', title: h.dial.label })
    }
    for (const k of shownFields) if (!now.has(k)) field(k, null)
    shownFields = now
  }

  function remake(soon) {
    clearTimeout(pending)
    pending = setTimeout(() => { made = picture(values, text); render() }, soon ? 150 : 0)
  }

  function set(hit, x) {
    values[hit.dial.key] = valueAt(hit, x)
    render()
    remake(true)
  }

  on?.('pointerdown', e => {
    const h = dials.hit(e.x, e.y)
    if (!h || h.inside) return
    if (h.close) { dials.closeMenu(); render(); return }
    if (h.rows) { dials.openMenu(h); render(); return }
    if ('pick' in h) { dials.closeMenu(); press(h, values); render(); remake(); return }
    if (h.section) { dials.toggle(h.section); render() }
    else if (h.track) { drag = h; set(h, e.x) }
    else {
      const again = press(h, values)
      if (values.want) { const what = values.want; delete values.want; keep(what); return }
      render(); if (again) remake()
    }
  })
  on?.('pointermove', e => {
    if (drag) return set(drag, e.x)
    cursor?.(dials.hit(e.x, e.y) ? 'pointer' : 'default')
  })
  on?.('pointerup', () => { if (drag) { drag = null; remake() } })
  on?.('wheel', e => { if (e.x < dials.width && dials.scrollBy(e.deltaY, e.x, e.y)) render() })
  on?.('field', ({ key, value, done }) => {
    if (!typed(values, key, value)) return
    render()
    remake(!done)
  })
  on?.('resize', render)
  // The map changed (a preset saved here or elsewhere): the presets are read again, the picture kept.
  on?.('answer', next => { answer = next; heard(); render() })
  render()
}
