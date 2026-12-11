// Ridges, smooth: the ridges drawing rebuilt from scratch so that every dial moves the land
// continuously. Land is a smooth noise field in x, y and time; the seed is a place in that
// field, not a fresh draw; colours climb with height. So any change, time included, reshapes
// the islands gradually: they grow, pinch off and merge, never jump. One module, no imports:
// it is a layout's drawing code as it stands.

// ---- looks: each palette's land colours run from the lowest band to the peaks ----
const LOOKS = [
  { key: 'polarSurvey', name: 'Polar survey', ink: '#1c2a33',
    land: ['#3e4c55', '#6f8794', '#a9c2cf', '#d5e2e9', '#f7f9fa'], water: ['#7fd0e0', '#cdeef3'] },
  { key: 'seaChart', name: 'Modern sea chart', ink: '#111111',
    land: ['#9c8a55', '#cdb36a', '#e7cf86', '#f3e3a8'], water: ['#8fc8ea', '#d6ecf9'] },
  { key: 'topoSurvey', name: 'Topographic survey', ink: '#7a4a24',
    land: ['#6f9a57', '#a9c98a', '#d9e8c4', '#c9b49a', '#9d8a76', '#e9e4dc'], water: ['#5bb5e0', '#bfe2f3'] },
  { key: 'orbit', name: 'Orbit', ink: '#0b0e14',
    land: ['#8c1c30', '#c8283c', '#e0566a', '#a99a80', '#d9c7a6', '#f2efe9'], water: ['#123a5c', '#2b9fc4'] },
  { key: 'deepSounding', name: 'Deep sounding', ink: '#07142a',
    land: ['#3b2a6b', '#2c5f9e', '#1f9aa8', '#4cc38a', '#c7e34d', '#f2c14e'], water: ['#0e2a52', '#1c4880'] },
  // The rebuild's place palettes (its palettes.js), made by palettes-gen.mjs: enriched past the rebuild's own
  // Richness for vivid colour, land without its water blues and accents, its weights, its three shallows and
  // no ground, so the picture sits on any page; the near-duplicates left out.
  {key: 'faroe', name: 'Faroe', group: 'Elsewhere', ink: '#0e1014', land: ['#0a0f12','#575d27','#8c8670','#7bb804','#a4a7b0','#dbcb88','#ebeef4'], weights: [0.23,0.499,0.379,0.131,0.282,0.181,0.237], water: ['#022868','#67bdff'], shallows: ['#3867b5','#3a90ff','#67bdff']},
  {key: 'galapagos', name: 'Galápagos', group: 'Elsewhere', ink: '#0b0909', land: ['#250000','#241d18','#46372c','#952200','#887869','#b49f84'], weights: [0.164,0.282,0.303,0.13,0.265,0.227], water: ['#002974','#b6e5ff'], shallows: ['#0884e0','#58baff','#b6e5ff']},
  {key: 'rajaAmpat', name: 'Raja Ampat', group: 'Elsewhere', ink: '#0f1010', land: ['#2b2d17','#4e5228','#c12918','#018548','#81793c','#9ba490','#4ee47e'], weights: [0.335,0.265,0.071,0.163,0.263,0.366,0.152], water: ['#00314f','#70c4ff'], shallows: ['#3a6e93','#4397e4','#70c4ff']},
  {key: 'haidaGwaii', name: 'Haida Gwaii', group: 'Canada', ink: '#0b0a0a', land: ['#192d00','#403e1e','#365800','#5d8003','#d05900','#999c75','#8dae02','#d6c394','#c0dd29'], weights: [0.238,0.239,0.221,0.175,0.119,0.189,0.137,0.179,0.096], water: ['#193045','#a3c1df'], shallows: ['#506c87','#7996b2','#a3c1df']},
  {key: 'cyclades', name: 'Cyclades', group: 'Elsewhere', ink: '#222022', land: ['#540026','#694b24','#d95900','#c89f70','#dfcdb5'], weights: [0.086,0.193,0.237,0.233,0.207], water: ['#032e56','#a6e9ff'], shallows: ['#046abe','#44a1f6','#a6e9ff']},
  {key: 'svalbard', name: 'Svalbard', group: 'Elsewhere', ink: '#1b110c', land: ['#563100','#886132','#d39c4b','#f1c993','#e1ecf8'], weights: [0.137,0.213,0.159,0.178,0.254], water: ['#1b2a56','#b6bdd2'], shallows: ['#4768a4','#7493c5','#b6bdd2']},
  {key: 'maldives', name: 'Maldives', group: 'Elsewhere', ink: '#000000', land: ['#040700','#293937','#ced3c4'], weights: [0.135,0.191,0.281], water: ['#052867','#61caff'], shallows: ['#297482','#0d98f2','#61caff']},
  {key: 'hawaii', name: 'Hawaiʻi', group: 'Elsewhere', ink: '#0a0c0e', land: ['#02131a','#472300','#4f5601','#912e00','#de500c','#a6c050','#e1f2f6','#fff274'], weights: [0.309,0.235,0.167,0.217,0.151,0.176,0.149,0.117], water: ['#003265','#4ecbff'], shallows: ['#00a0e1','#00a0e1','#4ecbff']},
  {key: 'faroeHand', name: 'Faroe, by hand', group: 'By hand', ink: '#23292b', land: ['#2d633a','#91b780','#0d212b','#cadade','#c13302','#f96193','#f3eee2','#93590d'], water: ['#003251','#86c6f2'], shallows: ['#3d7ca4','#5b9ac3','#86c6f2']},
  {key: 'galapagosHand', name: 'Galápagos, by hand', group: 'By hand', ink: '#2a241f', land: ['#222019','#cd3f05','#fcbf0f','#657702','#b5ba41','#ff8745','#f6eedb'], water: ['#00324f','#67d2cc'], shallows: ['#307094','#33a6a0','#67d2cc']},
  {key: 'rajaAmpatHand', name: 'Raja Ampat, by hand', group: 'By hand', ink: '#14262b', land: ['#006a47','#5ac077','#ffd260','#f4603a','#d13b72','#fe871a','#f2eee1'], water: ['#003154','#48d7c8'], shallows: ['#326e9b','#01b5a7','#48d7c8']},
  {key: 'haidaGwaiiHand', name: 'Haida Gwaii, by hand', group: 'By hand', ink: '#1b2420', land: ['#17562d','#76a469','#933301','#fab110','#401251','#e7e0cc','#0b2932','#ce4602'], water: ['#003546','#89cad7'], shallows: ['#5b9ba8','#5e9eab','#89cad7']},
  {key: 'arctic', name: 'Arctic Archipelago', group: 'Canada', ink: '#221f1d', land: ['#251918','#503100','#684f43','#6b40c1','#85685f','#9c8789','#b2a6a9','#f9e097','#ececff'], weights: [0.187,0.188,0.307,0.125,0.293,0.257,0.281,0.062,0.176], water: ['#14236d','#b3bbe2'], shallows: ['#50679f','#7991c8','#b3bbe2']},
  {key: 'brokenGroup', name: 'Broken Group', group: 'Canada', ink: '#0c0908', land: ['#0b1000','#242d00','#4a453a','#5e8002','#717884','#8ab206','#bac2cd','#ceeb82','#e7f0f9'], weights: [0.247,0.196,0.175,0.139,0.193,0.122,0.269,0.104,0.254], water: ['#052f52','#bbd3ed'], shallows: ['#386c9e','#7199c0','#bbd3ed']},
  {key: 'discovery', name: 'Discovery Islands', group: 'Canada, set aside', ink: '#0d0e0e', land: ['#1a1a0c','#312b0c','#433c08','#5c4c2a','#7c5f2e','#967440','#b59766','#ccd3d2'], weights: [0.197,0.249,0.264,0.225,0.207,0.193,0.119,0.312], water: ['#182f47','#94c5e6'], shallows: ['#486d8e','#6e98eb','#94c5e6']},
  {key: 'lakeOfTheWoods', name: 'Lake of the Woods', group: 'Canada, set aside', ink: '#221a16', land: ['#343640','#43535e','#4d6b74','#618b8f','#af9857'], weights: [0.138,0.207,0.216,0.18,0.135], water: ['#00334a','#97d5d8'], shallows: ['#42a5ad','#7bb6f6','#97d5d8']},
]
// The setups saved on the map, as the view's answer brings them, and a word on the last save.
const SETUPS = []
const lookOf = key => LOOKS.find(l => l.key === key) ?? LOOKS[0]
// A land colour for a noise value in -1..1, each colour as likely as its weight. Noise bunches near 0,
// so it is spread first; a smooth value gives the same colour until it crosses a step.
// The three shallows, deepest first: from the look's deep water to its shallow, as the rebuild lightens them.
const mix = (p, q, t) => '#' + [0, 1, 2].map(k => Math.round(parseInt(p.slice(1 + 2 * k, 3 + 2 * k), 16) * (1 - t) + parseInt(q.slice(1 + 2 * k, 3 + 2 * k), 16) * t).toString(16).padStart(2, '0')).join('')
const shallowsOf = look => look.shallows ?? [mix(look.water[0], look.water[1], 0.25), mix(look.water[0], look.water[1], 0.6), look.water[1]]
function pick(look, n) {
  const ws = look.weights ?? look.land.map(() => 1), total = ws.reduce((a, b) => a + b, 0)
  let u = Math.min(0.9999, Math.max(0, 0.5 + 0.5 * Math.tanh(n * 2.2))) * total
  for (let i = 0; i < ws.length; i++) { u -= ws[i]; if (u < 0) return look.land[i] }
  return look.land.at(-1)
}
const luma = hex => { const n = parseInt(hex.slice(1), 16); return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) }

// ---- the dials, as data: every one a number or a tick that moves the picture continuously ----
const DIALS = [
  { head: 'Look' },
  { key: 'look', kind: 'looks' },
  { head: 'Setups' },
  { kind: 'setups' },
  { head: 'Disturb' },
  { key: 'disturb', label: 'Drops a second', min: 0, max: 30, step: 0.1 },
  { key: 'dropSize', label: 'Drop size', min: 0.5, max: 10, step: 0.1 },
  { key: 'dropMix', label: 'Drops that wash land away', min: 0, max: 1, step: 0.01 },
  { key: 'drift', label: 'Pattern drift', min: 0, max: 2, step: 0.01 },
  // Evolve: Pattern and Scale each swing about their own dial on a period of its own; periods that never line up
  // carry the land through every pairing of the two in time.
  { head: 'Evolve' },
  { key: 'patternSwing', label: 'Pattern swing', min: 0, max: 2.25, step: 0.01 },
  { key: 'patternPeriod', label: 'Pattern period, seconds', min: 5, max: 600, step: 1 },
  { key: 'scaleSwing', label: 'Scale swing', min: 0, max: 1, step: 0.01 },
  { key: 'scalePeriod', label: 'Scale period, seconds', min: 5, max: 600, step: 1 },
  { head: 'Land' },
  { key: 'place', label: 'Place', min: 0, max: 1000, step: 0.1 },
  { key: 'pattern', label: 'Pattern', min: -1.5, max: 3, step: 0.01 },
  { key: 'mixing', label: 'Pattern variety', min: 0, max: 3, step: 0.01 },
  { key: 'scale', label: 'Scale', min: 0, max: 2, step: 0.01 },
  { key: 'seed', label: 'Seed', min: 1, max: 999, step: 1 },
  { key: 'warp', label: 'Warp', min: 0, max: 6, step: 0.01 },
  { key: 'land', label: 'Land', min: -0.5, max: 1.5, step: 0.01 },
  { key: 'size', label: 'Island size', min: 0.1, max: 12, step: 0.05 },
  { key: 'chains', label: 'Archipelagos', min: 0, max: 4, step: 0.01 },
  { key: 'strung', label: 'Strung', min: 0, max: 1, step: 0.01 },
  { key: 'rough', label: 'Rough coasts', min: 0, max: 1, step: 0.01 },
  { key: 'edges', label: 'Edges', min: 0, max: 4, step: 0.01 },
  { head: 'Rows' },
  { key: 'rows', label: 'Rows', min: 5, max: 400, step: 1 },
  { key: 'height', label: 'Height', min: 0, max: 10, step: 0.05 },
  { key: 'peaks', label: 'Peaks', min: 0, max: 2, step: 0.01 },
  { key: 'relief', label: 'Relief', min: 0, max: 4, step: 0.01 },
  { key: 'soft', label: 'Soft tops', min: 0, max: 1, step: 0.01 },
  { key: 'taper', label: 'Front taper', min: 0, max: 10, step: 0.05 },
  { key: 'slope', label: 'Max slope', min: 0.02, max: 5, step: 0.01 },
  { key: 'rugged', label: 'Rugged', min: 0, max: 4, step: 0.01 },
  { key: 'variety', label: 'Slope variety', min: 0, max: 1.4, step: 0.01 },
  { key: 'terraces', label: 'Terraces', min: 0, max: 1.5, step: 0.01 },
  { key: 'foothills', label: 'Foothills', min: 0, max: 2, step: 0.01 },
  { key: 'bands', label: 'Bands', min: 1, max: 8, step: 1 },
  { key: 'shallows', label: 'Shallows reach', min: 0, max: 3, step: 0.01 },
  { key: 'lineWeight', label: 'Line weight', min: 0, max: 6, step: 0.05 },
  { key: 'swell', label: 'Shallows', kind: 'check' },
  { head: 'Clouds' },
  { key: 'clouds', label: 'Clouds', min: 0, max: 1.15, step: 0.01 },
  { key: 'cloudSize', label: 'Cloud size', min: 0.1, max: 4, step: 0.01 },
  { key: 'wind', label: 'Wind', min: 0, max: 6, step: 0.01 },
  { key: 'windDir', label: 'Wind direction', min: 0, max: 360, step: 1 },
  { key: 'heart', label: 'Heart', min: 0, max: 8, step: 0.01 },
  { key: 'tips', label: 'Tips', min: 0, max: 3, step: 0.01 },
  { key: 'fromPeaks', label: 'From peaks', min: 0, max: 1, step: 0.01 },
  { head: 'Name' },
  { key: 'name', label: 'Name', kind: 'check' },
  { key: 'italic', label: 'Italic', kind: 'check' },
  { key: 'clearing', label: 'Clearing', min: 0, max: 4, step: 0.01 },
  { key: 'clearingDown', label: 'Clearing lower', min: -1, max: 2, step: 0.01 },
  { head: 'Morph' },
  { key: 'time', label: 'Time', min: 0, max: 200, step: 0.01 },
  { key: 'play', label: 'Play', kind: 'check' },
  { key: 'speed', label: 'Speed', min: 0.01, max: 4, step: 0.01 },
  { head: 'Sweep' },
  { key: 'sweep', label: 'Sweep between looks', kind: 'check' },
  { key: 'morph', label: 'Morph between looks', kind: 'check' },
  { key: 'cut', label: 'Cut between looks', kind: 'check' },
  { key: 'sweepSeconds', label: 'Seconds a look', min: 0.5, max: 20, step: 0.5 },
]
const START = {
  look: 'topoSurvey', place: 15, pattern: 1, mixing: 0.45, scale: 0.75, seed: 15, warp: 1.39, land: 0.45, size: 4, chains: 0.3, strung: 0.4, rough: 0.15, edges: 0.85,
  rows: 165, height: 3, slope: 0.9, taper: 1.4, soft: 0.3, relief: 2, clouds: 0.35, cloudSize: 0.96, wind: 2, windDir: 0, heart: 2.45, tips: 0.1, fromPeaks: 0.96, peaks: 0, rugged: 1.63, foothills: 0.6, variety: 0.53, terraces: 1, bands: 2, shallows: 0.5, lineWeight: 0.6, swell: true,
  name: true, italic: true, clearing: 1, clearingDown: 0.15, time: 0, play: false, speed: 0.15, disturb: 0, dropSize: 2.5, dropMix: 0.5, drift: 0, sweep: false, morph: false, cut: false, sweepSeconds: 3, cycle: [], patternSwing: 0.75, patternPeriod: 61, scaleSwing: 0.6, scalePeriod: 37,
}

// ---- smooth noise in three dimensions: value noise on a hashed lattice, quintic between ----
function hash(x, y, z) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295 * 2 - 1
}
const fade = t => t * t * t * (t * (t * 6 - 15) + 10)
// Written out with no closures: it runs some 150,000 times a frame.
function noise(x, y, z) {
  const x0 = Math.floor(x), y0 = Math.floor(y), z0 = Math.floor(z), x1 = x0 + 1, y1 = y0 + 1, z1 = z0 + 1
  const u = fade(x - x0), v = fade(y - y0), w = fade(z - z0)
  const a0 = hash(x0, y0, z0), a1 = hash(x1, y0, z0), a2 = hash(x0, y1, z0), a3 = hash(x1, y1, z0)
  const b0 = hash(x0, y0, z1), b1 = hash(x1, y0, z1), b2 = hash(x0, y1, z1), b3 = hash(x1, y1, z1)
  const ya = a0 + (a1 - a0) * u, yb = a2 + (a3 - a2) * u, za = ya + (yb - ya) * v
  const yc = b0 + (b1 - b0) * u, yd = b2 + (b3 - b2) * u, zb = yc + (yd - yc) * v
  return za + (zb - za) * w
}
function fbm(x, y, z, octaves, rough) {
  let sum = 0, amp = 1, norm = 0, f = 1
  for (let o = 0; o < octaves; o++) { sum += amp * noise(x * f, y * f, z * f + o * 17.3); norm += amp; amp *= 0.35 + 0.3 * rough; f *= 2.03 }
  return sum / norm
}
const smooth01 = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))

// ---- the reaction-diffusion, run in time ----
// The original's Gray-Scott field (diffusion.js there), kept as a running state instead of grown once: each
// frame takes a few more steps from the last, so the islands grow, divide and settle in front of you. Pattern
// and its variety set feed and kill in place, so turning them reorganises the land over a second or two
// instead of starting it again; only a new seed or a new grid starts again.
const rnd32 = seed => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
// The spectrum the Pattern dial runs along, as the original's: dividing spots (0), worms (0.5), coral (1).
const rates = t => [0.0367 + (0.0545 - 0.0367) * t, 0.0649 + (0.062 - 0.0649) * t]

function rdNew(seed, nx, ny) {
  const size = nx * ny, rnd = rnd32(seed * 104729 + 7)
  const rd = { seed, nx, ny, size, u: new Float32Array(size).fill(1), v: new Float32Array(size), u2: new Float32Array(size), v2: new Float32Array(size),
    feed: new Float32Array(size), kill: new Float32Array(size), nb: new Int32Array(size * 8), max: 1, steps: 0, pending: 0, rates: '' }
  // Seeds: small squares of the second chemical, enough that the field fills fast.
  for (let s = 0; s < 6 + Math.round(size / 300); s++) {
    const cx = Math.floor(rnd() * nx), cy = Math.floor(rnd() * ny), r = 1 + Math.floor(rnd() * 3)
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const i = ((cy + dy + ny) % ny) * nx + ((cx + dx + nx) % nx)
      rd.u[i] = 0.5; rd.v[i] = 0.25 + rnd() * 0.1
    }
  }
  const offs = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) offs.forEach(([dx, dy], k) => { rd.nb[(y * nx + x) * 8 + k] = ((y + dy + ny) % ny) * nx + ((x + dx + nx) % nx) })
  return rd
}

// Feed and kill per cell: the Pattern dial, drifting across the sheet with its variety (a slow noise that wraps).
// The same land carried onto a grid of another size: each cell read from where it falls on the old grid, so the
// islands stay where they are, a little stretched or squeezed, and the reaction then settles them to its own
// width again: they divide or merge rather than starting over.
function rdResample(old, nx, ny) {
  const rd = rdNew(old.seed, nx, ny)
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    const fx = (x / nx) * old.nx, fy = (y / ny) * old.ny, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0
    const x1 = (x0 + 1) % old.nx, y1 = (y0 + 1) % old.ny, a = y0 * old.nx, b = y1 * old.nx, i = y * nx + x
    rd.u[i] = (old.u[a + x0] * (1 - tx) + old.u[a + x1] * tx) * (1 - ty) + (old.u[b + x0] * (1 - tx) + old.u[b + x1] * tx) * ty
    rd.v[i] = (old.v[a + x0] * (1 - tx) + old.v[a + x1] * tx) * (1 - ty) + (old.v[b + x0] * (1 - tx) + old.v[b + x1] * tx) * ty
  }
  rd.steps = old.steps; rd.max = old.max; rd.pending = old.pending
  return rd
}

function rdRates(rd, pattern, variety, phase = 0) {
  const key = pattern + '|' + variety + '|' + phase
  if (rd.rates === key) return false
  rd.rates = key
  for (let i = 0; i < rd.size; i++) {
    const x = i % rd.nx, y = (i - x) / rd.nx
    const drift = 0.5 + 0.5 * noise(Math.cos(2 * Math.PI * x / rd.nx) * 1.2 + 4.1, Math.sin(2 * Math.PI * x / rd.nx) * 1.2 + y / rd.ny * 3, rd.seed * 0.71 + phase)
    const [f, k] = rates(Math.max(-1.5, Math.min(3, pattern + variety * 1.6 * (drift - 0.5))))
    rd.feed[i] = f; rd.kill[i] = k
  }
  return true
}

function rdStep(rd, n) {
  const { size, nb, feed, kill } = rd
  let { u, v, u2, v2 } = rd
  for (let s = 0; s < n; s++) {
    for (let i = 0; i < size; i++) {
      const j = i * 8, ui = u[i], vi = v[i]
      const lu = 0.2 * (u[nb[j]] + u[nb[j + 1]] + u[nb[j + 2]] + u[nb[j + 3]]) + 0.05 * (u[nb[j + 4]] + u[nb[j + 5]] + u[nb[j + 6]] + u[nb[j + 7]]) - ui
      const lv = 0.2 * (v[nb[j]] + v[nb[j + 1]] + v[nb[j + 2]] + v[nb[j + 3]]) + 0.05 * (v[nb[j + 4]] + v[nb[j + 5]] + v[nb[j + 6]] + v[nb[j + 7]]) - vi
      const uvv = ui * vi * vi
      u2[i] = ui + lu - uvv + feed[i] * (1 - ui)
      v2[i] = vi + 0.5 * lv + uvv - (feed[i] + kill[i]) * vi
    }
    const tu = u; u = u2; u2 = tu
    const tv = v; v = v2; v2 = tv
  }
  Object.assign(rd, { u, v, u2, v2 })
  rd.steps += n
  // Read against its own peak, eased so the land does not flicker as the peak moves.
  let max = 1e-6
  for (let i = 0; i < size; i++) if (v[i] > max) max = v[i]
  // Never below a floor: a reaction that dies out reads as open sea, not as its last traces magnified.
  max = Math.max(0.05, max)
  rd.max = rd.steps === n ? max : rd.max + (max - rd.max) * 0.3
}

// A drop: a soft round splash of the reaction's chemicals at a cell, eased from its middle out, so the
// reaction heals round it and nothing jumps. Seeding starts new land there; washing clears it away.
function rdDrop(rd, cx, cy, r, wash) {
  const { nx, ny, u, v } = rd, R = Math.ceil(r * 2)
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    const g = Math.exp(-(dx * dx + dy * dy) / (r * r))
    if (g < 0.02) continue
    const i = (((Math.round(cy) + dy) % ny + ny) % ny) * nx + (((Math.round(cx) + dx) % nx + nx) % nx)
    if (wash) { v[i] *= 1 - g; u[i] += (1 - u[i]) * g }
    else { v[i] = Math.max(v[i], 0.3 * g); u[i] = Math.min(u[i], 1 - 0.5 * g) }
  }
}
// The field at a point in cell units, smoothly, wrapping, 0 to 1.
function rdSample(rd, x, y) {
  const { nx, ny, v } = rd
  x = ((x % nx) + nx) % nx; y = ((y % ny) + ny) % ny
  const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, x1 = (x0 + 1) % nx, y1 = (y0 + 1) % ny
  return Math.min(1, ((v[y0 * nx + x0] * (1 - fx) + v[y0 * nx + x1] * fx) * (1 - fy) + (v[y1 * nx + x0] * (1 - fx) + v[y1 * nx + x1] * fx) * fy) / rd.max)
}
// The field the land is read from, set by the drawing.
let RD = null

// ---- the picture: rows of land profiles over a field, drawn back to front ----
const W = 1200, H = 630, M = 60

// The land's value at a point: above 0 is land. Every input moves it continuously.
function fieldAt(x, y, d, clear) {
  const s = d.size / 300, p = d.place * 0.37, t = d.time * 0.25
  // The land is the reaction-diffusion field, read across the page through a warp as the original reads it,
  // with a little of the noise mixed in; Place pans across the field, which wraps, so it slides without a seam.
  const n = fbm(x * s + p, y * s * 0.8 - p * 0.6, t, 4, d.rough)
  const wv = d.warp * 0.12 * W
  const wx = x + wv * noise(x / 300 + 7.1, y / 300, t * 0.3 + 3), wy = y + wv * noise(x / 300 + 31.7, y / 300 + 7.3, t * 0.3 + 5)
  const v = RD ? rdSample(RD, wx / W * RD.nx + d.place * 0.9, wy / H * RD.ny) : 0.5
  const u = 0.8 * v + 0.2 * Math.min(1, Math.max(0, n * 2.2 + 0.5))
  const detail = 1.4 * (u - 0.5)
  const blob = noise(x * s * 0.28 + 31.7 + p * 0.3, y * s * 0.28 + 7.1, t * 0.4 + 5)
  // Strung: the land drawn to the crests of a slow field, so islands line up in chains as archipelagos do
  // along a ridge under the sea; 0 leaves them clustered. Both are smooth, so the blend is too.
  const crest = 0.5 - 3 * Math.abs(noise(x * s * 0.22 + 3.3 - p * 0.2, y * s * 0.36 + 51.9, t * 0.3 + 9))
  const big = blob + (crest - blob) * d.strung
  let f = 0.75 * detail + d.chains * 0.55 * big + (d.land - 0.5) * 0.9
  const e = Math.min(x - M, W - M - x, y - M, H - M - y) / 110
  f -= d.edges * 0.6 * (1 - smooth01(e))
  if (clear) f -= d.clearing * 0.9 * clear(x, y)
  return f
}

// The name's clearing: 1 inside a padded box round the words, easing to 0 beyond it.
function clearingOf(box) {
  if (!box) return null
  return (x, y) => {
    const dx = Math.max(box.x0 - x, 0, x - box.x1), dy = Math.max(box.y0 - y, 0, y - box.y1)
    return 1 - smooth01(Math.hypot(dx, dy) / 45)
  }
}

// Each row's runs of land and shallows, sampled across, their ends found where the field crosses.
function rowsOf(d, box) {
  // Rows count as the rebuild counts them: per 880 px of drawable height, so 165 is some 96 rows here.
  const R = Math.max(1, Math.round(d.rows * (H - 120) / 880)), gap = (H - 2 * M) / R, step = 3, clear = d.name ? clearingOf(box) : null
  const xs = []
  for (let x = M; x <= W - M; x += step) xs.push(x)
  // Shallows, as the rebuild makes them: a shelf rising from 0 a little out to sea to 1 at the coast,
  // carried out along the row and fading as it goes, so the strips reach further across than down.
  const Rr = 0.04 * d.shallows, ext = Math.max(1, Math.round(16 * d.shallows))
  const fs = []
  for (let r = 0; r < R; r++) fs.push(xs.map(x => fieldAt(x, M + (r + 0.5) * gap, d, clear)))
  // How far below each point the coast is, found where the field crosses 0 between rows, so it
  // moves continuously: the rows near an island's front edge rise less, and the island tapers to the sea.
  const DEEP = 12
  const rows = []
  for (let r = 0; r < R; r++) {
    const f = fs[r], down = f.map((v, i) => {
      let prev = v
      for (let j = 1; j <= DEEP; j++) {
        const nv = r + j < R ? fs[r + j][i] : -1
        if (nv <= 0) return (j - 1 + prev / (prev - nv)) * gap
        prev = nv
      }
      return DEEP * gap
    })
    let shelf = null
    if (Rr > 0) {
      const s0 = f.map(v => smooth01((v + Rr) / Rr))
      shelf = s0.map((_, i) => {
        let m = 0
        for (let j = Math.max(0, i - ext); j <= Math.min(s0.length - 1, i + ext); j++) m = Math.max(m, s0[j] * (1 - Math.abs(j - i) / (ext + 1)))
        return m
      })
    }
    rows.push({ y: M + (r + 0.5) * gap, gap, land: runs(xs, f, 0, down), shallow: shelf ? [0.02, 0.4, 0.75].map(t => runs(xs, shelf, t)) : [] })
  }
  rows.xs = xs
  return rows
}
function runs(xs, f, level, down) {
  const out = []
  let cur = null
  const cross = i => xs[i - 1] + (level - f[i - 1]) / (f[i] - f[i - 1]) * (xs[i] - xs[i - 1])
  for (let i = 0; i < xs.length; i++) {
    const on = f[i] > level
    if (on && !cur) cur = { pts: i ? [[cross(i), 0, 0]] : [[xs[0], f[0], down?.[0] ?? 0]] }
    if (on) cur.pts.push([xs[i], f[i], down?.[i] ?? 0])
    if (!on && cur) { cur.pts.push([cross(i), 0, 0]); out.push(cur); cur = null }
  }
  if (cur) out.push(cur)
  return out
}

const smoothBetween = (a, b, t) => smooth01((t - a) / (b - a))
// A profile [[x, h], ...] cut so it never rises or falls faster than s: each point no higher than its
// neighbour plus s times the distance, walked forward and back.
function capSlope(pts, s, get = p => p[1], put = (p, v) => { p[1] = v }) {
  for (let i = 1; i < pts.length; i++) put(pts[i], Math.min(get(pts[i]), get(pts[i - 1]) + s * (pts[i][0] - pts[i - 1][0])))
  for (let i = pts.length - 2; i >= 0; i--) put(pts[i], Math.min(get(pts[i]), get(pts[i + 1]) + s * (pts[i + 1][0] - pts[i][0])))
}

// One row's hills: each run of land a ridge whose summits come from a ridged noise and spread into
// tents no steeper than the slope, tapered at the coast; then terraced and split where it meets the sea.
// Also the row's heights read across the shared columns, for the clouds.
function hillsOf(d, row, r, xs, box) {
  // Heights as the original makes them (its section 4): a tall target, 16 rows times Height, times a relief
  // that lifts whole regions and sinks others; a quarter of it everywhere and the rest at rugged crests. It is
  // far taller than a hill stands: the slope and the coast carve it, so the widest land climbs highest and
  // the clouds gather there.
  const T = row.gap * d.height * 16, sp = 1 / (11 + 30 / d.size), pk = d.peaks
  // Relief, as the rebuild's: a slow field that makes whole regions taller or lower, so one massif
  // stands over the rest; then each height is eased under the room it has, above the sheet's top
  // margin and under the name, as the rebuild's tanh does.
  const room = Math.max(1, row.y - M - row.gap), under = box && row.y > box.foot ? Math.max(row.gap, row.y - box.foot - row.gap) : Infinity
  const n01 = n => Math.min(1, Math.max(0, 0.5 + 0.8 * n))
  const h = (v, px) => {
    const mu = Math.max(0.15, 1 + 1.6 * d.relief * (1.5 * n01(noise(px / 420 + d.place * 0.11, row.y / 420 + 4.4, d.time * 0.1 + 71)) - 0.75))
    const gam = n01(noise(px * sp + d.place * 0.37, row.y * sp * 1.3, d.time * 0.25 + 21)), pi = gam ** (1 + 2.5 * d.rugged)
    let e = T * mu * (0.25 - 0.2 * pk + (0.75 + 0.2 * pk) * pi ** (1 + 0.3 * pk))
    e = room * Math.tanh(e / room)
    if (Number.isFinite(under)) e = under * Math.tanh(e / under)
    return e * smooth01(Math.max(0, v) * 4)
  }
  const out = [], hs = new Float64Array(xs.length)
  for (const raw of row.land) {
    const a = raw.pts[0][0], b = raw.pts.at(-1)[0], vs = raw.pts.map(([, v]) => v), k = 2
    // Summits: the land's height times a ridged noise (1 - |n|) raised high, so it spikes at a few crests.
    const P = raw.pts.map(([px], i) => {
      let s = 0, n2 = 0
      for (let j = Math.max(0, i - k); j <= Math.min(vs.length - 1, i + k); j++) { s += vs[j]; n2++ }
      return h(s / n2, px)
    })
    // Each summit spreads into a tent no steeper than the slope (the envelope, both ways); the slope
    // wanders along the row, steep here and nearly flat there, as the rebuild's walks climb in uneven
    // stretches; it is a smooth noise, so it moves without jumps.
    const xs2 = raw.pts.map(p => p[0]), E = P.slice()
    // Some stretches climb not at all, as the original's walks rest a while (a share near 0.6 of Slope variety):
    // flats, then a climb again, so a big island steps up in plateaus.
    const sl = xs2.map(px => d.slope * (1 - 0.7 * d.variety * (0.5 + 0.5 * noise(px * 0.07, r * 0.9 + 3.3, d.time * 0.25 + 51)))
      * smoothBetween(-0.45 * d.variety, -0.25 * d.variety, noise(px * 0.05, r * 0.6 + 8.1, d.time * 0.25 + 57)))
    for (let i = 1; i < E.length; i++) E[i] = Math.max(E[i], E[i - 1] - sl[i] * (xs2[i] - xs2[i - 1]))
    for (let i = E.length - 2; i >= 0; i--) E[i] = Math.max(E[i], E[i + 1] - sl[i] * (xs2[i + 1] - xs2[i]))
    // And the climb from each coast is walked with the same slopes, both ways, as the original's is.
    const up = new Float64Array(xs2.length), down = new Float64Array(xs2.length)
    for (let i = 1; i < xs2.length; i++) up[i] = up[i - 1] + sl[i] * (xs2[i] - xs2[i - 1])
    for (let i = xs2.length - 2; i >= 0; i--) down[i] = down[i + 1] + sl[i] * (xs2[i + 1] - xs2[i])
    const all = xs2.map((px, i) => [px, Math.min(E[i], up[i], down[i], d.taper * raw.pts[i][2])])
    // Soft: the tops eased a little, so a summit rounds off rather than ending in a needle.
    for (let pass = 0; pass < 2 && d.soft > 0; pass++) {
      const v0 = all.map(p => p[1])
      for (let i = 1; i < all.length - 1; i++) all[i][1] = v0[i] + d.soft * ((v0[i - 1] + v0[i] + v0[i + 1]) / 3 - v0[i])
    }
    // Terraces, as the rebuild steps its heights: each step a shelf eased into the next, so heights
    // stay continuous in every dial while the slopes break into ledges.
    if (d.terraces > 0) {
      const tau = row.gap * 2
      for (const p of all) { const q = p[1] / tau, kk = Math.floor(q); p[1] += d.terraces * (tau * (kk + smooth01(q - kk)) - p[1]) }
    }
    // The slope is a maximum angle, and it holds last: after the taper, the soft tops and the terraces, the
    // skyline is walked both ways and cut wherever it climbs faster than the Slope dial allows.
    capSlope(all, d.slope)
    // The heights on the shared columns (the run's own points sit on them, but for its two ends).
    for (const [px, v] of all) { const i = Math.round((px - xs[0]) / (xs[1] - xs[0])); if (i >= 0 && i < hs.length && Math.abs(xs[i] - px) < 0.01) hs[i] = Math.max(hs[i], v) }
    // Split where the profile meets the sea, so each hill takes a colour of its own.
    let cur = null
    for (const p of all) {
      if (p[1] > 0.25) { if (!cur) out.push(cur = []); cur.push(p) } else if (cur) { cur.push(p); cur = null }
    }
  }
  return { hills: out.filter(pts => pts.length >= 2 && Math.max(...pts.map(p => p[1])) >= row.gap * 1.2), h: hs }
}

// The clouds, as the rebuild makes them (its sections 8.2, 8.3 and 8.6, without the spread over the
// sky): a cap where the land is highest and where the wind climbs it, softened, then banners and lee
// waves carried downwind; every step smooth, so the clouds drift and grow as the land moves.
function cloudsOf(d, rows, profiles) {
  const xs = rows.xs, R = rows.length, N = xs.length, step = xs[1] - xs[0], g = rows[0].gap
  let hmax = 1
  for (const p of profiles) for (const v of p.h) if (v > hmax) hmax = v
  const Hn = (r, i) => (r < 0 || r >= R || i < 0 || i >= N ? 0 : profiles[r].h[i] / hmax)
  const al = d.windDir * Math.PI / 180, wx = Math.cos(al), wy = Math.sin(al), s = d.wind
  const ell = 1 - 0.85 * d.clouds
  const blur = (row, rad) => row.map((_, i) => {
    let sum = 0, n = 0
    for (let k = Math.max(0, i - rad); k <= Math.min(N - 1, i + rad); k++) { sum += row[k]; n++ }
    return sum / n
  })
  let made = rows.map((_, r) => blur(Array.from({ length: N }, (_, i) => {
    const hn = Hn(r, i), cap = smoothBetween(ell, ell + 0.2, hn)
    if (s <= 0 || hn <= 0) return cap
    const gx = (Hn(r, i + 1) - Hn(r, i - 1)) / (2 * step), gy = (Hn(r + 1, i) - Hn(r - 1, i)) / (2 * g)
    const up = (wx * gx + wy * gy) * 3 * g
    return Math.max(cap, 0.8 * Math.min(1, s) * smoothBetween(0, 0.4, up) * smoothBetween(0.5 * ell, ell, hn))
  }), Math.max(1, Math.round(1.2 * g / step))))
  const soft = made.map((row, r) => row.map((v, i) => 0.25 * made[Math.max(0, r - 1)][i] + 0.5 * v + 0.25 * made[Math.min(R - 1, r + 1)][i]))
  const rho = 8 * g * s * d.cloudSize, Lam = 3 * g * d.cloudSize
  const P = soft.map((row, r) => row.map((v, i) => {
    let lv = v
    if (s > 0) for (let t = 1; t <= 18; t++) {
      const dist = t / 18 * rho, rf = r - wy * dist / g, f = i - wx * dist / step
      if (f < 0 || f > N - 1 || rf < 0 || rf > R - 1) continue
      const r0 = Math.floor(rf), i0 = Math.floor(f), r1 = Math.min(R - 1, r0 + 1), i1 = Math.min(N - 1, i0 + 1), tr = rf - r0, ti = f - i0
      const src = (soft[r0][i0] * (1 - ti) + soft[r0][i1] * ti) * (1 - tr) + (soft[r1][i0] * (1 - ti) + soft[r1][i1] * ti) * tr
      if (!(src > 0)) continue
      const fade = Math.exp(-dist / (0.6 * rho)), cs = Math.cos(2 * Math.PI * dist / Lam)
      const banner = smoothBetween(0.7 * Lam, 0, dist)
      const crest = dist > 0.5 * Lam ? smoothBetween(0.55, 1, cs) * smoothBetween(0.2, 1, s) : 0
      lv = Math.max(lv, src * fade * Math.max(banner, 0.9 * crest))
    }
    return lv
  }))
  const p = Math.min(1, Math.max(0, d.fromPeaks))
  made = P.map(row => blur(row.map(v => (0.5 + 0.5 * p) * v), Math.max(1, Math.round(0.8 * g / step))))
  return { made, lift: ell * hmax * (0.3 + 0.7 * p) }
}

// The clouds' colour, the same on every look and every page.
const CLOUD = '#f4f1ea'
const LOOK_ONLY = ['look', 'cycle', 'lineWeight', 'swell', 'bands', 'sweep', 'morph', 'cut', 'sweepSeconds', 'play', 'speed']
// ---- painting ----
// ink: the page's own ink, for what stands against the page (the name, the clouds' edges). There is no
// ground: the picture is transparent where there is no land or water.
function paintPicture(ctx, d, look, rows, box, { x, y, k }, ink) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(k, k)
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip()
  ctx.lineJoin = 'round'
  const lw = d.lineWeight, B = Math.round(d.bands)
  // First every row's hills, and its heights read across the shared columns, since the clouds
  // need the land of the whole picture before any row is painted.
  // Kept with the rows while no dial that shapes them moves, so a sweep or a new look only repaints.
  const xs = rows.xs, key = Object.keys(d).filter(k => !LOOK_ONLY.includes(k)).map(k => d[k]).join('|')
  if (rows.shaped?.key !== key) {
    const profiles = rows.map((row, r) => hillsOf(d, row, r, xs, box))
    rows.shaped = { key, profiles, clouds: d.clouds > 0 ? cloudsOf(d, rows, profiles) : null }
  }
  const { profiles, clouds } = rows.shaped
  rows.forEach((row, r) => {
    // Shallows: three depths of thin strips along the row, each as high as the shelf under it, the
    // nearest the coast palest and on top; inked thinly, as the rebuild's are.
    if (d.swell) {
      const cols = shallowsOf(look)
      row.shallow.forEach((rs, depth) => {
        for (const run of rs) {
          ctx.beginPath()
          ctx.moveTo(run.pts[0][0], row.y)
          for (const [px, v] of run.pts) ctx.lineTo(px, row.y - row.gap * (0.3 + 0.35 * Math.max(0, v)))
          ctx.lineTo(run.pts.at(-1)[0], row.y)
          ctx.closePath()
          ctx.fillStyle = cols[depth]; ctx.fill()
          if (lw > 0) { ctx.strokeStyle = look.ink; ctx.lineWidth = 0.5 * lw; ctx.stroke() }
        }
      })
    }
    for (const pts of profiles[r].hills) {
      const top = Math.max(...pts.map(p => p[1]))
      // A hill's colour is read at its summit, so when two hills part or meet, the taller keeps its colour.
      const a = pts[0][0], b = pts.at(-1)[0], cx = pts.reduce((m, p) => (p[1] > m[1] ? p : m))[0]
      for (let band = 0; band < B; band++) {
        const drop = band * row.gap * 2
        if (band && top - drop < row.gap * 0.8) break
        ctx.beginPath()
        ctx.moveTo(a, row.y)
        for (const [px, v] of pts) ctx.lineTo(px, row.y - Math.max(0, v - drop))
        ctx.lineTo(b, row.y)
        ctx.closePath()
        ctx.fillStyle = pick(look, noise(cx * 0.012 + band * 7.3, r * 0.83, 4.4 + band))
        ctx.fill()
        // Only the skyline is inked, never the foot: a line along the base would hatch the island dark.
        if (lw > 0) {
          ctx.beginPath()
          let on = false
          for (const [px, v] of pts) {
            const yv = row.y - Math.max(0, v - drop)
            if (v - drop > 0) { on ? ctx.lineTo(px, yv) : ctx.moveTo(px, yv); on = true } else on = false
          }
          ctx.strokeStyle = look.ink; ctx.lineWidth = lw; ctx.stroke()
        }
      }
      // Foothills, as the rebuild draws them: small rounded mounds in another colour inside the hill, where a
      // finer noise rises; each no higher than the hill over it, so it reads as a lower hill in front.
      if (d.foothills > 0) {
        const fp = 1 / 9, fh = pts.map(([px, v]) => {
          const q = noise(px * fp + d.place * 0.37, row.y * fp * 1.7, d.time * 0.25 + 41)
          return Math.min(v - 0.6, top * 0.7 * Math.pow(smooth01((q - 0.35 + 0.25 * d.foothills) / 0.35), 0.5))
        })
        // Their sides climb no faster than a hill's, so a mound swells out of the slope, never a wall.
        for (let i = 1; i < fh.length; i++) fh[i] = Math.min(fh[i], fh[i - 1] + d.slope * (pts[i][0] - pts[i - 1][0]))
        for (let i = fh.length - 2; i >= 0; i--) fh[i] = Math.min(fh[i], fh[i + 1] + d.slope * (pts[i + 1][0] - pts[i][0]))
        let s = -1
        for (let i = 0; i <= pts.length; i++) {
          const on = i < pts.length && fh[i] > 0.5
          if (on && s < 0) s = i
          if (!on && s >= 0) {
            const e = i - 1, part = fh.slice(s, e + 1), most = Math.max(...part)
            if (e - s >= 2 && most > row.gap * 0.9) {
              ctx.beginPath()
              ctx.moveTo(pts[s][0], row.y)
              for (let j = s; j <= e; j++) ctx.lineTo(pts[j][0], row.y - Math.max(0, fh[j]))
              ctx.lineTo(pts[e][0], row.y)
              ctx.closePath()
              ctx.fillStyle = pick(look, noise(pts[s + part.indexOf(most)][0] * 0.012 + 19.1, r * 0.83, 9.4))
              ctx.fill()
              if (lw > 0) { ctx.strokeStyle = look.ink; ctx.lineWidth = lw; ctx.stroke() }
            }
            s = -1
          }
        }
      }
    }
    // Clouds, as the rebuild draws them (its section 8.5): cloud white whatever the page, floating at the height of the
    // tallest land above this row's line, their tops stepped and lifted most at their hearts; each row's
    // clouds after its land, so the rows in front cover them.
    if (clouds) {
      const g = row.gap, cs = 0.9 * g, base = row.y - 0.55 * g - Math.min(clouds.lift, Math.max(0, row.y - M - 2 * g))
      for (const run of runs(xs, clouds.made[r], 0.05)) {
        if (run.pts.length < 4) continue
        const xa = run.pts[0][0], xb = run.pts.at(-1)[0], most = Math.max(...run.pts.map(p => p[1])), kb = 0.9 / Math.max(0.1, d.cloudSize)
        ctx.beginPath()
        ctx.moveTo(xa, base)
        for (const [px, m] of run.pts) {
          const along = 1 - Math.abs(2 * (px - xa) / Math.max(1, xb - xa) - 1) ** 2.5
          const cw = smooth01(Math.min(Math.max(0, m) / most, along))
          const lift = d.tips + (d.heart - d.tips) * cw
          const raw = Math.sqrt(most) * lift * g * (0.9 + 0.9 * (0.5 + 0.5 * noise(px * 0.01 * kb + d.place * 0.37, row.y * 0.01 * kb, d.time * 0.25 + 61)))
          const n = Math.floor(raw / cs)
          ctx.lineTo(px, base - cs * (n + smoothBetween(0.05, 1, raw / cs - n)) - 0.15 * g)
        }
        ctx.lineTo(xb, base)
        ctx.closePath()
        // A cloud is white on any page: a light page or a dark one, it reads as cloud, never as a hole.
        ctx.fillStyle = CLOUD
        ctx.fill()
        if (lw > 0) { ctx.strokeStyle = look.ink; ctx.lineWidth = 0.6 * lw; ctx.stroke() }
      }
    }
  })
  if (d.name && box) {
    ctx.fillStyle = ink
    ctx.font = box.font
    ctx.textAlign = 'center'
    ctx.textBaseline = 'alphabetic'
    ctx.letterSpacing = `${box.spacing}px`
    ctx.fillText(box.text, W / 2 + box.spacing / 2, box.base)
    ctx.letterSpacing = '0px'
  }
  ctx.restore()
}

// Where the name stands, measured once for its clearing and its painting.
function nameBox(ctx, d) {
  if (!d.name) return null
  const px = Math.round(H * 0.125), spacing = Math.round(px * 0.54), text = 'ARCHIPELAGO'
  const font = `${d.italic === false ? '' : 'italic '}400 ${px}px Georgia, "Times New Roman", serif`
  ctx.save(); ctx.font = font; ctx.letterSpacing = `${spacing}px`
  const w = ctx.measureText(text).width
  ctx.restore()
  const base = H / 2 + px * 0.35
  // The clearing runs the sheet's whole width, as the oracle's does: land above the name and below it. It sits
  // lower than the words by Clearing lower (in the name's heights): the land below rises into the name, its
  // peaks and clouds standing up over it, while the land above rises away from it.
  const down = (d.clearingDown ?? 0) * px
  return { text, font, spacing, base, foot: base + px * 0.1, x0: Math.min(M, W / 2 - w / 2), x1: Math.max(W - M, W / 2 + w / 2), y0: base - px * 0.75 + down, y1: base + px * 0.1 + down }
}

// ---- the panel: a flat list of dials at the left ----
function paintPanel(ctx, d, height, scroll, c, hits) {
  const width = 260, pad = 16
  ctx.save()
  ctx.fillStyle = c.panel; ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = c.line; ctx.fillRect(width - 1, 0, 1, height)
  ctx.beginPath(); ctx.rect(0, 0, width - 1, height); ctx.clip()
  ctx.translate(0, -scroll)
  ctx.textBaseline = 'middle'
  ctx.fillStyle = c.text; ctx.font = '600 15px system-ui, sans-serif'
  ctx.fillText('Ridges, smooth', pad, 26)
  let y = 48
  for (const dial of DIALS) {
    if (dial.head) {
      ctx.fillStyle = c.muted; ctx.font = '600 11px system-ui, sans-serif'
      ctx.fillText(dial.head.toUpperCase().split('').join(' '), pad, y + 14)
      y += 30; continue
    }
    if (dial.kind === 'looks') {
      LOOKS.forEach((l, i) => {
        const x0 = pad + (i % 3) * 76, y0 = y + Math.floor(i / 3) * 40
        l.land.forEach((col, j) => { ctx.fillStyle = col; ctx.fillRect(x0 + 4 + j * (62 / l.land.length), y0 + 4, 62 / l.land.length, 10) })
        if (d.look === l.key) { ctx.fillStyle = c.accent; ctx.fillRect(x0, y0 + 20, 70, 2) }
        ctx.fillStyle = d.look === l.key ? c.text : c.muted; ctx.font = '11px system-ui, sans-serif'
        ctx.fillText(fit(ctx, l.name, 58), x0, y0 + 30)
        // The box beside the name: whether this look is one the cut, morph and sweep come round to.
        const on = (d.cycle ?? []).includes(l.key)
        ctx.strokeStyle = on ? c.accent : c.muted; ctx.lineWidth = 1; ctx.strokeRect(x0 + 61.5, y0 + 25.5, 8, 8)
        if (on) { ctx.fillStyle = c.accent; ctx.fillRect(x0 + 63, y0 + 27, 5, 5) }
        hits.push({ x0: x0 + 58, x1: x0 + 72, y0: y0 + 22, y1: y0 + 37, act: v => {
          const now = v.cycle ?? []
          v.cycle = now.includes(l.key) ? now.filter(k => k !== l.key) : LOOKS.map(x => x.key).filter(k => k === l.key || now.includes(k))
        } })
        hits.push({ x0, x1: x0 + 70, y0, y1: y0 + 36, act: v => { v.look = l.key } })
      })
      y += Math.ceil(LOOKS.length / 3) * 40 + 4; continue
    }
    if (dial.kind === 'setups') {
      // Save, then the setups on the map, newest last, each loading with a click.
      ctx.fillStyle = c.accent; ctx.fillRect(pad, y + 4, 100, 22)
      ctx.fillStyle = '#ffffff'; ctx.font = '600 12px system-ui, sans-serif'; ctx.fillText('Save setup', pad + 14, y + 15)
      hits.push({ x0: pad, x1: pad + 100, y0: y + 4, y1: y + 26, save: true })
      if (SETUPS.note) { ctx.fillStyle = c.muted; ctx.font = '11px system-ui, sans-serif'; ctx.fillText(fit(ctx, SETUPS.note, width - pad * 2 - 110), pad + 110, y + 15) }
      y += 32
      for (const s of SETUPS) {
        ctx.fillStyle = c.text; ctx.font = '12px system-ui, sans-serif'; ctx.fillText(fit(ctx, s.title, width - pad * 2), pad, y + 10)
        hits.push({ x0: pad, x1: width - pad, y0: y, y1: y + 20, load: s })
        y += 22
      }
      continue
    }
    if (dial.kind === 'check') {
      ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.strokeRect(pad + 0.5, y + 7.5, 12, 12)
      if (d[dial.key]) { ctx.fillStyle = c.accent; ctx.fillRect(pad + 3, y + 10, 7, 7) }
      ctx.fillStyle = c.text; ctx.font = '13px system-ui, sans-serif'; ctx.fillText(dial.label, pad + 20, y + 14)
      hits.push({ x0: pad, x1: width - pad, y0: y + 2, y1: y + 26, act: v => { v[dial.key] = !v[dial.key] } })
      y += 28; continue
    }
    const x0 = pad, x1 = width - pad, v = d[dial.key], t = (v - dial.min) / (dial.max - dial.min)
    ctx.fillStyle = c.text; ctx.font = '13px system-ui, sans-serif'; ctx.fillText(dial.label, x0, y + 12)
    ctx.fillStyle = c.muted; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'right'
    ctx.fillText(String(Math.abs(v) >= 10 ? Math.round(v) : +v.toFixed(2)), x1, y + 12); ctx.textAlign = 'left'
    const ty = y + 30
    ctx.fillStyle = c.line; ctx.fillRect(x0, ty - 1.5, x1 - x0, 3)
    ctx.fillStyle = c.accent; ctx.fillRect(x0, ty - 1.5, (x1 - x0) * t, 3)
    ctx.beginPath(); ctx.arc(x0 + (x1 - x0) * t, ty, 7, 0, 2 * Math.PI); ctx.fill()
    hits.push({ x0: x0 - 8, x1: x1 + 8, y0: ty - 12, y1: ty + 12, dial, track: [x0, x1] })
    y += 44
  }
  ctx.restore()
  return y + pad
}
function fit(ctx, text, room) {
  if (ctx.measureText(text).width <= room) return text
  while (text.length > 1 && ctx.measureText(text + '…').width > room) text = text.slice(0, -1)
  return text + '…'
}
const snap = (dial, v) => {
  const s = dial.min + Math.round((v - dial.min) / dial.step) * dial.step
  return +Math.max(dial.min, Math.min(dial.max, s)).toFixed(String(dial.step).split('.')[1]?.length ?? 0)
}

// ---- the drawing ----
export default function draw({ canvas, theme, size, on, cursor, answer, change }) {
  const ctx = canvas.getContext('2d')
  const d = { ...START }
  const c = { panel: theme?.inner ?? '#1d1d1b', line: theme?.line ?? '#3a3a36', text: theme?.text ?? '#e7e4e0', muted: theme?.muted ?? '#9a978f', accent: '#3198e8' }
  const around = theme?.dark === false ? '#f6f5f2' : '#161614'
  // The looks carry no ground: the picture is the land and water alone, on whatever the page is, and what
  // stands against the page (the name, the clouds' edges, the sweep's line) takes the page's own ink.
  const ink = theme?.dark === false ? '#1d1d1b' : '#ece8e0'
  let hits = [], scroll = 0, tall = 0, drag = null, timer = 0, last = Date.now(), area = null
  const t0 = Date.now()

  // The land is made again only when a dial that shapes it moves: a look or a sweep only repaints it.
  const SHAPES = ['place', 'pattern', 'mixing', 'scale', 'seed', 'warp', 'land', 'size', 'chains', 'strung', 'rough', 'edges', 'rows', 'shallows', 'name', 'italic', 'clearing', 'clearingDown', 'time']
  let made = null, rd = null, phase = 0, drops = 0
  // The reaction-diffusion: started for the seed and grid, then stepped on each frame while it has steps to
  // take (growing at first, settling after a Pattern change) or while Play runs.
  // A finer grid takes longer a step: as many steps a frame as keep a frame near 20 ms of reaction.
  const per = r => Math.min(1, 4416 / r.size)
  const evolving = () => d.patternSwing > 0 || d.scaleSwing > 0
  const moving = () => d.disturb > 0 || d.drift > 0 || evolving()
  // Pattern and Scale as they are now: each its dial, swung on its own period while Evolve is on.
  let since = 0
  const swing = (v, amp, period, lo, hi) => Math.max(lo, Math.min(hi, v + amp * Math.sin(2 * Math.PI * since / Math.max(1, period))))
  const patternNow = () => swing(d.pattern, d.patternSwing, d.patternPeriod, -1.5, 3)
  const scaleNow = () => swing(d.scale, d.scaleSwing, d.scalePeriod, 0, 2)
  function ensureRD() {
    const nx = Math.round(40 + scaleNow() * 70), ny = Math.round(nx * H / W)
    if (!rd || rd.seed !== d.seed) {
      rd = rdNew(d.seed, nx, ny); rdRates(rd, patternNow(), d.mixing); rdStep(rd, Math.round(600 * per(rd))); rd.pending = 1900
    } else if (rd.nx !== nx) {
      // A new Scale keeps the land and lets it settle, rather than growing it again from seeds.
      rd = rdResample(rd, nx, ny); rdRates(rd, patternNow(), d.mixing, phase)
      if (!evolving()) rd.pending = Math.max(rd.pending, 800)
    } else if (rdRates(rd, patternNow(), d.mixing, phase) && !d.drift && !evolving()) rd.pending = Math.max(rd.pending, 1500)
    RD = rd
  }
  function picture() {
    ensureRD()
    const key = SHAPES.map(k => d[k]).join('|') + '|' + rd.steps
    if (made?.key === key) return made
    const box = nameBox(ctx, d)
    made = { key, box, rows: rowsOf(d, box) }
    return made
  }
  // Each look painted once into a picture of its own on transparent, kept until anything but the
  // turning of the looks changes; a cut or a sweep frame then only draws pictures, which costs next to nothing.
  const TURNING = ['look', 'sweep', 'morph', 'cut', 'sweepSeconds', 'play', 'speed']
  let shots = { key: '', map: new Map() }
  function painted(key) {
    const { dpr = 1 } = size, p = picture()
    const k2 = [p.key, d.look, area.k, dpr, ...Object.keys(d).filter(n => !TURNING.includes(n) && !SHAPES.includes(n)).map(n => d[n])].join('|')
    if (shots.key !== k2) shots = { key: k2, map: new Map() }
    let shot = shots.map.get(key)
    if (!shot) {
      shot = new OffscreenCanvas(Math.max(1, Math.round(W * area.k * dpr)), Math.max(1, Math.round(H * area.k * dpr)))
      const cx = shot.getContext('2d')
      cx.setTransform(dpr, 0, 0, dpr, 0, 0)
      paintPicture(cx, d, lookOf(key), p.rows, p.box, { x: 0, y: 0, k: area.k }, ink)
      shots.map.set(key, shot)
    }
    return shot
  }
  function frame() {
    const { width, height, dpr = 1 } = size
    if (canvas.width !== Math.round(width * dpr)) canvas.width = Math.round(width * dpr)
    if (canvas.height !== Math.round(height * dpr)) canvas.height = Math.round(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = around; ctx.fillRect(0, 0, width, height)
    const roomW = width - 260 - 40, roomH = height - 40
    const k = Math.max(0.01, Math.min(roomW / W, roomH / H, 1))
    area = { x: 260 + 20 + (roomW - W * k) / 2, y: 20 + (roomH - H * k) / 2, k }
    const p = picture()
    // The order the looks come round in: this one first, then the rest.
    // Only the ticked looks when any are, the chosen one first if it is among them; else every look.
    const ticked = (d.cycle ?? []).filter(k2 => LOOKS.some(l => l.key === k2)), pool = ticked.length ? ticked : LOOKS.map(l => l.key)
    const order = !ticked.length || pool.includes(d.look) ? [d.look, ...pool.filter(k2 => k2 !== d.look)] : pool, per = d.sweepSeconds * 1000
    if (!d.sweep && !d.cut && !d.morph) ctx.drawImage(painted(d.look), area.x, area.y, W * area.k, H * area.k)
    // Morph: each look held, then eased into the next. The land is the same shape in every look, so laying the
    // next picture over this one, more opaque as it goes, moves every colour smoothly to its next colour.
    else if (!d.sweep && d.morph) {
      const at = (Date.now() - t0) % (order.length * per), i = Math.floor(at / per), u = smooth01(((at - i * per) / per - 0.4) / 0.6)
      const w = W * area.k, h = H * area.k
      ctx.drawImage(painted(order[i]), area.x, area.y, w, h)
      if (u > 0) { ctx.globalAlpha = u; ctx.drawImage(painted(order[(i + 1) % order.length]), area.x, area.y, w, h); ctx.globalAlpha = 1 }
    }
    // Cut: straight from one look to the next, no line, each held as long as Seconds a look.
    else if (!d.sweep) ctx.drawImage(painted(order[Math.floor((Date.now() - t0) / per) % order.length]), area.x, area.y, W * area.k, H * area.k)
    else {
      // The sweep: this look, then the next behind a line crossing down or across, turn about.
      const at = (Date.now() - t0) % (order.length * per)
      const i = Math.floor(at / per), u = smooth01(((at - i * per) / per - 0.55) / 0.45)
      const next = lookOf(order[(i + 1) % order.length]), down = i % 2 === 0, w = W * area.k, h = H * area.k
      ctx.drawImage(painted(order[i]), area.x, area.y, w, h)
      if (u > 0) {
        const reach = (down ? h : w) * u
        ctx.save(); ctx.beginPath()
        down ? ctx.rect(area.x, area.y, w, reach) : ctx.rect(area.x, area.y, reach, h)
        ctx.clip(); ctx.drawImage(painted(next.key), area.x, area.y, w, h); ctx.restore()
        if (u < 1) {
          ctx.fillStyle = ink
          down ? ctx.fillRect(area.x, area.y + reach - 1, w, 2) : ctx.fillRect(area.x + reach - 1, area.y, 2, h)
        }
      }
    }
    hits = []
    tall = paintPanel(ctx, d, height, scroll, c, hits)
    if (tall > height) { ctx.fillStyle = c.muted; ctx.fillRect(256, (scroll / tall) * height, 3, (height / tall) * height) }
  }
  // One frame at a time, never queued behind another, and after each a rest as long as it took:
  // where the drawing shares the page's thread, the page always keeps half of it.
  let queued = false, took = 0, cutTimer = 0
  function changed() {
    if (queued) return
    queued = true
    timer = setTimeout(loop, Math.max(16, took))
  }
  function loop() {
    queued = false
    const now = Date.now(), dt = Math.min(0.1, (now - last) / 1000)
    last = now
    if (d.play) d.time = +((d.time + dt * d.speed * 4) % 50).toFixed(3)
    ensureRD()
    if (rd.pending > 0) { const k = Math.min(rd.pending, Math.max(10, Math.round(120 * per(rd)))); rdStep(rd, k); rd.pending -= k }
    else if (d.play || moving()) {
      // Disturbed: the pattern's map drifts, drops land at the rate asked, and the reaction runs on to heal them.
      phase += dt * d.drift * 0.5
      if (evolving()) since += dt
      drops += dt * d.disturb
      for (; drops >= 1; drops--) rdDrop(rd, Math.random() * rd.nx, Math.random() * rd.ny, d.dropSize, Math.random() < d.dropMix)
      rdStep(rd, Math.max(1, Math.round(Math.max(d.speed, 0.5) * 80 * per(rd))))
    }
    frame()
    took = Date.now() - now
    if (d.play || moving() || d.sweep || (d.morph && !d.sweep) || rd.pending > 0) changed()
    // Cutting alone needs a frame only when the look changes: wait for the next cut, not every tick.
    if (d.cut && !d.sweep && !d.morph && !cutTimer) { const per = d.sweepSeconds * 1000; cutTimer = setTimeout(() => { cutTimer = 0; changed() }, per - ((Date.now() - t0) % per) + 5) }
  }
  // Setups kept on the map: one local.smooth_setup item each, its title the name, its setup every dial.
  // Every dial is kept, the running ones too (Play, the cut, the morph, the sweep), so a setup plays as it was saved.
  function heard() {
    SETUPS.length = 0
    for (const it of answer?.items ?? []) if (it.type === 'local.smooth_setup' && it.fields?.setup) SETUPS.push({ id: it.id, title: it.title, setup: it.fields.setup })
  }
  heard()
  async function save() {
    if (!change) { SETUPS.note = 'Saving needs the map'; return changed() }
    const setup = { ...d, cycle: [...(d.cycle ?? [])] }
    const at = new Date(), title = 'Setup ' + at.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) + ' ' + at.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
    SETUPS.note = 'Saving…'; changed()
    const done = await change([{ op: 'create', type: 'local.smooth_setup', title, props: { setup } }], 'Saved a Ridges, smooth setup')
    SETUPS.note = done?.error ? String(done.error) : done?.status === 'proposed' ? 'Waits for approval' : 'Saved ' + title
    if (!done?.error && done?.status !== 'proposed') { SETUPS.push({ id: 'new', title, setup }) }
    changed()
  }
  function load(s) { Object.assign(d, START, s.setup, { cycle: [...(s.setup.cycle ?? [])] }); SETUPS.note = 'Loaded ' + s.title }
  const hitAt = (x, y) => (x < 260 ? hits.find(h => x >= h.x0 && x <= h.x1 && y + scroll >= h.y0 && y + scroll <= h.y1) : undefined)
  const set = (h, x) => { d[h.dial.key] = snap(h.dial, h.dial.min + Math.max(0, Math.min(1, (x - h.track[0]) / (h.track[1] - h.track[0]))) * (h.dial.max - h.dial.min)) }

  on?.('pointerdown', e => {
    const h = hitAt(e.x, e.y)
    if (!h) return
    if (h.track) { drag = h; set(h, e.x) } else if (h.save) save(); else if (h.load) load(h.load); else h.act(d)
    changed()
  })
  on?.('pointermove', e => {
    if (drag) { set(drag, e.x); changed(); return }
    cursor?.(hitAt(e.x, e.y) ? 'pointer' : 'default')
  })
  on?.('pointerup', () => { drag = null })
  on?.('wheel', e => {
    if (e.x >= 260) return
    scroll = Math.max(0, Math.min(scroll + e.deltaY, tall - size.height))
    changed()
  })
  on?.('resize', changed)
  // The map changed: nothing here reads it, but listening keeps the page from starting the drawing again.
  on?.('answer', next => { answer = next; heard(); changed() })
  last = Date.now()
  loop()
}
