// Clouds over the peaks: white caps at one height above each row, cut in
// slices on the rows as the land is. A slice is drawn just after the row it
// floats over, so the land in front of that row covers it and the land behind
// does not: the cloud wraps the peak it sits on. Where clouds gather is a
// noise, weighed by how near the land below comes to the cloud's height
// (From peaks) and by how far they may leave the land (Spread).
import { GRID } from './ridges.js'
import { random } from './random.js'

// As the oracle hero draws them: a lip of 3, a rim of about 17 reached over
// two columns, the heart rising up to 55 on the biggest; the cloud's height
// above its row is 186 at a Height of 260.
export const CLOUD = { fill: '#e7e4e0', stroke: 1.44, lip: 3, rim: 17, tip: 16, height: 186 / 260 }

export function clouds(drawn, o = {}) {
  const {
    clouds = 0.35, cloudSize = 0.3, heart = 0.42, tips = 0, peaks = 0.95, spread = 0,
    wind = 1, opacity = 1, shadow = 0, seed = 'hero', lift = 260,
  } = o
  // Below about a third, no cloud forms at all (as the real view, at its preset).
  const cover = Math.max(0, (clouds - 0.35) / 0.65)
  if (!cover) return []
  const { step } = GRID
  const width = (drawn.frame?.w ?? 1200) * 4, height = (drawn.frame?.h ?? 630) * 4
  const cols = Math.floor(width / step)
  const pitch = drawn.pitch ?? GRID.pitch
  const alt = Math.round(lift * CLOUD.height)
  const below = skylines(drawn.marks, cols, step)
  const field = cloudNoise(`${seed}/sky`)
  // A puff's size; a gale draws it out along the rows into a streak.
  const fy = 90 + 520 * cloudSize, fx = fy * (1 + 2.5 * wind)
  const bar = 0.12 + 0.75 * (1 - cover)
  const fill = 0.12 + 0.88 * opacity
  const out = []
  for (let y = pitch * 2.5; y < height - pitch + alt; y += pitch) {
    const base = Math.round(y), at = base - alt
    if (at < pitch) continue
    const sky = below.get(base)
    const d = new Float32Array(cols + 1)
    for (let c = 0; c <= cols; c++) {
      const s = sky ? sky[c] : 0
      const land = Math.min(1, s / 30)
      const near = Math.min(1, s / (alt * 0.7))
      const n = field(c * step / fx, at / fy)
      // Off the land, only the thick of the noise makes a puff.
      d[c] = Math.max(land * (1 - peaks + peaks * near) * (0.4 + 0.6 * n), spread * n ** 6)
    }
    for (const [a, b] of cloudRuns(d, bar)) {
      if (b - a < 2) continue
      const top = []
      for (let c = a; c <= b; c++) {
        const e = Math.min(c - a, b - c) * step
        const ramp = Math.sin(Math.min(1, e / (CLOUD.tip * (1 - tips) + 1e-6)) * Math.PI / 2)
        const swell = heart * 85 * Math.min(1, (d[c] - bar) / (1 - bar)) ** 2
        const h = c === a || c === b ? CLOUD.lip + tips * (CLOUD.rim + swell) : CLOUD.lip + (CLOUD.rim + swell) * ramp
        top.push([c * step, at - Math.round(Math.max(CLOUD.lip, h))])
      }
      if (shadow > 0) {
        const drop = Math.round(pitch / 2)
        out.push({ y: at + drop, depth: base, top: top.map(([x, py]) => [x, py + drop]), fill: '#0b0a0a', opacity: 0.3 * shadow, shade: true })
      }
      out.push({ y: at, depth: base, top, fill: CLOUD.fill, opacity: fill, cloud: true })
    }
  }
  return out
}

// Each row's skyline from its land marks: how high land stands over each column.
function skylines(marks, cols, step) {
  const rows = new Map()
  for (const m of marks) {
    if (m.water) continue
    let s = rows.get(m.y)
    if (!s) rows.set(m.y, s = new Float32Array(cols + 1))
    for (const [x, y] of m.top) {
      const c = Math.round(x / step)
      if (m.y - y > s[c]) s[c] = m.y - y
    }
  }
  return rows
}

function cloudRuns(d, at) {
  const out = []
  let start = -1
  for (let i = 0; i < d.length; i++) {
    if (d[i] > at && start < 0) start = i
    if ((d[i] <= at || i === d.length - 1) && start >= 0) { out.push([start, d[i] > at ? i : i - 1]); start = -1 }
  }
  return out
}

// Two octaves of value noise on a seeded lattice, stretched to fill 0..1.
function cloudNoise(seed) {
  const rand = random(seed)
  const N = 256, cells = Float32Array.from({ length: N * N }, rand)
  const at = (i, j) => cells[(((j % N) + N) % N) * N + (((i % N) + N) % N)]
  const ease = t => t * t * (3 - 2 * t)
  const one = (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), u = ease(x - i), v = ease(y - j)
    const top = at(i, j) * (1 - u) + at(i + 1, j) * u
    const bot = at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u
    return top * (1 - v) + bot * v
  }
  return (x, y) => {
    const n = (one(x, y) * 3 + one(x * 2.3 + 17, y * 2.3 + 5)) / 4
    const t = Math.max(0, Math.min(1, (n - 0.2) / 0.6))
    return t * t * (3 - 2 * t)
  }
}
