// Write marks as SVG, shaped as the published pictures are: a ground, then
// a group at a quarter scale holding swell lines and ridges.
import { GRID } from './ridges.js'

export const GROUNDS = {
  dark: { ground: '#161614', swell: '#e7e4e04d', name: '#e7e4e0' },
  paper: { ground: '#f6f5f2', swell: '#0b0a0a2e', name: '#0b0a0a' },
}

export function svg(drawn, scheme = 'dark', name = null, weight = 1.6) {
  const { marks, swell, clouds = [] } = drawn
  const g = GROUNDS[scheme]
  const w = drawn.frame?.w ?? GRID.width / 4, h = drawn.frame?.h ?? GRID.height / 4
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${g.ground}"/>`,
    '<g transform="scale(0.25)" stroke="#0b0a0a" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">']
  // Swell and ridges interleave by row, so each row's land covers the swell behind it.
  const rows = new Map()
  for (const s of swell) rows.set(s.y + 0.5, [`<path d="M${s.x0} ${s.y}l${s.x1 - s.x0} 0" fill="none" stroke="${g.swell}"/>`])
  for (const m of [...marks, ...clouds]) {
    const [x0] = m.top[0]
    let d = `M${x0} ${m.y}l`
    let [px, py] = [x0, m.y]
    const steps = []
    for (const [x, y] of m.top) { if (x !== px || y !== py) steps.push(`${x - px} ${y - py}`); [px, py] = [x, y] }
    steps.push(`0 ${m.y - py}`)
    d += steps.join(' ') + 'z'
    // A cloud is drawn just after the row it floats over.
    const key = m.depth != null ? m.depth + 0.75 : m.y
    const look = m.shade ? ` fill-opacity="${+m.opacity.toFixed(2)}" stroke="none"`
      : m.cloud ? ` fill-opacity="${+m.opacity.toFixed(2)}"${m.opacity < 1 ? ` stroke-opacity="${+m.opacity.toFixed(2)}"` : ''} stroke-width="1.44"`
      : m.water ? ' stroke-width="1.2"' : ''
    if (!rows.has(key)) rows.set(key, [])
    rows.get(key).push(`<path d="${d}" fill="${m.fill}"${look}/>`)
  }
  for (const y of [...rows.keys()].sort((a, b) => a - b)) out.push(...rows.get(y))
  out.push('</g>')
  // The name: its letters filled with scan lines on the rows' pitch.
  if (name) {
    const lines = []
    for (let y = Math.floor(name.box.y0 / (GRID.pitch / 4)) * GRID.pitch / 4; y <= name.box.y1 + 1; y += GRID.pitch / 4) {
      lines.push(`M${(name.box.x0 - 4).toFixed(1)} ${y.toFixed(2)}H${(name.box.x1 + 4).toFixed(1)}`)
    }
    out.push(`<clipPath id="name"><path d="${name.d}"/></clipPath>`,
      `<path d="${lines.join('')}" stroke="${g.name}" stroke-width="${weight}" clip-path="url(#name)"/>`)
  }
  out.push('</svg>')
  return out.join('')
}
