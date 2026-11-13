// Colour, as section 6 of the spec: OKLab, water, Richness, the deep and its
// shallows, the land colour of a shape, and which palette each archipelago takes.
import { PALETTES } from './palettes.js'
import './charts.js'

const lin = v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)

export function lab(hex) {
  const n = parseInt(hex.slice(1), 16)
  const r = lin((n >> 16 & 255) / 255), g = lin((n >> 8 & 255) / 255), b = lin((n & 255) / 255)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

function linear(L, a, b) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
}

export function hex(L, a, b) {
  return '#' + linear(L, a, b).map(v => {
    v = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055
    return Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')
  }).join('')
}

const inGamut = (L, a, b) => linear(L, a, b).every(v => v >= -0.0005 && v <= 1.0005)

export function isWater([, a, b]) {
  if (b < -0.03 && a < 0.03) return true
  const hue = Math.atan2(b, a) * 180 / Math.PI
  return Math.hypot(a, b) > 0.05 && (hue >= 175 || hue <= -95)
}

import { clamp } from './random.js'

// 6.3: a palette after Richness r (a copy; paper, ink, weights and accents kept).
export function enrich(p, r) {
  if (!(r > 0)) return p
  let kc = 1 + 0.4 * r, ks = 1 + 0.25 * r, C = 0.11 + 0.04 * r, lift = 0
  const c = 1 + 0.18 * r
  if (p.boost) { kc *= p.boost.chroma; ks *= p.boost.sea; lift += p.boost.lift; C *= p.boost.chroma }
  const labs = p.colours.map(lab)
  const w = p.weights ?? p.colours.map(() => 1)
  let sw = 0, sl = 0
  labs.forEach(([L], i) => { sl += L * w[i]; sw += w[i] })
  const mid = sl / sw
  const one = ([L, a, b], k, sp) => {
    const L2 = clamp(mid + (L - mid) * sp + (sp > 1 ? lift : 0), 0.12, 0.95)
    const C0 = Math.hypot(a, b)
    let f = 1 + (k - 1) * (1 - clamp((L2 - 0.72) / 0.2, 0, 1))
    if (C0 * f > C) f = Math.max(1, C / Math.max(C0, 1e-6))
    while (f > 1 && !inGamut(L2, a * f, b * f)) f -= 0.02
    return hex(L2, a * Math.max(f, 1), b * Math.max(f, 1))
  }
  return { ...p, colours: labs.map(x => one(x, kc, c)), water: p.water && p.water.map(h => one(lab(h), ks, 1)) }
}

// 6.4: the deep and three shallows of a palette (after Richness).
export function waters(p) {
  const blues = (p.water ?? p.colours.filter(h => isWater(lab(h)))).map(lab).sort((x, y) => x[0] - y[0])
  let base = blues[0]
  if (!base) {
    let best = -Infinity
    for (const h of p.colours) {
      const [L, a, b] = lab(h)
      const s = -2 * b - 2 * Math.max(0, a) + Math.min(L, 0.7) - 0.5 * Math.abs(a + 0.03)
      if (s > best) { best = s; base = [L, a, b] }
    }
  }
  const ha = Math.min(base[1], 0), hb = Math.min(base[2], -0.05)
  const from = blues.length > 3 ? blues.slice(1) : blues
  const n = from.length
  const shallow = [0.52, 0.66, 0.8].map((target, i) => {
    const pick = n ? from[Math.min(n - 1, Math.round(i * (n - 1) / 2))] : [target, ha, hb]
    return hex(Math.max(pick[0], target), pick[1], pick[2])
  })
  return { deep: hex(0.3, 0.9 * ha, 0.9 * hb), shallow }
}

// 6.5, first part: the land colours of a palette, blues removed (unless all are blue, or the
// palette keeps its land as it is: ice and sea-floor blues are land in charts.js).
export function lands(p) {
  const keep = p.colours.map(h => !!p.landAsIs || !isWater(lab(h)))
  const all = !keep.some(Boolean)
  const pick = (arr, i) => all || keep[i]
  return {
    colours: p.colours.filter((_, i) => pick(p.colours, i)),
    weights: p.weights && p.weights.filter((_, i) => pick(p.weights, i)),
    accents: (p.accents ?? []).filter((_, i) => pick(p.accents, i)),
  }
}

// 6.5: the colour of a land shape from its fill number.
export function landColour(land, fill, { small, tone, photos }) {
  const n = land.colours.length
  if (tone != null && n === 1) return land.colours[n - 1]
  const w = land.colours.map((_, k) => {
    let x = photos && land.weights ? land.weights[k] : 1
    if (land.accents[k]) x = small ? 5 * x : 0
    if (tone != null) x *= Math.exp(-((k / (n - 1) - tone) ** 2) / 0.06)
    return x
  })
  let u = (Math.imul(fill, 2654435761) >>> 0) / 4294967296 * w.reduce((s, x) => s + x, 0)
  for (let k = 0; k < n; k++) { u -= w[k]; if (u < 0) return land.colours[k] }
  return land.colours[n - 1]
}

export const luma = h => { const n = parseInt(h.slice(1), 16); return 0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255) }

export const byKey = key => PALETTES.find(p => p.key === key)

// The "panel order" of the places (6.8), also the candidate order of 6.6.
export const PLACE_ORDER = ['faroe', 'galapagos', 'rajaAmpat', 'haidaGwaii', 'cyclades', 'svalbard', 'maldives', 'hawaii',
  'arctic', 'gulfIslands', 'brokenGroup', 'thirtyThousand', 'thousandIslands', 'mingan', 'magdalen', 'fundyIsles',
  'discovery', 'greatSlave', 'belcher', 'lakeOfTheWoods', 'superior', 'mahone', 'notreDame']

// 6.6: the candidates' signatures, from raw colours.
export function signature(p) {
  const w = p.weights ?? p.colours.map(() => 1)
  let s = 0, L = 0, A = 0, B = 0
  p.colours.forEach((h, i) => { const [l, a, b] = lab(h); L += l * w[i]; A += 2 * a * w[i]; B += 2 * b * w[i]; s += w[i] })
  return [L / s, A / s, B / s]
}

// 6.6: assign palettes to archipelagos. sets: each archipelago's points in page units.
export function assignPalettes(chosen, candidates, sets) {
  const k = sets.length
  if (!k) return []
  const sig = candidates.map(c => signature(byKey(c)))
  const contrast = (i, j) => Math.hypot(sig[i][0] - sig[j][0], sig[i][1] - sig[j][1], sig[i][2] - sig[j][2])
  const apart = []
  for (let a = 0; a < k; a++) {
    apart.push([])
    for (let b = 0; b < k; b++) {
      if (b < a) { apart[a].push(apart[b][a]); continue }
      let m = Infinity
      for (const p of sets[a]) for (const q of sets[b]) { const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2; if (d < m) m = d }
      apart[a].push(Math.sqrt(m) / 800)
    }
  }
  const given = new Array(k).fill(-1)
  const ci0 = candidates.indexOf(chosen)
  given[0] = ci0
  const used = new Set([ci0])
  for (let step = 1; step < k; step++) {
    let pick = -1, best = Infinity
    for (let a = 0; a < k; a++) if (given[a] < 0) {
      let m = Infinity
      for (let j = 0; j < k; j++) if (given[j] >= 0 && apart[a][j] < m) m = apart[a][j]
      if (m < best) { best = m; pick = a }
    }
    if (used.size >= candidates.length) used.clear()
    let top = -Infinity, ci = 0
    for (let c = 0; c < candidates.length; c++) {
      if (used.has(c)) continue
      let score = Infinity
      for (let j = 0; j < k; j++) if (given[j] >= 0) score = Math.min(score, contrast(c, given[j]) + 0.4 * apart[pick][j])
      if (score > top) { top = score; ci = c }
    }
    given[pick] = ci
    used.add(ci)
  }
  return given.map(i => candidates[i])
}
