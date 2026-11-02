// Text set by a canvas (spec 3.8, 5.5 and 7.1): the letter grid, the name's
// clearing grid, and Flow, which parts the swell lines round the letters. Each
// needs a canvas's type engine; made only where OffscreenCanvas exists.
import { S, clamp } from './random.js'

const canvas = (w, h) => new OffscreenCanvas(Math.max(1, w), Math.max(1, h))
const alpha = (ctx, w, h) => { const d = ctx.getImageData(0, 0, w, h).data, out = new Float64Array(w * h); for (let i = 0; i < w * h; i++) out[i] = d[4 * i + 3] / 255; return out }

// 7.1: the name as set: its text, font, size, spacing and anchor, in page units.
export function nameLayout(o, W, H) {
  const words = (o.nameText ?? '').trim()
  if (!o.name || !words) return null
  const px = Math.round(o.nameSize * H)
  const sp = Math.round(o.spacing * px * 10) / 10
  const text = o.capitals ? words.toUpperCase() : words
  const font = `${o.italic ? 'italic ' : ''}${o.weight} ${px}px ${o.face}`
  const at = o.position === 'centre' ? { x: W / 2 + sp / 2, y: H / 2 + 0.35 * px, align: 'center' }
    : o.position === 'low-centre' ? { x: W / 2 + sp / 2, y: H - 60, align: 'center' }
    : { x: 60, y: H - 60, align: 'left' }
  return { text, px, sp, font, ...at }
}

// Set the name on a context already scaled to page units.
export function setName(ctx, n) {
  ctx.font = n.font
  ctx.letterSpacing = `${n.sp}px`
  ctx.textAlign = n.align
  ctx.textBaseline = 'alphabetic'
}

export const text = typeof OffscreenCanvas === 'undefined' ? null : {
  grids(o, { W, H }) {
    const out = {}
    const letter = (o.letter ?? '').trim()
    if (o.letterOn && letter) {
      const nx = 200, ny = Math.round(200 * H / W)
      const c = canvas(nx, ny), ctx = c.getContext('2d')
      let p = 0.8 * ny * o.letterSize
      const measure = () => { ctx.font = `900 ${p}px ${o.face}`; return ctx.measureText(letter) }
      let m = measure()
      p *= 0.78 * ny * o.letterSize / Math.max(1, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent)
      m = measure()
      const limit = 0.86 * 200 * o.letterSize
      if (m.width > limit) { p *= limit / m.width; m = measure() }
      ctx.textAlign = 'center'
      ctx.textBaseline = 'alphabetic'
      ctx.filter = 'blur(3px)'
      ctx.fillText(letter, 100, ny / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2)
      out.letter = { nx, ny, data: alpha(ctx, nx, ny) }
    }
    const n = nameLayout(o, W, H)
    if (n && o.clearing > 0) {
      const nx = 240, ny = Math.round(240 * H / W), k = 240 / W
      const c = canvas(nx, ny), ctx = c.getContext('2d')
      ctx.scale(k, k)
      setName(ctx, n)
      ctx.filter = `blur(${0.35 * n.px * o.clearing * k}px)`
      ctx.fillText(n.text, n.x, n.y)
      ctx.lineWidth = 0.9 * n.px * o.clearing
      ctx.lineJoin = 'round'
      ctx.strokeText(n.text, n.x, n.y)
      out.clearing = { nx, ny, data: alpha(ctx, nx, ny) }
    }
    out.name = n
    return out
  },
  // 5.5: Flow moves the swell lines inside the clearing, round the letters.
  after(made, o, grids) {
    const n = grids.name, cl = grids.clearing
    if (!(o.swell && n && cl && o.flow > 0)) return
    const { W, H } = made
    const nx = 600, ny = Math.round(600 * H / W), k = 600 / W, hc = H / ny
    const c = canvas(nx, ny), ctx = c.getContext('2d')
    ctx.scale(k, k)
    setName(ctx, n)
    ctx.fillText(n.text, n.x, n.y)
    const ink = ctx.getImageData(0, 0, nx, ny).data
    const top = new Int32Array(nx).fill(-1), bot = new Int32Array(nx).fill(-1)
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if (ink[4 * (j * nx + i) + 3] > 60) { if (top[i] < 0) top[i] = j; bot[i] = j }
    if (o.wholeName) {
      const inked = [...top.keys()].filter(i => top[i] >= 0)
      if (inked.length) {
        const t = Math.min(...inked.map(i => top[i])), b = Math.max(...inked.map(i => bot[i]))
        for (let i = inked[0]; i <= inked.at(-1); i++) { top[i] = t; bot[i] = b }
      }
    }
    const padX = Math.ceil(0.05 * n.px * k), padY = Math.ceil(n.px * (0.05 + 0.6 * o.flowRoom) * k)
    const shut = new ImageData(nx, ny)
    for (let i = 0; i < nx; i++) if (top[i] >= 0) {
      for (let a = Math.max(0, i - padX); a <= Math.min(nx - 1, i + padX); a++)
        for (let j = Math.max(0, top[i] - padY); j <= Math.min(ny - 1, bot[i] + padY); j++) shut.data[4 * (j * nx + a) + 3] = 255
    }
    const s = canvas(nx, ny), sc = s.getContext('2d')
    sc.putImageData(shut, 0, 0)
    const b = canvas(nx, ny), bc = b.getContext('2d')
    bc.filter = `blur(${0.2 * n.px * o.flowReach * k}px)`
    bc.drawImage(s, 0, 0)
    const letters = bc.getImageData(0, 0, nx, ny).data
    const mid = clamp(Math.round((n.y - 0.35 * n.px) / H * ny), 1, ny - 1)
    const cols = []
    for (let i = 0; i < nx; i++) {
      const L = new Float64Array(ny), cw = new Float64Array(ny), lost = [0, 0], region = [0, 0]
      for (let j = 0; j < ny; j++) {
        const gi = Math.floor((i + 0.5) / nx * cl.nx), gj = Math.floor((j + 0.5) / ny * cl.ny)
        cw[j] = S(0, 1, (cl.data[gj * cl.nx + gi] - 0.1) / 0.45)
        const a = letters[4 * (j * nx + i) + 3]
        L[j] = o.flow * Math.min(1, (2 * a / 255) ** 2) * 0.998 * cw[j]
        const h = j >= mid ? 1 : 0
        lost[h] += L[j]; region[h] += cw[j] * (1 - L[j])
      }
      if (lost[0] + lost[1] < 1e-3) { cols.push(null); continue }
      const give = [0, 1].map(h => (region[h] > 1e-3 ? lost[h] / region[h] : 0))
      const d = new Float64Array(ny), sum = new Float64Array(ny + 1)
      for (let j = 0; j < ny; j++) { d[j] = 1 - L[j] + give[j >= mid ? 1 : 0] * cw[j] * (1 - L[j]); sum[j + 1] = sum[j] + d[j] }
      cols.push({ d, sum })
    }
    const move = (col, y) => {
      const t = y / hc
      let lo = 0, hi = ny
      while (lo < hi) { const m = (lo + hi + 1) >> 1; if (col.sum[m] <= t) lo = m; else hi = m - 1 }
      lo = Math.min(lo, ny - 1)
      return Math.min(H, (lo + (t - col.sum[lo]) / col.d[lo]) * hc)
    }
    for (const s of made.list) if (s.kind === 'line') {
      const [[xa, y], [xb]] = [s.pts[0], s.pts.at(-1)]
      const pts = [[xa, y]]
      let moved = false
      cols.forEach((col, i) => {
        const x = (i + 0.5) / k
        if (!col || x <= xa || x >= xb) return
        const ny2 = move(col, y)
        if (Math.abs(ny2 - y) > 0.05) moved = true
        pts.push([x, ny2])
      })
      pts.push([xb, y])
      if (moved) s.pts = pts
    }
  },
}
