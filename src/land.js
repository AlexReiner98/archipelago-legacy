// Land: a reaction-diffusion pattern (Gray-Scott) gathered into a few
// archipelagos, kept clear of the title and the frame's edges, then raised
// from the shore so it carries peaks.
import { random } from './random.js'

const PATTERNS = { // feed, kill: from worms to coral
  worms: [0.046, 0.063],
  coral: [0.0545, 0.062],
}

export function land(opts = {}) {
  const o = {
    seed: 1, cols: 240, rows: 126, steps: 3000, pattern: 'worms', scale: 1,
    archipelagos: 7, variety: 0.25, warp: 0.5, land: 0.3, edges: 0.35,
    clearing: null, slope: 0.18, grain: 2.1,
    ...Object.fromEntries(Object.entries(opts).filter(([, v]) => v !== undefined)),
  }
  const rnd = random(o.seed)
  const { cols, rows } = o
  const n = cols * rows
  // The pattern is grown on a coarser grid, so its worms are broad as islands.
  const coarse = { ...o, cols: Math.round(cols / o.grain), rows: Math.round(rows / o.grain) }
  const grown = diffuse(coarse, rnd)
  const pattern = new Float32Array(n)
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    pattern[y * cols + x] = sample(grown, coarse.cols, coarse.rows, x / (cols - 1) * (coarse.cols - 1), y / (rows - 1) * (coarse.rows - 1))
  }
  // Where land may be: one soft blob per archipelago, warped by noise.
  const centres = []
  for (let k = 0; k < o.archipelagos; k++) {
    // Archipelagos stand round the middle, as round a name.
    const a = 2 * Math.PI * (k + 0.6 * rnd()) / o.archipelagos
    centres.push({ x: 0.5 + 0.4 * Math.cos(a), y: 0.5 + 0.34 * Math.sin(a), r: 0.17 * (1 + o.variety * (2 * rnd() - 1)) })
  }
  const warp = noise(rnd, 5)
  const relief = noise(rnd, 23)
  const reach = new Float32Array(n)
  const place = new Uint8Array(n)
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const fx = x / (cols - 1), fy = y / (rows - 1)
    const wx = fx + 0.08 * o.warp * (warp(fx * 3, fy * 3) - 0.5)
    const wy = fy + 0.08 * o.warp * (warp(fx * 3 + 7, fy * 3 + 3) - 0.5)
    // Land may be anywhere in the sea patch; the archipelagos only say whose
    // colours a stretch of it takes (the nearest place, after the warp).
    let near = Infinity
    centres.forEach((c, k) => {
      const dx = (wx - c.x) * 1.9, dy = wy - c.y, dd = dx * dx + dy * dy
      if (dd < near) { near = dd; place[y * cols + x] = k }
    })
    let m = 1
    // The clearing: a rounded box round the name, its margin the Clearing dial.
    const c = o.clearing
    if (c) {
      const rx = (c.x1 - c.x0) / 2 + c.margin * 2.5, ry = (c.y1 - c.y0) / 2 + c.margin * 0.7
      const t = (Math.abs(fx - (c.x0 + c.x1) / 2) / rx) ** 4 + (Math.abs(fy - (c.y0 + c.y1) / 2) / ry) ** 4
      m *= smooth(0.6, 1.4, t)
    }
    const edge = Math.min(fx, 1 - fx, (fy - 0.1) * 1.9, (0.92 - fy) * 1.9)
    m *= smooth(0, 0.05 + 0.25 * o.edges, edge)
    reach[y * cols + x] = m
  }
  const wet = new Float32Array(n)
  for (let i = 0; i < n; i++) wet[i] = reach[i] * (0.5 + 0.5 * pattern[i])
  const shore = quantile(wet, 1 - o.land * 0.8)
  const isLand = new Uint8Array(n)
  for (let i = 0; i < n; i++) isLand[i] = wet[i] > shore ? 1 : 0
  const inland = distance(isLand, cols, rows, 1)
  const offshore = distance(isLand, cols, rows, 0)
  // Height: below 0 is water (its depth from the shore), above 0 land rising
  // inland, roughened by the pattern so ridges carry peaks.
  const h = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    // Ridged noise: peaks along creases, so each row's skyline has its own summits.
    const fx = (i % cols) / (cols - 1), fy = Math.floor(i / cols) / (rows - 1)
    const crest = 1 - Math.abs(2 * relief(fx * 23 * 1.9, fy * 23) - 1)
    h[i] = isLand[i]
      ? Math.min(1, inland[i] * o.slope) * (0.15 + 0.85 * pattern[i] ** 1.5) * (0.35 + 0.65 * crest ** 2)
      : -Math.min(1, offshore[i] / 5)
  }
  return {
    cols, rows, h, reach, places: centres.length,
    place: (fx, fy) => place[Math.round(fy * (rows - 1)) * cols + Math.round(fx * (cols - 1))],
    at: (fx, fy) => sample(h, cols, rows, fx * (cols - 1), fy * (rows - 1)),
    sea: (fx, fy) => sample(reach, cols, rows, fx * (cols - 1), fy * (rows - 1)),
  }
}

function diffuse(o, rnd) {
  const { cols, rows } = o
  const [feed, kill] = PATTERNS[o.pattern] || PATTERNS.worms
  const n = cols * rows
  let u = new Float32Array(n).fill(1), v = new Float32Array(n)
  // Seeds are small patches: a single cell of V dies away.
  for (let k = 0; k < Math.max(8, Math.round(n / 120)); k++) {
    const cx = Math.floor(rnd() * cols), cy = Math.floor(rnd() * rows)
    for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) {
      const i = ((cy + y + rows) % rows) * cols + ((cx + x + cols) % cols)
      u[i] = 0.5; v[i] = 0.25 + 0.05 * rnd()
    }
  }
  let u2 = new Float32Array(n), v2 = new Float32Array(n)
  const du = 0.2097 / o.scale, dv = 0.105 / o.scale
  for (let s = 0; s < o.steps; s++) {
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = y * cols + x
      const uvv = u[i] * v[i] * v[i]
      u2[i] = u[i] + du * lap(u, x, y, cols, rows) - uvv + feed * (1 - u[i])
      v2[i] = v[i] + dv * lap(v, x, y, cols, rows) + uvv - (feed + kill) * v[i]
    }
    ;[u, u2] = [u2, u]
    ;[v, v2] = [v2, v]
  }
  let max = 0
  for (const a of v) max = Math.max(max, a)
  return v.map(a => a / (max || 1))
}

// Value noise on a lattice of the given size, smoothly interpolated.
function noise(rnd, size) {
  const g = Array.from({ length: (size + 2) ** 2 }, rnd)
  return (x, y) => {
    x = ((x % size) + size) % size; y = ((y % size) + size) % size
    const x0 = Math.floor(x), y0 = Math.floor(y), fx = fade(x - x0), fy = fade(y - y0)
    const at = (i, j) => g[j * (size + 2) + i]
    const a = at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx
    const b = at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx
    return a * (1 - fy) + b * fy
  }
}

// Steps from each cell to the nearest cell not of the given kind (two passes, chamfer).
function distance(mask, cols, rows, kind) {
  const d = new Float32Array(cols * rows)
  for (let i = 0; i < d.length; i++) d[i] = mask[i] === kind ? 1e9 : 0
  const pass = (x, y, dx, dy, w) => {
    const xx = x + dx, yy = y + dy
    if (xx < 0 || yy < 0 || xx >= cols || yy >= rows) return
    const i = y * cols + x, j = yy * cols + xx
    if (d[j] + w < d[i]) d[i] = d[j] + w
  }
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    pass(x, y, -1, 0, 1); pass(x, y, 0, -1, 1); pass(x, y, -1, -1, 1.4); pass(x, y, 1, -1, 1.4)
  }
  for (let y = rows - 1; y >= 0; y--) for (let x = cols - 1; x >= 0; x--) {
    pass(x, y, 1, 0, 1); pass(x, y, 0, 1, 1); pass(x, y, 1, 1, 1.4); pass(x, y, -1, 1, 1.4)
  }
  return d
}

function quantile(a, q) {
  const s = Float32Array.from(a).sort()
  return s[Math.min(s.length - 1, Math.floor(q * s.length))]
}

const fade = t => t * t * (3 - 2 * t)
const smooth = (a, b, t) => fade(Math.max(0, Math.min(1, (t - a) / (b - a))))

function lap(a, x, y, cols, rows) {
  const c = a[y * cols + x]
  const l = x > 0 ? a[y * cols + x - 1] : c, r = x < cols - 1 ? a[y * cols + x + 1] : c
  const t = y > 0 ? a[(y - 1) * cols + x] : c, b = y < rows - 1 ? a[(y + 1) * cols + x] : c
  return l + r + t + b - 4 * c
}

function sample(h, cols, rows, x, y) {
  const x0 = Math.max(0, Math.min(cols - 1, Math.floor(x))), y0 = Math.max(0, Math.min(rows - 1, Math.floor(y)))
  const x1 = Math.min(x0 + 1, cols - 1), y1 = Math.min(y0 + 1, rows - 1)
  const fx = x - x0, fy = y - y0
  const a = h[y0 * cols + x0] * (1 - fx) + h[y0 * cols + x1] * fx
  const b = h[y1 * cols + x0] * (1 - fx) + h[y1 * cols + x1] * fx
  return a * (1 - fy) + b * fy
}
