// The style's drawing: the panel of dials at the left, the picture fitted and
// centred to its right. Moving a dial redraws the panel at once and the picture
// once the hand rests; the name is a text field the page lays over the canvas.
import { face } from './face.js'
import { GLYPHS } from './glyphs.js'
import { picture } from './picture.js'
import { paint, SCHEMES } from './paint.js'
import { panel, defaults, valueAt, typed, press } from './dials.js'
import { WATER } from './palette.js'

export default function draw({ canvas, theme, size, on, field, cursor }) {
  const ctx = canvas.getContext('2d')
  const glyphs = face(GLYPHS)
  // The ground follows the page's theme (The ridges kit), until Background is moved.
  const themed = () => (theme?.dark === false ? 'Paper' : 'Neutral dark')
  const values = { ...defaults(), ground: themed() }
  const scheme = theme?.dark === false ? 'paper' : 'dark'
  const ground = SCHEMES[scheme].ground
  const colours = {
    panel: theme?.inner ?? ground, line: theme?.line ?? '#3a3a36', text: theme?.text ?? '#e7e4e0',
    muted: theme?.muted ?? '#9a978f',
    // The page's sea is its ground (#161614 on dark), so the accent is the drawing's own water.
    accent: WATER[0],
  }
  const dials = panel(values, colours)
  let made = picture(glyphs, values)
  let drag = null, pending = 0, shownFields = new Set()

  function render() {
    const { width, height, dpr = 1 } = size
    if (canvas.width !== Math.round(width * dpr)) canvas.width = Math.round(width * dpr)
    if (canvas.height !== Math.round(height * dpr)) canvas.height = Math.round(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = ground
    ctx.fillRect(0, 0, width, height)
    const room = width - dials.width
    const { w, h } = made.drawn.frame
    const scale = Math.min(room / w, height / h) * 0.92
    paint(ctx, made, scheme, { x: dials.width + (room - w * scale) / 2, y: (height - h * scale) / 2, scale })
    dials.paint(ctx, height)
    lay()
  }

  // Lay the page's text fields over the open text dials, and take away the rest.
  function lay() {
    if (!field) return
    const now = new Set()
    for (const h of dials.fields()) {
      now.add(h.dial.key)
      field(h.dial.key, { x: h.x0, y: h.y0, width: h.x1 - h.x0, height: h.y1 - h.y0, value: h.value ?? values[h.dial.key], title: h.dial.label })
    }
    for (const k of shownFields) if (!now.has(k)) field(k, null)
    shownFields = now
  }

  function remake(soon) {
    clearTimeout(pending)
    pending = setTimeout(() => { made = picture(glyphs, values); render() }, soon ? 120 : 0)
  }

  function set(hit, x) {
    values[hit.dial.key] = valueAt(hit, x)
    render()
    remake(true)
  }

  on?.('pointerdown', e => {
    const h = dials.hit(e.x, e.y)
    if (!h) return
    if (h.section) { dials.toggle(h.section); render() }
    else if (h.act) { h.act(values); render(); if (h.remake) remake() }
    else if (press(h, values)) { if (h.dial.presets) values.ground = themed(); render(); remake() }
    else if (h.dial.kind === 'button') { values.seed = Math.random().toString(36).slice(2, 8); remake() }
    else if (h.track) { drag = h; set(h, e.x) }
  })
  on?.('pointermove', e => {
    if (drag) return set(drag, e.x)
    cursor?.(dials.hit(e.x, e.y) ? 'pointer' : 'default')
  })
  on?.('pointerup', () => { if (drag) { drag = null; remake() } })
  on?.('wheel', e => { if (e.x < dials.width && dials.scrollBy(e.deltaY)) render() })
  on?.('field', ({ key, value, done }) => {
    if (!typed(values, key, value)) return
    if (done) remake(); else remake(true)
  })
  on?.('resize', render)
  render()
}
