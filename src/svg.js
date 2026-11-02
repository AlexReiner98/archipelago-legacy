// The SVG bake (spec 1.5): the picture at 1:1, never the name; each path
// simplified by Douglas–Peucker at 0.05 and written in relative steps of 0.1.
function simplify(pts, tol = 0.05) {
  if (pts.length < 3) return pts
  const keep = new Uint8Array(pts.length)
  keep[0] = keep[pts.length - 1] = 1
  const stack = [[0, pts.length - 1]]
  while (stack.length) {
    const [a, b] = stack.pop()
    const [ax, ay] = pts[a], [bx, by] = pts[b]
    const len = Math.hypot(bx - ax, by - ay)
    let far = 0, at = -1
    for (let i = a + 1; i < b; i++) {
      const [px, py] = pts[i]
      const d = len ? Math.abs((bx - ax) * (ay - py) - (ax - px) * (by - ay)) / len : Math.hypot(px - ax, py - ay)
      if (d > far) { far = d; at = i }
    }
    if (far > tol) { keep[at] = 1; stack.push([a, at], [at, b]) }
  }
  return pts.filter((_, i) => keep[i])
}

const r = v => +v.toFixed(1)
function d(pts, close) {
  const p = simplify(pts)
  let x = r(p[0][0]), y = r(p[0][1]), out = `M${x} ${y}`
  for (let i = 1; i < p.length; i++) {
    const nx = r(p[i][0]), ny = r(p[i][1])
    out += `l${r(nx - x)} ${r(ny - y)}`
    x = nx; y = ny
  }
  return out + (close ? 'z' : '')
}

export function svg(made, o) {
  const { W, H, base } = made
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`,
    `<rect width="${W}" height="${H}" fill="${made.ground}"/>`,
    `<g stroke-linejoin="round" stroke-linecap="round">`]
  const line = o.line
  const ink = line > 0 ? ` stroke="${base.ink}"` : ' stroke="none"'
  for (const s of made.list) {
    if (s.kind === 'line') {
      if (o.swell) out.push(`<path d="${d(s.pts)}" fill="none" stroke="${made.light ? base.ink + '2e' : base.paper + '4d'}" stroke-width="${Math.max(0.6, 0.8 * line)}"/>`)
    } else if (s.kind === 'shadow') out.push(`<path d="${d(s.pts, true)}" fill="#000" fill-opacity="${Math.round(0.35 * s.shadow * 1000) / 1000}"/>`)
    else if (s.kind === 'cloud') out.push(`<path d="${d(s.pts, true)}" fill="${base.paper}" fill-opacity="${o.opacity}"${ink} stroke-width="${0.6 * line}"/>`)
    else out.push(`<path d="${d(s.pts, true)}" fill="${s.fill}"${ink} stroke-width="${s.kind === 'shallow' ? 0.5 * line : line}"/>`)
  }
  out.push('</g></svg>')
  return out.join('\n')
}
