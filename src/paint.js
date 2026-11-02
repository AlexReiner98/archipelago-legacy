// Paint a picture on a 2D canvas, as svg.js writes it: the ground, then rows
// of swell and ridges at a quarter scale, then the name's scan lines.
import { GRID } from './ridges.js'

export const SCHEMES = {
  dark: { ground: '#161614', swell: 'rgba(231,228,224,0.30)', name: '#e7e4e0' },
  paper: { ground: '#f6f5f2', swell: 'rgba(11,10,10,0.18)', name: '#0b0a0a' },
}

export function paint(ctx, { drawn, name, weight = 1.6, ground }, scheme, { x = 0, y = 0, scale = 1 } = {}) {
  const g = ground ?? SCHEMES[scheme]
  const w = drawn.frame?.w ?? GRID.width / 4, h = drawn.frame?.h ?? GRID.height / 4
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  ctx.fillStyle = g.ground
  ctx.fillRect(0, 0, w, h)
  ctx.save()
  ctx.scale(0.25, 0.25)
  ctx.lineJoin = ctx.lineCap = 'round'
  const rows = new Map()
  for (const s of drawn.swell) rows.set(s.y + 0.5, [{ swell: s }])
  for (const m of drawn.marks) {
    if (!rows.has(m.y)) rows.set(m.y, [])
    rows.get(m.y).push(m)
  }
  for (const m of drawn.clouds ?? []) {
    const key = m.depth + 0.75
    if (!rows.has(key)) rows.set(key, [])
    rows.get(key).push(m)
  }
  for (const key of [...rows.keys()].sort((a, b) => a - b)) {
    for (const m of rows.get(key)) {
      ctx.beginPath()
      if (m.swell) {
        ctx.moveTo(m.swell.x0, m.swell.y)
        ctx.lineTo(m.swell.x1, m.swell.y)
        ctx.strokeStyle = g.swell
        ctx.lineWidth = 2.4
        ctx.stroke()
        continue
      }
      ctx.moveTo(m.top[0][0], m.y)
      for (const [px, py] of m.top) ctx.lineTo(px, py)
      ctx.lineTo(m.top.at(-1)[0], m.y)
      ctx.closePath()
      ctx.fillStyle = m.fill
      ctx.globalAlpha = m.opacity ?? 1
      ctx.fill()
      if (m.shade) { ctx.globalAlpha = 1; continue }
      ctx.strokeStyle = '#0b0a0a'
      ctx.lineWidth = m.cloud ? 1.44 : m.water ? 1.2 : 2.4
      ctx.stroke()
      ctx.globalAlpha = 1
    }
  }
  ctx.restore()
  if (name) {
    ctx.save()
    ctx.clip(new Path2D(name.d))
    ctx.strokeStyle = g.name
    ctx.lineWidth = weight
    ctx.beginPath()
    const pitch = (drawn.pitch ?? GRID.pitch) / 4
    for (let ly = Math.floor(name.box.y0 / pitch) * pitch; ly <= name.box.y1 + 1; ly += pitch) {
      ctx.moveTo(name.box.x0 - 4, ly)
      ctx.lineTo(name.box.x1 + 4, ly)
    }
    ctx.stroke()
    ctx.restore()
  }
  ctx.restore()
}
