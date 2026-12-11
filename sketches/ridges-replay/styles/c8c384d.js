// Ridges, rebuilt: the picture at commit c8c384d, as it drew before the rebuild had a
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
// Land from a reaction-diffusion field: Gray-Scott, seeded with spots of V,
// run on a coarse grid, then read as height.

function land({ seed = 1, cols = 150, rows = 80, steps = 2400, feed = 0.037, kill = 0.06, spots = 14, du = 1, dv = 0.5 } = {}) {
  const rnd = random(seed)
  const n = cols * rows
  let u = new Float32Array(n).fill(1)
  let v = new Float32Array(n)
  for (let k = 0; k < spots; k++) {
    const cx = Math.floor(rnd() * cols), cy = Math.floor(rows * (0.15 + 0.7 * rnd()))
    const r = 2 + Math.floor(rnd() * 3)
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      const i = idx(cx + x, cy + y, cols, rows)
      if (i >= 0 && x * x + y * y <= r * r) { u[i] = 0.5; v[i] = 0.25 + 0.1 * rnd() }
    }
  }
  let u2 = new Float32Array(n), v2 = new Float32Array(n)
  for (let s = 0; s < steps; s++) {
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = y * cols + x
      const lu = lap(u, x, y, cols, rows), lv = lap(v, x, y, cols, rows)
      const uvv = u[i] * v[i] * v[i]
      u2[i] = u[i] + du * lu - uvv + feed * (1 - u[i])
      v2[i] = v[i] + dv * lv + uvv - (feed + kill) * v[i]
    }
    ;[u, u2] = [u2, u]
    ;[v, v2] = [v2, v]
  }
  // Height: V, smoothed once so the land rises from the shore.
  const h = new Float32Array(n)
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    let sum = 0, w = 0
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const i = idx(x + dx, y + dy, cols, rows)
      if (i >= 0) { sum += v[i]; w++ }
    }
    h[y * cols + x] = sum / w
  }
  let max = 0
  for (const a of h) max = Math.max(max, a)
  for (let i = 0; i < n; i++) h[i] /= max || 1
  return { cols, rows, h, at: (fx, fy) => sample(h, cols, rows, fx * (cols - 1), fy * (rows - 1)) }
}

function idx(x, y, cols, rows) {
  return x < 0 || y < 0 || x >= cols || y >= rows ? -1 : y * cols + x
}

function lap(a, x, y, cols, rows) {
  const c = a[y * cols + x]
  const l = x > 0 ? a[y * cols + x - 1] : c, r = x < cols - 1 ? a[y * cols + x + 1] : c
  const t = y > 0 ? a[(y - 1) * cols + x] : c, b = y < rows - 1 ? a[(y + 1) * cols + x] : c
  return 0.2 * (l + r + t + b) - 0.8 * c
}

function sample(h, cols, rows, x, y) {
  const x0 = Math.floor(x), y0 = Math.floor(y)
  const x1 = Math.min(x0 + 1, cols - 1), y1 = Math.min(y0 + 1, rows - 1)
  const fx = x - x0, fy = y - y0
  const a = h[y0 * cols + x0] * (1 - fx) + h[y0 * cols + x1] * fx
  const b = h[y1 * cols + x0] * (1 - fx) + h[y1 * cols + x1] * fx
  return a * (1 - fy) + b * fy
}

// --- ridges.js
// Cut the land into stacked rows: each row a baseline, each terrace a ridge
// whose top follows the land, stepped across on the grid.
const GRID = { width: 4800, height: 2520, step: 8, pitch: 64 / 3 }

function ridges(field, { sea = 0.32, shallows = 3, terraces = 9, lift = 70, palette }) {
  const { width, height, step, pitch } = GRID
  const cols = Math.floor(width / step)
  const marks = []
  const swell = []
  const levels = []
  for (let k = 0; k < shallows; k++) levels.push({ at: sea * (0.55 + 0.45 * k / shallows), water: true, k })
  for (let k = 0; k < terraces; k++) levels.push({ at: sea + (1 - sea) * k / terraces, water: false, k })
  for (let y = pitch * 2; y < height - pitch; y += pitch) {
    const base = Math.round(y)
    const hs = []
    for (let c = 0; c <= cols; c++) hs.push(field.at(c / cols, y / height))
    const reach = runs(hs, sea * 0.45)
    if (reach.length) swell.push({ y: base, x0: reach[0][0] * step, x1: reach.at(-1)[1] * step })
    for (const level of levels) {
      for (const [a, b] of runs(hs, level.at)) {
        if (b - a < 1) continue
        const top = []
        for (let c = a; c <= b; c++) {
          const rise = level.water ? 3 + 2 * level.k : Math.max(0, hs[c] - sea) * lift
          top.push([c * step, base - Math.round(c === a || c === b ? 0 : rise)])
        }
        marks.push({ y: base, top, fill: colour(palette, level, hs, a, b), water: level.water })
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

function colour(palette, level, hs, a, b) {
  const list = level.water ? palette.water : palette.land
  const i = level.water ? level.k : Math.min(list.length - 1, level.k + ((a * 7 + b * 13) % 2))
  return list[i % list.length]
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
