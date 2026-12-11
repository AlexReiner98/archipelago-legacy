// Land (spec section 3): the page noises, chains, the diffusion field with its
// islands and archipelagos, anchors and territory, the calm border, and the land
// value, band, gate, group, place and rank at a point, with its landform.
import { mulberry, fbm, S, clamp, wrap } from './random.js'
import { grow, sample } from './diffusion.js'
import { byKey, PLACE_ORDER } from './colour.js'

export const M = 60
const NEUTRAL = { rise: 1, rugged: 0, step: 1, soft: 0, top: 0, cliff: 0, atoll: 0 }
const KEYS = Object.keys(NEUTRAL)

// The world: everything about the land that does not change along a row.
export function world(o, { W, H }, main) {
  const A = W / 800
  const repeat = !!o.repeat
  const C = (2 + 10 * o.islands) * A
  const Cs = repeat ? Math.round(C) : C
  const AL = fbm(3, o.seed, repeat ? Math.round(C) : 0)
  const AC = fbm(3, o.seed + 1, repeat ? Math.round(3 * C) : 0)
  const AP = fbm(2, o.seed + 6, repeat ? Math.round(4 * C) : 0)
  const c = x => (x / W) * Cs
  // R(F; x, k, o, b): a page noise read along x, blended across the seam when repeating.
  const R = (F, x, k, off, b) => {
    if (!repeat) return F(c(x) * k + off, b)
    const t = x / W
    return (1 - t) * F(c(x) * k + off, b) + t * F(c(x - W) * k + off, b)
  }
  const mode = o.source ?? 'chains'
  const chained = mode === 'chains' || mode === 'diffusion-chains'
  const grown = mode === 'diffusion' || mode === 'diffusion-chains'
  const w = { W, H, A, C, Cs, repeat, AL, AC, AP, R, mode, chained, grown, o }

  // 3.9: anchors, when Place them as on a map is in force.
  const ticked = PLACE_ORDER.filter(k => (o.ticked ?? []).includes(k))
  const places = [o.palette, ...ticked.filter(k => k !== o.palette)].filter(k => byKey(k)?.lat != null)
  w.anchors = o.onMap && mode !== 'noise' ? anchorsOf(places, W, H) : null
  w.anchorKeys = w.anchors ? places : null
  w.territory = () => 1
  if (w.anchors && w.anchors.length >= 2) {
    const near = w.anchors.map((a, i) => Math.min(...w.anchors.filter((_, j) => j !== i).map(b => Math.hypot(a[0] - b[0], a[1] - b[1]))))
    const Q = [...near].sort((a, b) => a - b)[Math.floor(near.length / 2)] * 1.35
    w.territory = (x, y) => S(1.25 * Q, 0.7 * Q, Math.min(...w.anchors.map(a => Math.hypot(x - a[0], y - a[1]))))
  }

  // 3.3: chains, from the main stream.
  w.chains = []
  if (chained) {
    const count = w.anchors ? w.anchors.length : o.archipelagos
    for (let n = 0; n < count; n++) {
      const anchor = w.anchors?.[n]
      const centre = anchor ?? [M + main() * (W - 2 * M), M + main() * (H - 2 * M)]
      const a = Math.PI * main(), len = (0.35 + 0.4 * main()) * W, bend = (main() - 0.5) * 0.7 * len
      const ca = Math.cos(a), sa = Math.sin(a)
      const P0 = [centre[0] - ca * len / 2, centre[1] - sa * len / 2], P2 = [centre[0] + ca * len / 2, centre[1] + sa * len / 2]
      const P1 = [centre[0] - sa * bend, centre[1] + ca * bend]
      const pts = []
      for (let i = 0; i <= 32; i++) {
        const t = i / 32, u = 1 - t
        let p = [u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0], u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1]]
        if (anchor) p = [centre[0] + 0.5 * (p[0] - centre[0]), centre[1] + 0.5 * (p[1] - centre[1])]
        pts.push(p)
      }
      const width = (0.08 + 0.08 * main()) * W * (0.6 + o.land) * (anchor ? 0.8 : 1)
      w.chains.push({ pts, width })
    }
  }

  if (grown) growField(w, o)
  w.forms = formsOf(w, o)
  return w
}

function anchorsOf(keys, W, H) {
  const axis = vals => {
    const lo = Math.min(...vals), hi = Math.max(...vals)
    const sorted = [...vals].sort((a, b) => a - b)
    return vals.map(v => {
      const lin = hi === lo ? 0.5 : (v - lo) / (hi - lo)
      const rank = vals.length === 1 ? 0.5 : sorted.indexOf(v) / (vals.length - 1)
      return 0.3 * lin + 0.7 * rank
    })
  }
  const sx = axis(keys.map(k => byKey(k).lon)), sy = axis(keys.map(k => byKey(k).lat))
  return keys.map((_, i) => [(0.14 + 0.72 * sx[i]) * W, (0.14 + 0.72 * (1 - sy[i])) * H])
}

// 3.3: how strongly the chains claim a point: every chain's strength, the claiming one and its t.
export function claim(w, x, y) {
  const cs = []
  let best = 0, g = 0, t = 0
  w.chains.forEach((ch, n) => {
    let m = Infinity, at = 0
    ch.pts.forEach((p, i) => {
      let dx = Math.abs(x - p[0])
      if (w.repeat) dx = Math.min(dx, w.W - dx)
      const d = dx * dx + (y - p[1]) ** 2
      if (d < m) { m = d; at = i }
    })
    const c = 1 - S(0, ch.width, Math.sqrt(m))
    cs.push(c)
    if (c > best) { best = c; g = n; t = at / 32 }
  })
  return { c: best, g, t, cs }
}

const torus = (ax, ay, bx, by, nx, ny) => {
  let dx = Math.abs(ax - bx), dy = Math.abs(ay - by)
  dx = Math.min(dx, nx - dx); dy = Math.min(dy, ny - dy)
  return Math.hypot(dx, dy)
}

// 3.4 and 3.5: the field, its islands, and the archipelagos they group into.
function growField(w, o) {
  const { W, H, A } = w
  const nx = Math.max(16, Math.round((40 + 70 * o.scale) * A)), ny = Math.round(nx * H / W)
  const v = grow({ nx, ny, pattern: o.pattern, variety: o.variety, seed: o.seed })
  const lambda = 0.62 - 0.5 * o.land
  Object.assign(w, { nx, ny, field: v, lambda })
  if (w.chained) return
  // Islands: flood fills in index order.
  const island = new Int32Array(nx * ny).fill(-1)
  const islands = []
  for (let c0 = 0; c0 < nx * ny; c0++) {
    if (island[c0] >= 0 || v[c0] < lambda) continue
    const id = islands.length
    let n = 0, sx = 0, cx = 0, sy = 0, cy = 0
    const stack = [c0]
    island[c0] = id
    while (stack.length) {
      const c = stack.pop()
      const x = c % nx, y = (c - x) / nx
      n++
      sx += Math.sin(2 * Math.PI * x / nx); cx += Math.cos(2 * Math.PI * x / nx)
      sy += Math.sin(2 * Math.PI * y / ny); cy += Math.cos(2 * Math.PI * y / ny)
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const d = wrap(y + dy, ny) * nx + wrap(x + dx, nx)
        if (island[d] < 0 && v[d] >= lambda) { island[d] = id; stack.push(d) }
      }
    }
    islands.push({ n, x: wrap(Math.atan2(sx, cx) / (2 * Math.PI) * nx, nx), y: wrap(Math.atan2(sy, cy) / (2 * Math.PI) * ny, ny) })
  }
  let k = w.anchors ? w.anchors.length : Math.max(1, o.archipelagos)
  const byIsland = islands.length >= k
  const points = byIsland ? islands.map(i => ({ x: i.x, y: i.y, n: i.n }))
    : [...Array(Math.ceil(nx * ny / 3)).keys()].map(i => i * 3).filter(c => v[c] >= lambda).map(c => ({ x: c % nx, y: Math.floor(c / nx), n: 1 }))
  const dist = w.anchors ? (a, b) => Math.hypot(a.x - b.x, a.y - b.y) : (a, b) => torus(a.x, a.y, b.x, b.y, nx, ny)
  let centres, assign = new Int32Array(points.length)
  const nearest = p => { let best = Infinity, g = 0; centres.forEach((c, i) => { const d = dist(p, c); if (d < best) { best = d; g = i } }); return g }
  if (w.anchors) {
    centres = w.anchors.map(([x, y]) => ({ x: x / W * nx, y: y / H * ny }))
    points.forEach((p, i) => { assign[i] = nearest(p) })
  } else if (points.length) {
    k = clamp(k, 1, points.length)
    let top = 0
    points.forEach((p, i) => { if (p.n > points[top].n) top = i })
    centres = [{ x: points[top].x, y: points[top].y }]
    const starts = mulberry(31 * o.seed + 3)
    const spread = p => Math.min(...centres.map(c => dist(p, c)))
    while (centres.length < k) {
      let pick = 0
      for (let b = 1; b < points.length; b++) {
        const r = starts()
        if (spread(points[b]) * (0.7 + 0.6 * r) > spread(points[pick])) pick = b
      }
      centres.push({ x: points[pick].x, y: points[pick].y })
    }
    const off = (a, b, m) => wrap(a - b + 1.5 * m, m) - m / 2
    for (let round = 0; round < 10; round++) {
      points.forEach((p, i) => { assign[i] = nearest(p) })
      centres.forEach((c, g) => {
        let sx = 0, sy = 0, n = 0
        points.forEach((p, i) => { if (assign[i] === g) { sx += off(p.x, c.x, nx); sy += off(p.y, c.y, ny); n++ } })
        if (n) { c.x = wrap(c.x + sx / n, nx); c.y = wrap(c.y + sy / n, ny) }
      })
    }
  } else centres = []
  // The group of every land cell.
  const group = new Int32Array(nx * ny).fill(-1)
  for (let c = 0; c < nx * ny; c++) if (island[c] >= 0) {
    group[c] = byIsland ? assign[island[c]] : nearest({ x: c % nx, y: Math.floor(c / nx) })
  }
  const seaGroup = (x, y) => {
    let best = Infinity, g = 0
    centres.forEach((c, i) => { const d = torus(x, y, c.x, c.y, nx, ny); if (d < best) { best = d; g = i } })
    return g
  }
  // Ranks within each group, largest island first.
  const rank = new Float64Array(islands.length).fill(1)
  const islandGroup = islands.map(i => {
    const c = (Math.round(i.y) % ny) * nx + (Math.round(i.x) % nx)
    // A middle at sea: the spec leaves it open. The check values hold only if
    // sampled grouping reads group 0 there and island grouping reads none.
    return group[c] >= 0 ? group[c] : byIsland ? -1 : 0
  })
  for (let g = 0; g < centres.length; g++) {
    const mine = islands.map((_, i) => i).filter(i => islandGroup[i] === g).sort((a, b) => islands[b].n - islands[a].n)
    mine.forEach((i, pos) => { rank[i] = (pos + 1) ** -0.6 })
  }
  // Each archipelago's points in page units, for the palettes (6.6).
  const sets = centres.map((c, g) => {
    const mine = points.filter((_, i) => assign[i] === g).map(p => [p.x / nx * W, p.y / ny * H])
    return mine.length ? mine : [[c.x / nx * W, c.y / ny * H]]
  })
  Object.assign(w, { islands, island, group, centres, rank, seaGroup, sets, points, assign })
  w.groupAt = (x, y) => {
    const fx = x / W * nx, fy = y / H * ny
    const c = wrap(Math.floor(fy), ny) * nx + wrap(Math.floor(fx), nx)
    if (group[c] >= 0) return { g: group[c], rank: rank[island[c]] }
    return { g: centres.length ? seaGroup(fx, fy) : 0, rank: 1 }
  }
}

// 3.5: the field as read at a page point.
export function fieldAt(w, x, y, yc) {
  const { R, AL, o } = w
  const om = 96 * o.warp
  const x2 = x + 2 * om * (R(AL, x, 2, 7, 2 * yc) - 0.5)
  const y2 = y + 2 * om * (R(AL, x, 2, 0, 2 * yc + 7) - 0.5)
  const n = clamp((R(AL, x, 1, 0, yc) - 0.5) * 2.2 + 0.5, 0, 1)
  return (1 - o.noise) * sample(w.field, w.nx, w.ny, x2 / w.W * w.nx, y2 / w.H * w.ny) + o.noise * n
}

// 3.6: land at a point.
export function landAt(w, x, y, yc) {
  const { R, AL, o, mode } = w
  if (mode === 'noise') {
    const lo = 0.95 - o.land
    return { u: R(AL, x, 1, 0, yc), lo, hi: lo + 0.17, gate: 1, g: 0, t: 0, rank: 1 }
  }
  if (mode === 'diffusion') {
    const { g, rank } = w.groupAt(x, y)
    const lo = w.lambda + 0.18 * o.hierarchy * (1 - rank)
    return { u: fieldAt(w, x, y, yc), lo, hi: lo + 0.12, gate: 1, g, t: 0, rank }
  }
  const cl = claim(w, x, y)
  const rho = Math.max(0.02, 1 - 0.75 * o.hierarchy * (1 - Math.exp(-(((cl.t - 0.12) / 0.25) ** 2))))
  if (mode === 'chains') {
    const lo = 0.78 - 0.6 * o.land
    return { u: cl.c * rho * (0.2 + 1.3 * R(AL, x, 2.5, 0, 2.5 * yc)), lo, hi: lo + 0.14, gate: 1, g: cl.g, t: cl.t, rank: rho, cs: cl.cs }
  }
  const lo = w.lambda + 0.15 * o.hierarchy * (1 - rho)
  return { u: fieldAt(w, x, y, yc), lo, hi: lo + 0.12, gate: S(0.02, 0.35, cl.c), g: cl.g, t: cl.t, rank: rho, cs: cl.cs }
}

// 3.10: the landform each archipelago takes, and how a point reads it.
function formsOf(w, o) {
  const neutral = () => ({ ...NEUTRAL })
  if (!o.landforms) return { at: () => NEUTRAL }
  const of = key => ({ ...NEUTRAL, ...(byKey(key)?.form ?? {}) })
  if (w.mode === 'noise') { const f = of(o.palette); return { at: () => f } }
  return { at: null, of, neutral, pending: true }
}

// Once the archipelagos have their palettes, each point's landform.
export function settleForms(w, palettesOf) {
  const o = w.o
  if (!w.forms.pending) return
  const groupForm = palettesOf.map(k => w.forms.of(k))
  const formOf = g => groupForm[g] ?? groupForm[0] ?? { ...NEUTRAL }
  if (w.chained) {
    w.forms.at = (x, y, land) => {
      const cs = land.cs
      let sw = 0
      const f = Object.fromEntries(KEYS.map(k => [k, 0]))
      cs.forEach((c, n) => { const wt = c ** 4; sw += wt; const fn = formOf(n); for (const k of KEYS) f[k] += wt * fn[k] })
      if (sw === 0) return formOf(land.g)
      for (const k of KEYS) f[k] /= sw
      return f
    }
    return
  }
  // Diffusion: every cell its archipelago's form, box-blurred three times over the torus.
  const { nx, ny } = w
  const grids = KEYS.map(() => new Float64Array(nx * ny))
  for (let c = 0; c < nx * ny; c++) {
    const x = c % nx, y = Math.floor(c / nx)
    const g = w.group[c] >= 0 ? w.group[c] : (w.centres.length ? w.seaGroup(x, y) : 0)
    const f = formOf(g)
    KEYS.forEach((k, i) => { grids[i][c] = f[k] })
  }
  const r = Math.max(2, Math.round(nx / 18))
  const tmp = new Float64Array(nx * ny)
  for (const a of grids) for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
      let s = 0
      for (let d = -r; d <= r; d++) s += a[y * nx + wrap(x + d, nx)]
      tmp[y * nx + x] = s / (2 * r + 1)
    }
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
      let s = 0
      for (let d = -r; d <= r; d++) s += tmp[wrap(y + d, ny) * nx + x]
      a[y * nx + x] = s / (2 * r + 1)
    }
  }
  w.forms.at = (x, y) => {
    const fx = x / w.W * nx, fy = y / w.H * ny
    const f = {}
    KEYS.forEach((k, i) => { f[k] = sample(grids[i], nx, ny, fx, fy) })
    return f
  }
}

// 3.7: the calm border.
export function border(w, x, y, yc, up) {
  const { W, H, o, R, AL } = w
  const beta = 0.2 * o.edges * Math.min(W - 2 * M, H - 2 * M)
  if (beta === 0) return 1
  const v = y - up * clamp((H - M - y) / (H - 2 * M), 0, 1)
  let e
  if (!w.repeat) {
    const hx = (W - 2 * M) / 2, hy = (H - 2 * M) / 2, rho = Math.min(1.6 * beta, hx, hy)
    const qx = Math.abs(x - W / 2) - hx + rho, qy = Math.abs(v - H / 2) - hy + rho
    e = -(Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rho)
  } else e = Math.min(v - M, H - M - v)
  const wob = (R(AL, x, 1.7, 21, 1.7 * yc + 9) - 0.5) * 1.3 * beta
  return S(0.1, 1, (e + wob) / beta) * S(0, 0.3 * beta, e)
}
