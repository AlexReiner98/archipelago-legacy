// Ridges, rebuilt: the picture at commit 1015b0b, as it drew before the rebuild had a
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
    clearing: null, slope: 0.18, ...opts,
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
    let m = 0
    centres.forEach((c, k) => {
      const dx = (wx - c.x) * 1.9, dy = wy - c.y
      const b = Math.exp(-(dx * dx + dy * dy) / (2 * c.r * c.r))
      if (b > m) { m = b; place[y * cols + x] = k }
    })
    // The clearing: a rounded box round the name, its margin the Clearing dial.
    const c = o.clearing
    if (c) {
      const rx = (c.x1 - c.x0) / 2 + c.margin, ry = (c.y1 - c.y0) / 2 + c.margin * 1.9
      const t = (Math.abs(fx - (c.x0 + c.x1) / 2) / rx) ** 4 + (Math.abs(fy - (c.y0 + c.y1) / 2) / ry) ** 4
      m *= smooth(0.6, 1.4, t)
    }
    const edge = Math.min(fx, 1 - fx, (fy - 0.06) * 1.9, (0.94 - fy) * 1.9)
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

// --- ridges.js
// Cut the land into stacked rows. Each row's land is a silhouette, its top
// the skyline, with strata laid over it: the skyline shifted down a band at a
// time, so the colours run parallel to the mountain's outline. Below the
// shore, shallows are low ridges in the water's colours.
const GRID = { width: 4800, height: 2520, step: 8, pitch: 64 / 3 }

function ridges(field, { shallows = 3, band = 20, lift = 260, slope = 0.75, reach = 0.3, palette }) {
  const { width, height, step, pitch } = GRID
  const cols = Math.floor(width / step)
  const marks = [], swell = []
  let row = 0
  for (let y = pitch * 2; y < height - pitch; y += pitch, row++) {
    const base = Math.round(y)
    const hs = [], sea = []
    for (let c = 0; c <= cols; c++) { hs.push(field.at(c / cols, y / height)); sea.push(field.sea(c / cols, y / height)) }
    const wet = runs(sea, reach)
    if (wet.length) swell.push({ y: base, x0: wet[0][0] * step, x1: wet.at(-1)[1] * step })
    for (let k = 0; k < shallows; k++) {
      for (const [a, b] of runs(hs, -1 + (k + 1) / (shallows + 1))) {
        if (b - a < 1) continue
        const top = []
        for (let c = a; c <= b; c++) top.push([c * step, base - (c === a || c === b ? 0 : Math.round(8 + 1.5 * k))])
        marks.push({ y: base, top, fill: palette.water[k % palette.water.length], water: true })
      }
    }
    // The skyline: the land's height, no steeper than the slope allows, so
    // land that rises fast inland draws as peaks.
    const sky = hs.map(h => Math.max(0, h) ** 1.6 * lift)
    for (let c = 1; c < sky.length; c++) sky[c] = Math.min(sky[c], sky[c - 1] + slope * step)
    for (let c = sky.length - 2; c >= 0; c--) sky[c] = Math.min(sky[c], sky[c + 1] + slope * step)
    const land = sky.map((s, c) => (hs[c] > 0 ? Math.max(4, s) : 0))
    // Strata thicken and thin along the row, so their bands wander as the
    // oracle's do instead of lining up as chevrons.
    const thick = wobble(row, cols)
    for (let k = 0; ; k++) {
      const top = land.map((s, c) => s - k * band * thick[c])
      const found = runs(top, k ? 2 : 0)
      if (!found.length) break
      for (const [a, b] of found) {
        if (b - a < 1) continue
        const place = field.place((a + b) / 2 / cols, y / height)
        const pts = []
        for (let c = a; c <= b; c++) pts.push([c * step, base - (c === a || c === b ? 0 : Math.round(top[c]))])
        marks.push({ y: base, top: pts, fill: stratum(palette.places[place % palette.places.length], k, row) })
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

// A stratum's colour: its place's colours in order up the mountain, shifted a
// little row by row so the bands do not line up like a flag.
function stratum(colours, k, row) {
  return colours[(k + ((row * 2654435761) >>> 0) % 2) % colours.length]
}

// A smooth wander between 0.45 and 1.55 along a row, its own for each row.
function wobble(row, cols) {
  const knots = Array.from({ length: Math.ceil(cols / 24) + 2 }, (_, i) => {
    const h = Math.imul((row + 1) * 374761393 + i * 668265263, 1274126177) >>> 0
    return 0.45 + 1.1 * (h / 4294967296)
  })
  return Array.from({ length: cols + 1 }, (_, c) => {
    const i = Math.floor(c / 24), f = (c % 24) / 24, t = f * f * (3 - 2 * f)
    return knots[i] * (1 - t) + knots[i + 1] * t
  })
}

// --- the commit's cli.js
const PALETTE = {
  water: ['#1781d7', '#5d99c7', '#9cc4df'],
  places: [
    ['#c3ccc8', '#6d7272', '#942705', '#d5cc48', '#677a00', '#c3ccc8'],
    ['#c1c6b8', '#33403f', '#77a2aa', '#c1c6b8', '#e7e4e0'],
    ['#4a3d35', '#a89883', '#82766b', '#c9b88d', '#e7e4e0'],
    ['#953002', '#d6e8ec', '#535a06', '#fff274', '#d6e8ec'],
    ['#3a5d01', '#89a629', '#d5cc48', '#203701', '#e7e4e0'],
    ['#330000', '#96290a', '#2c2723', '#aaa69c', '#e7e4e0'],
    ['#3e727c', '#536b87', '#7b95b2', '#a6c1df', '#e7e4e0'],
  ],
}

const NAME = {"d":"M237.1 325.8L212.3 325.8L212.3 322.8Q215.6 322.6 217.8 321.9Q219.9 321.3 219.9 320.4Q219.9 320 219.8 319.5Q219.8 318.9 219.6 318.5L214.6 305.2L193.8 305.2Q192.6 308.1 191.9 310.3Q191.1 312.5 190.5 314.3Q190 316.1 189.8 317.2Q189.6 318.4 189.6 319.1Q189.6 320.8 192.2 321.7Q194.9 322.6 198.2 322.8L198.2 325.8L175.8 325.8L175.8 322.8Q176.8 322.7 178.5 322.3Q180.1 321.9 181.2 321.2Q182.9 320.1 183.8 318.9Q184.7 317.6 185.6 315.4Q190.1 304.2 195.5 290.2Q200.9 276.3 205.2 265.3L208.5 265.3L228.4 316.7Q229 318.4 229.8 319.4Q230.6 320.4 232 321.4Q233 321.9 234.5 322.3Q236.1 322.7 237.1 322.8L237.1 325.8ZM213.1 301.4L204.1 278.3L195.2 301.4L213.1 301.4ZM319.7 325.8L303.6 325.8Q298.3 317.4 294 311.3Q289.7 305.2 284.7 298.8L278.6 298.8L278.6 317.7Q278.6 319.1 279 320.2Q279.5 321.4 281 321.9Q281.8 322.2 283.7 322.5Q285.5 322.7 286.8 322.8L286.8 325.8L261.7 325.8L261.7 322.8Q262.7 322.7 264.6 322.5Q266.5 322.3 267.2 321.9Q268.5 321.4 269.1 320.4Q269.6 319.3 269.6 317.7L269.6 274.6Q269.6 273.1 269.2 272Q268.8 270.8 267.2 270.3Q266.2 269.9 264.5 269.6Q262.8 269.2 261.7 269.2L261.7 266.2L289.2 266.2Q292.9 266.2 296.3 267Q299.6 267.7 302.3 269.5Q304.9 271.1 306.4 273.8Q308 276.6 308 280.4Q308 283.8 306.9 286.5Q305.9 289.1 303.8 291Q301.9 292.8 299.3 294.2Q296.6 295.5 293.4 296.4Q297.8 302.3 300.8 306.2Q303.7 310.2 307.9 315.9Q309.8 318.5 311.3 319.7Q312.8 320.9 314.2 321.6Q315.3 322.2 317 322.5Q318.6 322.7 319.7 322.8L319.7 325.8ZM297.6 281.3Q297.6 275.9 294.5 272.8Q291.4 269.6 285.7 269.6L278.6 269.6L278.6 295.2L284.1 295.2Q289.9 295.2 293.7 291.4Q297.6 287.7 297.6 281.3ZM370.6 327.2Q365.3 327.2 360.4 325.1Q355.5 323 351.7 319Q348 315.1 345.7 309.4Q343.5 303.7 343.5 296.5Q343.5 289.4 345.7 283.6Q347.9 277.8 351.7 273.6Q355.6 269.4 360.8 267.1Q366 264.9 371.9 264.9Q376.3 264.9 379.9 266Q383.4 267.1 386.7 269L388.4 266.2L391.8 266.2L392.1 287.4L388.7 287.4Q388 284.3 386.7 280.7Q385.3 277.1 383.5 274.5Q381.5 271.7 378.7 270.1Q376 268.5 372.4 268.5Q368.3 268.5 364.8 270.3Q361.3 272.1 358.8 275.6Q356.3 279 354.9 284.2Q353.6 289.5 353.6 296Q353.6 301.7 355 306.4Q356.4 311.2 359.1 314.8Q361.8 318.4 365.5 320.4Q369.2 322.4 373.7 322.4Q377.1 322.4 380 321.3Q382.8 320.3 384.9 318.5Q387 316.7 388.6 314.3Q390.2 312 391.2 309.2L394.4 310.7Q390.8 319.6 384.8 323.4Q378.8 327.2 370.6 327.2ZM483.6 325.8L458.9 325.8L458.9 322.8Q459.9 322.7 461.8 322.5Q463.7 322.4 464.4 322Q465.7 321.5 466.3 320.5Q466.9 319.5 466.9 317.8L466.9 296.6L438.9 296.6L438.9 317.4Q438.9 318.8 439.3 319.8Q439.8 320.9 441.3 321.6Q442 322 443.8 322.4Q445.6 322.7 446.7 322.8L446.7 325.8L421.9 325.8L421.9 322.8Q422.9 322.7 424.9 322.5Q426.8 322.4 427.5 322Q428.7 321.5 429.3 320.5Q429.9 319.5 429.9 317.8L429.9 274.8Q429.9 273.5 429.4 272.4Q428.8 271.3 427.5 270.6Q426.3 270.1 424.7 269.7Q423.1 269.2 421.9 269.2L421.9 266.2L446.7 266.2L446.7 269.2Q445.5 269.2 443.8 269.5Q442.1 269.9 441.3 270.2Q439.8 270.7 439.3 271.9Q438.9 273 438.9 274.4L438.9 292.9L466.9 292.9L466.9 274.8Q466.9 273.5 466.3 272.4Q465.8 271.3 464.4 270.6Q463.3 270.1 461.7 269.7Q460.1 269.2 458.9 269.2L458.9 266.2L483.6 266.2L483.6 269.2Q482.4 269.2 480.7 269.5Q479 269.9 478.2 270.2Q476.8 270.7 476.3 271.9Q475.8 273 475.8 274.4L475.8 317.4Q475.8 318.8 476.3 319.8Q476.8 320.9 478.2 321.6Q478.9 322 480.7 322.4Q482.6 322.7 483.6 322.8L483.6 325.8ZM540.4 325.8L513.6 325.8L513.6 322.8Q514.7 322.7 516.9 322.5Q519 322.4 519.9 322Q521.3 321.5 521.9 320.5Q522.5 319.6 522.5 317.9L522.5 274.7Q522.5 273.3 522.1 272.3Q521.6 271.3 519.9 270.6Q518.6 270.1 516.7 269.7Q514.8 269.2 513.6 269.2L513.6 266.2L540.4 266.2L540.4 269.2Q539.1 269.2 537.3 269.5Q535.5 269.8 534.2 270.2Q532.6 270.7 532 271.8Q531.5 272.9 531.5 274.3L531.5 317.5Q531.5 318.8 532.1 319.9Q532.7 321 534.2 321.6Q535 321.9 537 322.3Q539 322.7 540.4 322.8L540.4 325.8ZM615.9 280.9Q615.9 285.5 614 289.1Q612.2 292.7 609 295.1Q605.8 297.4 602 298.5Q598.1 299.6 593.8 299.6L587.2 299.6L587.2 317.7Q587.2 319.1 587.7 320.2Q588.1 321.4 589.6 321.9Q590.4 322.2 592.3 322.5Q594.2 322.7 595.8 322.8L595.8 325.8L570.2 325.8L570.2 322.8Q571.3 322.7 573.2 322.5Q575.1 322.3 575.8 321.9Q577.1 321.4 577.7 320.4Q578.2 319.3 578.2 317.7L578.2 274.7Q578.2 273.2 577.8 272Q577.4 270.8 575.8 270.3Q574.2 269.7 572.7 269.5Q571.1 269.2 570 269.2L570 266.2L597.2 266.2Q605.5 266.2 610.7 270.2Q615.9 274.2 615.9 280.9ZM603.1 291Q604.5 289 605 286.9Q605.4 284.7 605.4 283Q605.4 280.6 604.9 278.1Q604.3 275.6 602.9 273.8Q601.4 271.8 599.1 270.7Q596.7 269.6 593.1 269.6L587.2 269.6L587.2 296L591.5 296Q596 296 598.8 294.5Q601.7 293.1 603.1 291ZM695.2 308.2L694 325.8L644.6 325.8L644.6 322.8Q645.8 322.7 647.9 322.4Q650 322.2 650.6 321.9Q652 321.2 652.5 320.2Q653 319.2 653 317.7L653 274.8Q653 273.4 652.6 272.4Q652.1 271.3 650.6 270.6Q649.5 270.1 647.6 269.7Q645.7 269.2 644.6 269.2L644.6 266.2L690.7 266.2L690.7 280.5L687.5 280.5Q686.7 277.4 683.9 273.8Q681.1 270.2 678.6 269.8Q677.3 269.7 675.5 269.6Q673.7 269.5 671.3 269.5L662 269.5L662 293.2L668.7 293.2Q671.9 293.2 673.4 292.6Q674.9 292 676 290.5Q677 289.3 677.6 287.3Q678.3 285.2 678.5 283.4L681.6 283.4L681.6 306.7L678.5 306.7Q678.3 304.7 677.6 302.5Q676.8 300.2 676 299.2Q674.7 297.6 673.1 297.1Q671.4 296.6 668.7 296.6L662 296.6L662 314.5Q662 317.2 662.4 318.7Q662.7 320.3 663.8 321.1Q664.9 321.9 666.8 322.1Q668.7 322.3 672.2 322.3Q673.6 322.3 675.8 322.3Q678.1 322.3 679.7 322.2Q681.3 322 683 321.5Q684.7 321.1 685.4 320.4Q687.3 318.3 689.4 314.2Q691.5 310.1 692.1 308.2L695.2 308.2ZM771.4 308L770.2 325.8L723.6 325.8L723.6 322.8Q724.6 322.7 726.5 322.5Q728.4 322.3 729.2 321.9Q730.4 321.4 731 320.4Q731.6 319.3 731.6 317.7L731.6 275Q731.6 273.6 731.1 272.5Q730.6 271.4 729.2 270.7Q728.2 270.2 726.5 269.7Q724.7 269.2 723.6 269.2L723.6 266.2L748.8 266.2L748.8 269.2Q747.6 269.2 745.7 269.6Q743.8 270 743 270.3Q741.6 270.8 741.1 272Q740.5 273.2 740.5 274.6L740.5 314.6Q740.5 317.4 740.8 318.9Q741.1 320.4 742.1 321.3Q743 322 745 322.3Q746.9 322.5 750.3 322.5Q751.9 322.5 753.5 322.4Q755.2 322.3 756.7 322.1Q758.2 321.8 759.4 321.4Q760.7 320.9 761.3 320.3Q763 318.3 765.3 314.4Q767.6 310.5 768.4 308L771.4 308ZM853.4 325.8L828.6 325.8L828.6 322.8Q831.9 322.6 834 321.9Q836.2 321.3 836.2 320.4Q836.2 320 836.1 319.5Q836 318.9 835.9 318.5L830.9 305.2L810 305.2Q808.9 308.1 808.1 310.3Q807.4 312.5 806.8 314.3Q806.3 316.1 806.1 317.2Q805.8 318.4 805.8 319.1Q805.8 320.8 808.5 321.7Q811.1 322.6 814.5 322.8L814.5 325.8L792 325.8L792 322.8Q793.1 322.7 794.8 322.3Q796.4 321.9 797.4 321.2Q799.1 320.1 800 318.9Q801 317.6 801.9 315.4Q806.3 304.2 811.8 290.2Q817.2 276.3 821.4 265.3L824.8 265.3L844.6 316.7Q845.3 318.4 846.1 319.4Q846.9 320.4 848.3 321.4Q849.3 321.9 850.8 322.3Q852.4 322.7 853.4 322.8L853.4 325.8ZM829.4 301.4L820.4 278.3L811.5 301.4L829.4 301.4ZM935.6 302Q934.6 302.1 932.9 302.4Q931.2 302.6 930.1 303.1Q928.9 303.8 928.3 304.9Q927.8 306.1 927.8 307.6L927.8 312.2Q927.8 317.3 927.9 319.1Q927.9 320.8 928 321.9Q922.4 324.5 916.9 325.8Q911.3 327.2 906 327.2Q900.3 327.2 895 325Q889.7 322.9 885.8 318.9Q881.8 314.9 879.4 309.2Q877.1 303.5 877.1 296.5Q877.1 289.7 879.3 283.8Q881.6 278 885.7 273.7Q889.7 269.5 895.2 267.2Q900.7 264.9 907 264.9Q912.1 264.9 915.8 266.1Q919.5 267.3 922.4 269L924.1 266.2L927.5 266.2L927.9 287L924.4 287Q923.5 283.6 922.2 280.2Q920.9 276.9 918.9 274.2Q916.8 271.6 913.8 270Q910.9 268.5 906.8 268.5Q902.3 268.5 898.8 270.3Q895.2 272.1 892.6 275.7Q890.1 279.2 888.7 284.4Q887.3 289.6 887.3 296Q887.3 301.7 888.7 306.7Q890 311.7 892.6 315.4Q895.2 319.1 899.1 321.3Q903 323.4 908 323.4Q911.7 323.4 914.7 322.3Q917.8 321.2 919 319.9Q919.4 317.7 919.4 315.5Q919.4 313.3 919.4 311.7L919.4 308.4Q919.4 306.7 918.9 305.3Q918.4 303.9 916.9 303.3Q915.5 302.7 913.2 302.4Q910.8 302 909.5 302L909.5 298.9L935.6 298.9L935.6 302ZM1010.8 273.2Q1014.7 277.4 1016.9 283.2Q1019.2 289 1019.2 296Q1019.2 303.1 1016.9 308.9Q1014.6 314.7 1010.6 318.8Q1006.7 322.8 1001.5 325Q996.4 327.2 990.5 327.2Q984.3 327.2 979 324.9Q973.8 322.5 970 318.4Q966.2 314.3 964 308.5Q961.9 302.7 961.9 296Q961.9 288.8 964.2 283.1Q966.4 277.4 970.4 273.2Q974.4 269.1 979.6 266.9Q984.8 264.8 990.5 264.8Q996.4 264.8 1001.7 267Q1006.9 269.2 1010.8 273.2ZM1004.5 315.5Q1006.9 311.7 1007.9 306.8Q1009 302 1009 296Q1009 289.9 1007.8 284.8Q1006.6 279.7 1004.3 276.1Q1002 272.5 998.5 270.5Q995 268.5 990.5 268.5Q985.5 268.5 982 270.8Q978.4 273.1 976.2 277Q974.1 280.7 973.1 285.6Q972 290.6 972 296Q972 302.1 973.1 307Q974.2 311.8 976.6 315.6Q978.8 319.3 982.3 321.4Q985.7 323.5 990.5 323.5Q995 323.5 998.6 321.4Q1002.2 319.3 1004.5 315.5Z","box":{"x0":177.47880859375,"x1":1022.52119140625,"y0":266.43,"y1":325.77},"size":86}
const CLEAR = 0.03
const GROUNDS = {"dark":{"ground":"#161614","swell":"#e7e4e04d","name":"#e7e4e0"},"paper":{"ground":"#f6f5f2","swell":"#0b0a0a2e","name":"#0b0a0a"}}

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
