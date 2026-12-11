// Rows (spec sections 4 and 5): each row's heights, with Max slope walks and
// terraces, then its shapes: shallows, islands with bands and foothills, its line.
import { mulberry, S, clamp } from './random.js'
import { M, landAt, border } from './land.js'

// A page grid (letter or clearing) read at a page point, bilinear, no wrap.
export function readGrid(gr, W, H, x, y) {
  const fx = clamp(x / W * gr.nx - 0.5, 0, gr.nx - 1.001), fy = clamp(y / H * gr.ny - 0.5, 0, gr.ny - 1.001)
  const x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0
  const at = (i, j) => gr.data[j * gr.nx + i]
  return (at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * tx) * (1 - ty) + (at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * tx) * ty
}

// 3.8: the room under the clearing at a page point.
function under(cl, W, H, x, y) {
  const i = clamp(Math.floor(x / W * cl.nx), 0, cl.nx - 1), j = clamp(Math.floor(y / H * cl.ny), 0, cl.ny - 1)
  const above = cl.above[j * cl.nx + i]
  return above === -Infinity ? Infinity : y - above
}

export function clearingRoom(cl, H) {
  const above = new Float64Array(cl.nx * cl.ny)
  for (let i = 0; i < cl.nx; i++) {
    let last = -Infinity
    for (let j = 0; j < cl.ny; j++) {
      above[j * cl.nx + i] = last
      if (cl.data[j * cl.nx + i] > 0.3) last = (j + 1) / cl.ny * H
    }
  }
  cl.above = above
}

// Section 4: one row's heights. Returns h and what each column recorded.
export function heights(w, o, r, { xs, y, g, letter, clearing }) {
  const N = xs.length, { W, H, R, AL, AC, chained, grown } = w
  const yc = y * w.C / W
  const Hgt = 16 * g * o.height, sigma = Math.max(1, 1.6 * g * o.step)
  const beta = 0.2 * o.edges * Math.min(W - 2 * M, H - 2 * M)
  const raw = new Float64Array(N), tau = new Float64Array(N), phi = new Float64Array(N)
  const shelf = new Float64Array(N), group = new Int32Array(N), tt = new Float64Array(N), stepI = new Float64Array(N)
  for (let i = 0; i < N; i++) {
    const x = xs[i]
    const L = landAt(w, x, y, yc)
    const f = w.forms.at(x, y, L)
    let u = L.u
    const span = L.hi - L.lo
    const a = chained ? o.age * L.t : 0
    const gam = R(AC, x, 3 + 1.2 * o.peaks, 0, r * (0.12 + 0.55 * o.peaks))
    const rg = clamp(o.rugged + f.rugged - 0.5 * a, 0, 2)
    const base = grown ? 0.4 * gam + 0.6 * S(w.lambda, 1, u) : gam
    const pi = base ** (1 + 2.5 * rg)
    const mu = 1 + 1.6 * o.relief * (1.5 * R(AL, x, 0.6, 11, 0.6 * yc + 5) - 0.75)
    const T = Hgt * f.rise * Math.max(0.15, mu) * Math.max(0.05, 1 - 0.8 * a) * Math.max(0.05, 1 - 0.6 * o.hierarchy * (1 - L.rank))
    let eta = T * (0.25 - 0.2 * o.peaks + (0.75 + 0.2 * o.peaks) * pi ** (1 + 0.3 * o.peaks))
    if (f.top !== 0) eta = Math.min(eta, T * (1 - 0.65 * f.top))
    if (beta > 0) { const room = Math.max(1, y - M - g); eta = room * Math.tanh(eta / room) }
    if (clearing) {
      const un = under(clearing, W, H, x, y)
      if (isFinite(un)) { const room = Math.max(g, un - g); eta = room * Math.tanh(eta / room) }
    }
    const calm = border(w, x, y, yc, 0.4 * eta) * w.territory(x, y)
    if (calm < 1) u -= 1.5 * (1 - calm)
    if (letter && o.letterStrength > 0) {
      const G = readGrid(letter, W, H, x, y)
      u += o.letterStrength * (4 * G * span - 1.5 * (1 - G))
    }
    if (clearing) {
      const Gc = readGrid(clearing, W, H, x, y)
      u -= 1.5 * S(0.1, 0.55, Gc + (R(AL, x, 1.7, 33, 1.7 * yc + 3) - 0.5) * 0.6)
    }
    group[i] = L.g; tt[i] = L.t
    stepI[i] = Math.min(sigma * f.step, Math.max(1, 0.6 * Hgt * f.rise))
    shelf[i] = o.shallows > 0 ? S(L.lo - span * (0.25 + 1.5 * o.shallows), L.lo, u) * L.gate : 0
    let m = S(L.lo, L.hi, u) * L.gate
    const z = Math.max(f.atoll, chained && o.age > 0 ? S(1 - 0.4 * o.age, 1, L.t) : 0)
    if (z !== 0) m *= 1 - z * S(L.hi + 0.6 * span, L.hi + 1.4 * span, u)
    if (f.cliff !== 0) m = S(0, 1 - 0.85 * f.cliff, m)
    if (m === 0) { raw[i] = 0; continue }
    raw[i] = m * eta
    tau[i] = Math.min(sigma * f.step, Math.max(1, 0.6 * T))
    phi[i] = clamp(o.soft + f.soft, 0.02, 1)
  }
  if (o.maxSlope > 0) slopes(raw, o, r, w.repeat)
  // 4.3: terraces, capped per island.
  const h = new Float64Array(N)
  const runs = []
  for (let i = 0; i < N;) {
    if (!(raw[i] > 0)) { i++; continue }
    let j = i, top = 0
    while (j < N && raw[j] > 0) { top = Math.max(top, raw[j]); j++ }
    runs.push({ i, j, top })
    i = j
  }
  if (w.repeat && runs.length > 1 && runs[0].i === 0 && runs.at(-1).j === N) {
    const t = Math.max(runs[0].top, runs.at(-1).top)
    runs[0].top = runs.at(-1).top = t
  }
  for (const run of runs) for (let i = run.i; i < run.j; i++) {
    tau[i] = Math.min(tau[i], Math.max(1, 0.6 * run.top))
    const qv = raw[i] / tau[i], k = Math.floor(qv)
    h[i] = tau[i] * (k + S(1 - phi[i], 1, qv - k))
  }
  return { h, shelf, group, t: tt, step: stepI, yc }
}

// 4.2: two walks over the row from the row's own slope stream.
function slopes(raw, o, r, repeat) {
  const N = raw.length, rand = mulberry(7177 * o.seed + 131 * r)
  const Lam = 2 * o.maxSlope, v = Math.min(1, o.slopeVariety)
  const walk = order => {
    let height = 0, count = 0, climb = 0, fresh = true
    for (const i of order) {
      if (raw[i] <= 0) { height = 0; count = 0; fresh = true; continue }
      if (count <= 0) {
        count = 2 + Math.floor(rand() * (4 + 10 * o.slopeVariety))
        if (fresh) climb = Lam * (1 - 0.7 * v * rand())
        else climb = rand() < 1 - 0.6 * v ? Lam * (1 - 0.7 * v * rand()) : 0
        fresh = false
      } else count -= 1
      raw[i] = Math.min(raw[i], height + climb)
      height = raw[i]
    }
  }
  const fwd = [...Array(N).keys()]
  const once = repeat ? [...fwd, ...fwd] : fwd
  walk(once)
  walk([...once].reverse())
  if (repeat) raw[0] = raw[N - 1] = Math.min(raw[0], raw[N - 1])
}

const area = pts => {
  let s = 0
  for (let k = 0; k < pts.length; k++) { const [x1, y1] = pts[k], [x2, y2] = pts[(k + 1) % pts.length]; s += x1 * y2 - x2 * y1 }
  return Math.abs(s / 2)
}

// Section 5: one row's shapes, drawing on the main stream for islands.
export function shapes(w, o, row, { xs, y, g, main, wrapStart }) {
  const N = xs.length, { h, shelf, group, t, step } = row
  const out = []
  // 5.1: shallows, all of depth 0, then 1, then 2.
  ;[0.02, 0.4, 0.75].forEach((thr, depth) => {
    for (let i = 0; i < N;) {
      if (!(shelf[i] > thr)) { i++; continue }
      let j = i
      while (j < N && shelf[j] > thr) j++
      const pts = []
      for (let qc = Math.max(0, i - 1); qc <= Math.min(N - 1, j); qc++) pts.push([xs[qc], qc >= i && qc < j ? y - g * (0.2 + 0.3 * shelf[qc]) : y])
      out.push({ kind: 'shallow', depth, group: group[Math.floor((i + j) / 2)], pts: [[pts[0][0], y], ...pts, [pts.at(-1)[0], y]] })
      i = j
    }
  })
  // 5.2 and 5.3: islands, their bands and foothills.
  for (let i = 0; i < N;) {
    if (!(h[i] >= 0.5)) { i++; continue }
    let j = i
    while (j < N && h[j] >= 0.5) j++
    const mid = Math.floor((i + j) / 2), gi = group[mid], si = step[mid]
    let s0 = Math.floor(1000 * main())
    if (w.repeat && i === 0) wrapStart.v = s0
    else if (w.repeat && j === N && wrapStart.v != null) s0 = wrapStart.v
    const tone = w.chained && o.age > 0 ? 0.1 + 0.8 * t[mid] : null
    let hill = 0
    const emit = (pts, fill, foothill) => {
      const poly = [[pts[0][0], y], ...pts, [pts.at(-1)[0], y]]
      out.push({ kind: 'land', group: gi, fill, foothill, tone, small: area(poly) < 5 * g * g, pts: poly })
    }
    for (let b = 0; b < o.bands; b++) {
      const lift = b * si
      let any = false
      for (let k = i; k < j;) {
        if (!(h[k] - lift >= 0.3)) { k++; continue }
        let e = k
        while (e < j && h[e] - lift >= 0.3) e++
        const pts = []
        for (let qc = Math.max(0, k - 1); qc <= Math.min(N - 1, e); qc++) pts.push([xs[qc], y - Math.max(0, h[qc] - lift)])
        if (pts.length >= 3) { emit(pts, s0 + 13 * b + 7 * hill, false); hill++; any = true }
        k = e
      }
      if (!any) break
    }
    // Foothills.
    const xm = xs[mid]
    const L = landAt(w, xm, y, row.yc)
    const phf = clamp(o.soft + w.forms.at(xm, y, L).soft, 0.02, 1)
    const Tf = v => { const n = Math.floor(v / si); return si * (n + S(1 - phf, 1, v / si - n)) }
    const count = Math.round(o.foothills * ((j - i) * 2) / (7 * g) + main() * o.foothills)
    for (let n = 0; n < count; n++) {
      const c = i + Math.floor(main() * (j - i))
      const hw = Math.max(3, Math.round(((1.2 + 3 * main()) * g) / 2))
      const top = h[c] * (0.3 + 0.4 * main())
      if (top < 0.8 * si) continue
      const pts = []
      for (let qc = Math.max(i, c - hw); qc <= Math.min(j - 1, c + hw); qc++) {
        const s = (qc - c) / hw
        pts.push([xs[qc], y - Math.min(Tf(top * Math.max(0, 1 - s * s) ** 0.8), h[qc])])
      }
      if (pts.length >= 3) emit(pts, s0 + 101 + 17 * n, true)
    }
    i = j
  }
  out.push({ kind: 'line', pts: [[xs[0], y], [xs[N - 1], y]] })
  return out
}
