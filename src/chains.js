// Chains: each archipelago a gentle arc of islands, laid in the bands above and
// below the name. Hierarchy says how unequal the islands are (even, or a few
// large among many small); the islands are what the land is raised from in
// "Land from chains", and the arcs are what "Diffusion along chains" follows.
export function chains(rnd, { count = 7, hierarchy = 0, land = 0.3 } = {}) {
  const lines = [], isles = []
  for (let k = 0; k < count; k++) {
    // Alternate above and below the name, spread along the width.
    const above = k % 2 === 0
    const half = Math.ceil(count / 2), j = Math.floor(k / 2)
    const cx = 0.14 + 0.72 * ((j + 0.2 + 0.6 * rnd()) / half)
    const cy = above ? 0.18 + 0.12 * rnd() : 0.68 + 0.14 * rnd()
    const len = (0.5 + 0.5 * rnd()) * 0.7 / half, tilt = (rnd() - 0.5) * 1.2, bend = (rnd() - 0.5) * 0.12
    const at = t => {
      const s = t - 0.5
      return { x: cx + s * len * Math.cos(tilt), y: cy + s * len * Math.sin(tilt) * 0.5 + bend * (1 - 4 * s * s) }
    }
    const line = Array.from({ length: 17 }, (_, i) => at(i / 16))
    lines.push(line)
    const n = 2 + Math.floor(rnd() * 4)
    // Sizes by rank: even when hierarchy is 0, falling off steeply when it is 1.
    const ranks = Array.from({ length: n }, (_, i) => i).sort(() => rnd() - 0.5)
    for (let i = 0; i < n; i++) {
      const p = at((i + 0.3 + 0.4 * rnd()) / n)
      const r = Math.sqrt(land / 0.3) * 0.08 * (1 + 1.1 * hierarchy) * (ranks[i] + 1) ** (-1.6 * hierarchy) * (0.8 + 0.4 * rnd())
      isles.push({ x: p.x, y: p.y, r, k })
    }
  }
  return {
    lines, isles,
    // How far a point is from the nearest arc, and whose arc it is.
    near(fx, fy) {
      let best = Infinity, who = 0
      lines.forEach((line, k) => {
        for (let i = 1; i < line.length; i++) {
          const d = segment(fx, fy, line[i - 1], line[i])
          if (d < best) { best = d; who = k }
        }
      })
      return { d: best, k: who }
    },
    // The islands' field: above 0 inside one, 1 at its heart; and whose it is.
    raise(fx, fy) {
      let best = -Infinity, who = 0
      for (const s of isles) {
        const dx = (fx - s.x) * 1.9, dy = fy - s.y
        const v = 1 - Math.sqrt(dx * dx + dy * dy) / s.r
        if (v > best) { best = v; who = s.k }
      }
      return { v: best, k: who }
    },
  }
}

function segment(px, py, a, b) {
  const ax = a.x * 1.9, ay = a.y, bx = b.x * 1.9, by = b.y, x = px * 1.9
  const dx = bx - ax, dy = by - ay
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(x - ax - t * dx, py - ay - t * dy)
}
