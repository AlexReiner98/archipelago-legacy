// Ridges, rebuilt: the picture at commit be1b8dc, as it drew before the rebuild had a
// drawing of its own. random, land and ridges are that commit's code; the painter is a wrap.
// --- random.js
// A seeded random source: the same seed gives the same land.
function random(seed) {
  let s = hash(String(seed)) >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hash(text) {
  let h = 2166136261
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return h
}

// --- land.js
// Land: a reaction-diffusion pattern (Gray-Scott) gathered into a few
// archipelagos, kept clear of the title and the frame's edges, then raised
// from the shore so it carries peaks.

const PATTERNS = { // feed, kill: from worms to coral
  worms: [0.046, 0.063],
  coral: [0.0545, 0.062],
}

function land(opts = {}) {
  const o = {
    seed: 1, cols: 240, rows: 126, steps: 3000, pattern: 'worms', scale: 1,
    archipelagos: 7, variety: 0.25, warp: 0.5, land: 0.3, edges: 0.35,
    clearing: { x: 0.5, y: 0.47, rx: 0.36, ry: 0.13 }, slope: 0.18, ...opts,
  }
  const rnd = random(o.seed)
  const { cols, rows } = o
  const n = cols * rows
  // The pattern is grown on a coarser grid, so its worms are broad as islands.
  const coarse = { ...o, cols: Math.round(cols / 2.5), rows: Math.round(rows / 2.5) }
  const grown = diffuse(coarse, rnd)
  const pattern = new Float32Array(n)
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    pattern[y * cols + x] = sample(grown, coarse.cols, coarse.rows, x / (cols - 1) * (coarse.cols - 1), y / (rows - 1) * (coarse.rows - 1))
  }
  // Where land may be: one soft blob per archipelago, warped by noise.
  const centres = []
  for (let k = 0; k < o.archipelagos; k++) {
    centres.push({ x: 0.08 + 0.84 * rnd(), y: 0.12 + 0.76 * rnd(), r: 0.17 * (1 + o.variety * (2 * rnd() - 1)) })
  }
  const warp = noise(rnd, 5)
  const reach = new Float32Array(n)
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const fx = x / (cols - 1), fy = y / (rows - 1)
    const wx = fx + 0.08 * o.warp * (warp(fx * 3, fy * 3) - 0.5)
    const wy = fy + 0.08 * o.warp * (warp(fx * 3 + 7, fy * 3 + 3) - 0.5)
    let m = 0
    for (const c of centres) {
      const dx = (wx - c.x) * 1.9, dy = wy - c.y
      m = Math.max(m, Math.exp(-(dx * dx + dy * dy) / (2 * c.r * c.r)))
    }
    const c = o.clearing
    const t = ((fx - c.x) / c.rx) ** 2 + ((fy - c.y) / c.ry) ** 2
    m *= smooth(0.7, 1.3, t)
    const edge = Math.min(fx, 1 - fx, fy * 1.9, (1 - fy) * 1.9)
    m *= smooth(0, 0.05 + 0.25 * o.edges, edge)
    reach[y * cols + x] = m
  }
  const wet = new Float32Array(n)
  for (let i = 0; i < n; i++) wet[i] = reach[i] * (0.5 + 0.5 * pattern[i])
  const shore = quantile(wet, 1 - o.land * 0.42)
  const isLand = new Uint8Array(n)
  for (let i = 0; i < n; i++) isLand[i] = wet[i] > shore ? 1 : 0
  const inland = distance(isLand, cols, rows, 1)
  const offshore = distance(isLand, cols, rows, 0)
  // Height: below 0 is water (its depth from the shore), above 0 land rising
  // inland, roughened by the pattern so ridges carry peaks.
  const h = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    h[i] = isLand[i]
      ? Math.min(1, inland[i] * o.slope) * (0.25 + 0.75 * pattern[i])
      : -Math.min(1, offshore[i] / 8)
  }
  return {
    cols, rows, h, reach,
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

// --- ridges.js
// Cut the land into stacked rows: each row a baseline, each level a ridge
// whose top follows the land, stepped across on the grid. Below the shore,
// shallows are low ridges in the water's colours.
const GRID = { width: 4800, height: 2520, step: 8, pitch: 64 / 3 }

function ridges(field, { shallows = 3, terraces = 9, lift = 110, reach = 0.2, palette }) {
  const { width, height, step, pitch } = GRID
  const cols = Math.floor(width / step)
  const marks = [], swell = [], levels = []
  for (let k = 0; k < shallows; k++) levels.push({ at: -1 + (k + 1) / (shallows + 1), water: true, k })
  for (let k = 0; k < terraces; k++) levels.push({ at: k / terraces, water: false, k })
  for (let y = pitch * 2; y < height - pitch; y += pitch) {
    const base = Math.round(y)
    const hs = [], sea = []
    for (let c = 0; c <= cols; c++) { hs.push(field.at(c / cols, y / height)); sea.push(field.sea(c / cols, y / height)) }
    const wet = runs(sea, reach)
    if (wet.length) swell.push({ y: base, x0: wet[0][0] * step, x1: wet.at(-1)[1] * step })
    for (const level of levels) {
      for (const [a, b] of runs(hs, level.at)) {
        if (b - a < 1) continue
        const top = []
        for (let c = a; c <= b; c++) {
          const rise = c === a || c === b ? 0 : level.water ? 3 + 2 * level.k : Math.max(4, hs[c] * lift)
          top.push([c * step, base - Math.round(rise)])
        }
        marks.push({ y: base, top, fill: colour(palette, level, a, b), water: level.water })
      }
    }
  }
  return { marks, swell }
}

function runs(hs, at) {
  const out = []
  let start = -1
  hs.forEach((h, i) => {
    if (h > at && start < 0) start = i
    if ((h <= at || i === hs.length - 1) && start >= 0) { out.push([start, h > at ? i : i - 1]); start = -1 }
  })
  return out
}

function colour(palette, level, a, b) {
  const list = level.water ? palette.water : palette.land
  const i = level.water ? level.k : level.k + ((a * 7 + b * 13) % 3) - 1
  return list[Math.max(0, Math.min(list.length - 1, i))]
}

// --- the commit's cli.js
const PALETTE = {
  water: ['#1172c0', '#5d99c7', '#9cc4df'],
  land: ['#3a5d01', '#89a629', '#d5cc48', '#942705', '#4a3d35', '#82766b', '#a89883', '#c1c6b8', '#e7e4e0'],
}

const NAME = null
const CLEAR = null
const GROUNDS = {"dark":{"ground":"#161614","swell":"#e7e4e04d"},"paper":{"ground":"#f6f5f2","swell":"#0b0a0a2e"}}

function make() {
  const box = NAME && { x0: NAME.box.x0 / 1200, x1: NAME.box.x1 / 1200, y0: NAME.box.y0 / 630, y1: NAME.box.y1 / 630, margin: CLEAR }
  const field = land(NAME ? { seed: 'hero', clearing: box } : { seed: 'hero' })
  return ridges(field, { palette: PALETTE })
}

// The marks as svg.js writes them: swell and ridges interleaved by row, then the name's scan lines.
function paint(ctx, drawn, scheme) {
  const g = GROUNDS[scheme]
  ctx.fillStyle = g.ground
  ctx.fillRect(0, 0, GRID.width / 4, GRID.height / 4)
  ctx.save()
  ctx.scale(0.25, 0.25)
  ctx.lineJoin = ctx.lineCap = 'round'
  const rows = new Map()
  for (const s of drawn.swell) rows.set(s.y, [{ swell: s }])
  for (const m of drawn.marks) {
    if (!rows.has(m.y)) rows.set(m.y, [])
    rows.get(m.y).push(m)
  }
  for (const y of [...rows.keys()].sort((a, b) => a - b)) {
    for (const m of rows.get(y)) {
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
      ctx.fill()
      ctx.strokeStyle = '#0b0a0a'
      ctx.lineWidth = m.water ? 1.2 : 2.4
      ctx.stroke()
    }
  }
  ctx.restore()
  if (NAME) {
    ctx.save()
    ctx.clip(new Path2D(NAME.d))
    ctx.strokeStyle = g.name
    ctx.lineWidth = 1.6
    ctx.beginPath()
    const pitch = GRID.pitch / 4
    for (let y = Math.floor(NAME.box.y0 / pitch) * pitch; y <= NAME.box.y1 + 1; y += pitch) {
      ctx.moveTo(NAME.box.x0 - 4, y)
      ctx.lineTo(NAME.box.x1 + 4, y)
    }
    ctx.stroke()
    ctx.restore()
  }
}

export default function draw({ canvas, theme, size, on }) {
  const ctx = canvas.getContext('2d')
  const drawn = make()
  const render = () => {
    const { width, height, dpr = 1 } = size
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    const scheme = theme?.dark === false ? 'paper' : 'dark'
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = GROUNDS[scheme].ground
    ctx.fillRect(0, 0, width, height)
    const scale = Math.min(width / 1200, height / 630) * 0.94
    ctx.translate((width - 1200 * scale) / 2, (height - 630 * scale) / 2)
    ctx.scale(scale, scale)
    paint(ctx, drawn, scheme)
  }
  render()
  on?.('resize', render)
}
