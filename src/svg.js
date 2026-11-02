// Write marks as SVG, shaped as the published pictures are: a ground, then
// a group at a quarter scale holding swell lines and ridges.
import { GRID } from './ridges.js'

export const GROUNDS = {
  dark: { ground: '#161614', swell: '#e7e4e04d' },
  paper: { ground: '#f6f5f2', swell: '#0b0a0a2e' },
}

export function svg({ marks, swell }, scheme = 'dark') {
  const g = GROUNDS[scheme]
  const w = GRID.width / 4, h = GRID.height / 4
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${g.ground}"/>`,
    '<g transform="scale(0.25)" stroke="#0b0a0a" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">']
  // Swell and ridges interleave by row, so each row's land covers the swell behind it.
  const rows = new Map()
  for (const s of swell) rows.set(s.y, [`<path d="M${s.x0} ${s.y}l${s.x1 - s.x0} 0" fill="none" stroke="${g.swell}"/>`])
  for (const m of marks) {
    const [x0] = m.top[0]
    let d = `M${x0} ${m.y}l`
    let [px, py] = [x0, m.y]
    const steps = []
    for (const [x, y] of m.top) { if (x !== px || y !== py) steps.push(`${x - px} ${y - py}`); [px, py] = [x, y] }
    steps.push(`0 ${m.y - py}`)
    d += steps.join(' ') + 'z'
    if (!rows.has(m.y)) rows.set(m.y, [])
    rows.get(m.y).push(`<path d="${d}" fill="${m.fill}"${m.water ? ' stroke-width="1.2"' : ''}/>`)
  }
  for (const y of [...rows.keys()].sort((a, b) => a - b)) out.push(...rows.get(y))
  out.push('</g></svg>')
  return out.join('')
}
