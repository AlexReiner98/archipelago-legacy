// Land: where it may be and how high it stands, in one of four modes. The
// default grows a reaction-diffusion pattern (Gray-Scott) over the whole sea
// patch; the others take a field of noise, chains of islands, or the pattern
// kept along the chains. The land is kept clear of the name and the frame's
// edges, may be seeded with a letter, and is raised from the shore to peaks.
import { random } from './random.js'
import { chains } from './chains.js'
import { letterMask } from './letter.js'

// Feed and kill along the Pattern dial: spots at 0, worms at 0.7, coral at 1.
const PATTERNS = [[0, 0.0367, 0.0649], [0.7, 0.046, 0.063], [1, 0.0545, 0.062]]
const ONE_FIELD = 6 // the place whose colours "one field" takes: the grey blues

export function land(opts = {}) {
  const o = {
    seed: 1, cols: 240, rows: 126, steps: 3000, mode: 'diffusion', pattern: 0.7, scale: 1,
    archipelagos: 7, variety: 0.25, warp: 0.5, noise: 0.2, land: 0.3, edges: 0.35,
    islands: 0, slopeVariety: 0.3, peaks: 0, rugged: 0.8, relief: 1, foothills: 0.5,
    repeat: false, hierarchy: 0, age: 0, letter: null, clearing: null, slope: 0.18, grain: 2.1,
    ...Object.fromEntries(Object.entries(opts).filter(([, v]) => v !== undefined)),
  }
  const rnd = random(o.seed)
  // The dials' own noises draw from a second source, so the preset's land stays as it was.
  const more = random(o.seed + ' dials')
  const { cols, rows, mode } = o
  const n = cols * rows
  // With Repeat on, the field is read twice across the width, and grown so it tiles.
  const across = fx => (o.repeat ? (fx * 2) % 1 : fx)
  // The pattern is grown on a coarser grid, so its worms are broad as islands.
  const coarse = { ...o, cols: Math.round(cols / o.grain / (o.repeat ? 2 : 1)), rows: Math.round(rows / o.grain) }
  const grown = mode === 'diffusion' || mode === 'along' ? diffuse(coarse, rnd, more) : null
  // Whose colours: one place per archipelago, standing round the middle as round a name.
  const centres = []
  for (let k = 0; k < o.archipelagos; k++) {
    const a = 2 * Math.PI * (k + 0.6 * rnd()) / o.archipelagos
    centres.push({ x: 0.5 + 0.4 * Math.cos(a), y: 0.5 + 0.34 * Math.sin(a) })
  }
  const loop = o.repeat
  const warp = noise(rnd, 5, loop)
  const relief = noise(rnd, 23, loop)
  const broad = noise(more, 12, loop), fine = noise(more, 9, loop), lean = noise(more, 4, loop), knoll = noise(more, 11, loop)
  const chain = mode === 'chains' || mode === 'along'
    ? chains(more, { count: o.archipelagos, hierarchy: mode === 'chains' ? o.hierarchy : 0, land: o.land }) : null
  const pattern = new Float32Array(n), rough = new Float32Array(n)
  const reach = new Float32Array(n), band = new Float32Array(n).fill(1)
  const place = new Uint8Array(n)
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const i = y * cols + x
    const fx = x / (cols - 1), fy = y / (rows - 1), ax = across(fx)
    const wx = ax + 0.08 * o.warp * (warp(ax * 3, fy * 3) - 0.5)
    const wy = fy + 0.08 * o.warp * (warp(ax * 3 + 7, fy * 3 + 3) - 0.5)
    // Noise mixed into the pattern gathers it into masses (pure: none, mixed: all).
    const mass = fbm(broad, ax, fy, 3)
    let p = grown ? sample(grown, coarse.cols, coarse.rows, ax * (coarse.cols - 1), fy * (coarse.rows - 1)) : 0
    if (mode === 'noise') { p = mass; place[i] = ONE_FIELD }
    else if (mode === 'chains') {
      // Each island's shore is roughened by noise, so they are not discs.
      const r = chain.raise(wx, wy)
      p = Math.max(0, Math.min(1, 0.5 + r.v + 0.5 * (fbm(fine, ax, fy, 1) - 0.5)))
      place[i] = r.k
    } else {
      p = (1 - o.noise) * p + o.noise * mass
      // Land may be anywhere in the sea patch; the archipelagos only say whose
      // colours a stretch of it takes (the nearest place, after the warp).
      if (mode === 'along') place[i] = chain.near(wx, wy).k
      else {
        let near = Infinity
        centres.forEach((c, k) => {
          const dx = (wx - c.x) * 1.9, dy = wy - c.y, dd = dx * dx + dy * dy
          if (dd < near) { near = dd; place[i] = k }
        })
      }
    }
    // Heights are roughened by the pattern itself, not by the noise mixed into where land is.
    rough[i] = grown && mode !== 'noise' ? sample(grown, coarse.cols, coarse.rows, ax * (coarse.cols - 1), fy * (coarse.rows - 1)) : p
    // Islands: thin channels of fine noise break the land into small pieces.
    if (o.islands > 0) p *= smooth(0, 0.3 * o.islands, Math.abs(2 * fine(ax * 9, fy * 9) - 1))
    pattern[i] = p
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
    // Along chains: the pattern is kept only within a band round each arc.
    if (mode === 'along') band[i] = 1 - smooth(0.05, 0.14, chain.near(wx, wy).d)
    reach[i] = m
  }
  // A letter: the land fills its strokes as the strength goes to clear, and
  // stays out of the rest, where the pattern is drowned to shallows.
  const seed = o.letter && letterMask(o.letter.d, { cols, rows, width: o.frame?.w, height: o.frame?.h, soft: 6 * (1 - o.letter.strength) })
  const wet = new Float32Array(n)
  for (let i = 0; i < n; i++) wet[i] = reach[i] * (mode === 'chains' ? pattern[i] : 0.5 + 0.5 * pattern[i])
  // Chains are their islands; the other modes keep the Land dial's share of the frame.
  // The shore is found before the bands narrow the land, so along chains is
  // the pattern's own land, kept where the arcs pass.
  const shore = mode === 'chains' ? 0.5 + 0.1 * o.age : quantile(wet, 1 - o.land * 0.8)
  for (let i = 0; i < n; i++) { wet[i] *= band[i]; reach[i] *= band[i] }
  // The letter's fill rises from the strength's middle: the pattern's own land
  // inside the letter (fragments) at the preset, the whole letter at clear.
  if (seed) for (let i = 0; i < n; i++) {
    const fill = smooth(0.5, 1, o.letter.strength) * seed[i]
    if (fill > 0) { wet[i] += (Math.max(wet[i], reach[i]) - wet[i]) * fill * 1.2; rough[i] = Math.max(rough[i], fill) }
  }
  const isLand = new Uint8Array(n)
  for (let i = 0; i < n; i++) isLand[i] = wet[i] > shore && (!seed || seed[i] > 0.5) ? 1 : 0
  const inland = distance(isLand, cols, rows, 1)
  const offshore = distance(isLand, cols, rows, 0)
  // Chains stand in wide shallows.
  const shelf = mode === 'chains' ? 8 : 5
  // Height: below 0 is water (its depth from the shore), above 0 land rising
  // inland, roughened by the pattern so ridges carry peaks.
  const h = new Float32Array(n)
  const sharp = 0.65 * o.rugged / 0.8
  for (let i = 0; i < n; i++) {
    const fx = across((i % cols) / (cols - 1)), fy = Math.floor(i / cols) / (rows - 1)
    if (!isLand[i]) {
      const drowned = seed && wet[i] > shore ? -0.2 - o.letter.strength : -1
      h[i] = Math.max(drowned, -Math.min(1, offshore[i] / shelf))
      continue
    }
    // Slope variety: how fast the land rises inland wanders across the frame.
    const rise = o.slope * Math.max(0.2, 1 + 1.6 * o.slopeVariety * (2 * lean(fx * 4, fy * 4) - 1))
    // Ridged noise: peaks along creases, so each row's skyline has its own summits.
    // Rugged weighs them: smooth hills at 0, the preset's peaks at 0.8.
    const crest = 1 - Math.abs(2 * relief(fx * 23 * 1.9, fy * 23) - 1)
    // Relief: heights follow the pattern (varied), or stand alike (even).
    const form = o.relief * (0.15 + 0.85 * rough[i] ** 1.5) + (1 - o.relief) * 0.6
    let v = Math.min(1, inland[i] * rise) * form * (1 - sharp * (1 - crest ** 2))
    // Foothills: low land gets more (or fewer) knolls than the preset's.
    v += (o.foothills - 0.5) * 0.5 * knoll(fx * 11, fy * 11) * (1 - v) ** 2
    // Age wears a chain's islands down.
    if (mode === 'chains') v *= 1 - 0.5 * o.age
    v = Math.max(0.01, v)
    // Peaks: the sea rises through the land, leaving summits above flat shallows.
    const sea = o.peaks * 0.85
    h[i] = v > sea ? (v - sea) / (1 - sea) : -0.2
  }
  return {
    cols, rows, h, reach, places: chain ? chain.lines.length : centres.length,
    place: (fx, fy) => place[Math.round(fy * (rows - 1)) * cols + Math.round(fx * (cols - 1))],
    at: (fx, fy) => sample(h, cols, rows, fx * (cols - 1), fy * (rows - 1)),
    sea: (fx, fy) => sample(reach, cols, rows, fx * (cols - 1), fy * (rows - 1)),
  }
}

function diffuse(o, rnd, more) {
  const { cols, rows } = o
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
  // Variety: the pattern's place along its dial wanders across the frame, so
  // islands differ in size and shape (one kind at 0, many at 1).
  const vary = noise(more, 3, o.repeat)
  const feed = new Float32Array(n), kill = new Float32Array(n)
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const [f, k] = feedKill(o.pattern + 0.6 * o.variety * (2 * vary(x / cols * 3, y / rows * 3) - 1))
    feed[y * cols + x] = f; kill[y * cols + x] = k
  }
  let u2 = new Float32Array(n), v2 = new Float32Array(n)
  const du = 0.2097 / o.scale, dv = 0.105 / o.scale, wrap = o.repeat
  for (let s = 0; s < o.steps; s++) {
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = y * cols + x
      const uvv = u[i] * v[i] * v[i]
      u2[i] = u[i] + du * lap(u, x, y, cols, rows, wrap) - uvv + feed[i] * (1 - u[i])
      v2[i] = v[i] + dv * lap(v, x, y, cols, rows, wrap) + uvv - (feed[i] + kill[i]) * v[i]
    }
    ;[u, u2] = [u2, u]
    ;[v, v2] = [v2, v]
  }
  let max = 0
  for (const a of v) max = Math.max(max, a)
  return v.map(a => a / (max || 1))
}

// Feed and kill at a point along the Pattern dial.
function feedKill(t) {
  t = Math.max(0, Math.min(1, t))
  for (let j = 1; j < PATTERNS.length; j++) {
    const [t1, f1, k1] = PATTERNS[j], [t0, f0, k0] = PATTERNS[j - 1]
    if (t <= t1) { const s = (t - t0) / (t1 - t0); return [f0 + s * (f1 - f0), k0 + s * (k1 - k0)] }
  }
  return PATTERNS.at(-1).slice(1)
}

// Value noise on a lattice of the given size, smoothly interpolated; a loop
// joins its right edge to its left, so a repeated field has no seam.
function noise(rnd, size, loop) {
  const g = Array.from({ length: (size + 2) ** 2 }, rnd)
  return (x, y) => {
    x = ((x % size) + size) % size; y = ((y % size) + size) % size
    const x0 = Math.floor(x), y0 = Math.floor(y), fx = fade(x - x0), fy = fade(y - y0)
    const at = (i, j) => g[j * (size + 2) + (loop ? i % size : i)]
    const a = at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx
    const b = at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx
    return a * (1 - fy) + b * fy
  }
}

// Fractal noise: three octaves of a lattice, each half the weight of the last.
function fbm(nz, x, y, f) {
  let s = 0, w = 0.5
  for (let k = 0; k < 3; k++) { s += w * nz(x * f, y * f); f *= 2; w /= 2 }
  return s / 0.875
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

function lap(a, x, y, cols, rows, wrap) {
  const c = a[y * cols + x], row = y * cols
  const l = x > 0 ? a[row + x - 1] : wrap ? a[row + cols - 1] : c
  const r = x < cols - 1 ? a[row + x + 1] : wrap ? a[row] : c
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
