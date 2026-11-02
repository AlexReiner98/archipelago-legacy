// Painting (spec 5.6, 7.3, 7.4 and 9): the ground, every shape in order, then
// the name over the finished picture, plain or as a window lit in the swell.
import { waters } from './colour.js'
import { setName } from './text.js'

const lineColour = made => (made.light ? made.base.ink + '2e' : made.base.paper + '4d')

// The picture at scale k on ctx, its top left at (x, y). opts.name: false to leave it out.
export function paint(ctx, made, o, { x = 0, y = 0, k = 1, dpr = 1, name = true } = {}) {
  const { W, H, base } = made
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(k, k)
  ctx.beginPath()
  ctx.rect(0, 0, W, H)
  ctx.clip()
  ctx.fillStyle = made.ground
  ctx.fillRect(0, 0, W, H)
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  const line = o.line
  for (const s of made.list) {
    ctx.beginPath()
    ctx.moveTo(s.pts[0][0], s.pts[0][1])
    for (let i = 1; i < s.pts.length; i++) ctx.lineTo(s.pts[i][0], s.pts[i][1])
    if (s.kind === 'line') {
      if (!o.swell) continue
      ctx.strokeStyle = lineColour(made)
      ctx.lineWidth = Math.max(0.6, 0.8 * line)
      ctx.stroke()
      continue
    }
    ctx.closePath()
    if (s.kind === 'shadow') {
      ctx.globalAlpha = Math.round(0.35 * s.shadow * 1000) / 1000
      ctx.fillStyle = '#000000'
      ctx.fill()
      ctx.globalAlpha = 1
      continue
    }
    if (s.kind === 'cloud') {
      ctx.globalAlpha = o.opacity
      ctx.fillStyle = base.paper
      ctx.fill()
      ctx.globalAlpha = 1
      if (line > 0) { ctx.strokeStyle = base.ink; ctx.lineWidth = 0.6 * line; ctx.stroke() }
      continue
    }
    ctx.fillStyle = s.fill
    ctx.fill()
    if (line > 0) { ctx.strokeStyle = base.ink; ctx.lineWidth = s.kind === 'shallow' ? 0.5 * line : line; ctx.stroke() }
  }
  ctx.restore()
  if (name && made.name) paintName(ctx, made, o, { x, y, k: k * dpr, scale: k, dpr })
}

// 7.3 and 7.4: the name, over the picture.
function paintName(ctx, made, o, { x, y, k, scale }) {
  const n = made.name, { W, H, base } = made
  const colour = made.light ? base.ink : base.paper
  const lines = made.lines ?? []
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  if (!o.glow || lines.length < 2) {
    setName(ctx, n)
    ctx.fillStyle = colour
    ctx.shadowColor = made.ground
    ctx.shadowBlur = 0.4 * n.px
    ctx.fillText(n.text, n.x, n.y)
    ctx.restore()
    return
  }
  ctx.restore()
  const wat = waters(base)
  const glow = { pale: wat.shallow[2], shallows: wat.shallow[1], paper: base.paper, screen: '#8fb0ff' }[o.glowColour] ?? wat.shallow[2]
  const gap = (lines.at(-1) - lines[0]) / (lines.length - 1)
  const sw = Math.max(0.6, 0.8 * o.line)
  // Masks and bars at the output's own pixels.
  const pw = Math.ceil(W * k), ph = Math.ceil(H * k)
  const layer = (res, draw) => {
    const c = new OffscreenCanvas(Math.max(1, Math.ceil(W * res)), Math.max(1, Math.ceil(H * res))), cx = c.getContext('2d')
    cx.scale(res, res)
    draw(cx)
    return c
  }
  const bars = (cx, t, fill) => {
    cx.globalCompositeOperation = 'source-in'
    cx.fillStyle = fill
    // One path: under source-in, each separate fill would wipe the ones before it.
    cx.beginPath()
    for (const ly of lines) cx.rect(0, ly - t / 2, W, t)
    cx.fill()
    cx.globalCompositeOperation = 'source-over'
  }
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale / k, scale / k)
  if (o.halo > 0) {
    const q = k * 0.25
    const halo = layer(q, cx => {
      cx.filter = `blur(${0.1 * n.px * o.halo * k * 0.25}px)`
      setName(cx, n)
      cx.fillText(n.text, n.x, n.y)
      cx.lineWidth = 0.35 * n.px * o.halo
      cx.lineJoin = 'round'
      cx.strokeText(n.text, n.x, n.y)
      cx.filter = 'none'
      bars(cx, 1.8 * sw, glow)
    })
    ctx.globalCompositeOperation = made.light ? 'source-over' : 'lighter'
    ctx.globalAlpha = Math.min(1, (made.light ? 0.35 : 0.55) * Math.max(o.glowAmount, 0.4))
    ctx.imageSmoothingEnabled = true
    ctx.drawImage(halo, 0, 0, pw, ph)
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = 1
  }
  ;[[0, 0.3], [0.012, 0.5], [0.024, 0.72]].forEach(([e, share]) => {
    const t = Math.max(sw, gap * o.lineWeight * (0.5 + (share - 0.5) * o.thickening))
    const mask = layer(k, cx => {
      setName(cx, n)
      cx.fillText(n.text, n.x, n.y)
      if (e > 0) {
        cx.globalCompositeOperation = 'destination-out'
        cx.lineWidth = 2 * n.px * e
        cx.strokeText(n.text, n.x, n.y)
        cx.globalCompositeOperation = 'source-over'
      }
      bars(cx, t, colour)
    })
    if (!made.light && o.glowAmount > 0) { ctx.shadowColor = glow; ctx.shadowBlur = 0.18 * n.px * o.glowAmount * k }
    ctx.drawImage(mask, 0, 0)
    ctx.shadowBlur = 0
  })
  ctx.restore()
}

// 9: the picture as an icon of side px, on a square of the ground, no name.
export function icon(made, o, px) {
  const c = new OffscreenCanvas(px, px), cx = c.getContext('2d')
  cx.fillStyle = made.ground
  cx.fillRect(0, 0, px, px)
  const k = px / Math.max(made.W, made.H)
  paint(cx, made, o, { x: (px - made.W * k) / 2, y: (px - made.H * k) / 2, k, name: false })
  return c
}
