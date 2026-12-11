// Clouds (spec section 8): what the land makes, banners and lee waves downwind,
// spread over the sky from a field of their own, then shapes per row. A missing
// neighbour at the side columns gives NaN, kept as the original keeps it (8.2).
import { S, wrap } from './random.js'
import { grow, sample } from './diffusion.js'
import { border } from './land.js'

// 8.6: a row averaged over a window, dividing by the samples used.
function blur(row, rad, repeat) {
  const N = row.length, out = new Float64Array(N)
  for (let i = 0; i < N; i++) {
    let s = 0, n = 0
    for (let d = -rad; d <= rad; d++) {
      let k = i + d
      if (repeat) k = wrap(k, N - 1)
      else if (k < 0 || k >= N) continue
      s += row[k]; n++
    }
    out[i] = s / n
  }
  if (repeat) out[N - 1] = out[0]
  return out
}

// Every row's cloud amounts; null when there are no clouds.
export function cloudField(w, o, rows, { g, N }) {
  if (!(o.clouds > 0)) return null
  const R = rows.length, repeat = w.repeat
  let hmax = 1
  for (const r of rows) for (const v of r.h) if (v > hmax) hmax = v
  const Hn = (r, i) => (r < 0 || r >= R ? 0 : rows[r].h[i] / hmax)
  const al = o.windDir * Math.PI / 180, wx = Math.cos(al), wy = Math.sin(al), s = o.wind
  const ell = 1 - 0.85 * o.clouds
  const col = f => (repeat ? wrap(f, N - 1) : f < 0 || f > N - 1 ? null : f)
  const nb = i => (repeat ? wrap(i, N - 1) : i)
  // 8.2: the cloud the land makes, softened.
  let made = rows.map((_, r) => {
    const out = new Float64Array(N)
    for (let i = 0; i < N; i++) {
      const hn = Hn(r, i), cap = S(ell, ell + 0.2, hn)
      if (s <= 0 || hn <= 0) { out[i] = cap; continue }
      const at = (rr, ii) => { const k = nb(ii); return k < 0 || k >= N ? NaN : Hn(rr, k) }
      const gx = (at(r, i + 1) - at(r, i - 1)) / (2 * 2)
      const gy = (Hn(r + 1, i) - Hn(r - 1, i)) / (2 * g)
      const up = (wx * gx + wy * gy) * 3 * g
      out[i] = Math.max(cap, 0.8 * Math.min(1, s) * S(0, 0.4, up) * S(0.5 * ell, ell, hn))
    }
    return blur(out, Math.max(1, Math.round(1.2 * g / 2)), repeat)
  })
  const soft = made.map((row, r) => row.map((v, i) => 0.25 * made[Math.max(0, r - 1)][i] + 0.5 * v + 0.25 * made[Math.min(R - 1, r + 1)][i]))
  // 8.3: banners, caps and lee waves.
  const rho = 8 * g * s * o.cloudSize, Lam = 3 * g * o.cloudSize
  const dry = rows.map(() => new Float64Array(N))
  const P = soft.map((row, r) => row.map((v, i) => {
    let lv = v
    if (s > 0) for (let t = 1; t <= 18; t++) {
      const dist = t / 18 * rho
      const rf = r - wy * dist / g, f = col(i - wx * dist / 2)
      if (f == null || rf < 0 || rf > R - 1) continue
      const r0 = Math.floor(rf), i0 = Math.floor(f), r1 = Math.min(R - 1, r0 + 1), i1 = Math.min(N - 1, i0 + 1)
      const tr = rf - r0, ti = f - i0
      const src = (soft[r0][i0] * (1 - ti) + soft[r0][i1] * ti) * (1 - tr) + (soft[r1][i0] * (1 - ti) + soft[r1][i1] * ti) * tr
      if (src === 0 || Number.isNaN(src)) continue
      const fade = Math.exp(-dist / (0.6 * rho)), cs = Math.cos(2 * Math.PI * dist / Lam)
      const banner = S(0.7 * Lam, 0, dist)
      const crest = dist > 0.5 * Lam ? S(0.55, 1, cs) * S(0.2, 1, s) : 0
      lv = Math.max(lv, src * fade * Math.max(banner, 0.9 * crest))
      if (dist > 0.25 * Lam) dry[r][i] = Math.max(dry[r][i], src * fade * S(0.2, 1, -cs))
    }
    return lv
  }))
  // 8.4: spread over the sky.
  const p = Math.min(1, Math.max(0, o.fromPeaks))
  const spread = o.spread > 0 ? spreadOf(w, o, P, dry, { g, N, R, wx, wy, s }) : null
  made = P.map((row, r) => blur(row.map((v, i) => Math.max((0.5 + 0.5 * p) * v, (1 - 0.5 * p) * (spread ? spread[r][i] : 0))),
    Math.max(1, Math.round(0.8 * g / 2)), repeat))
  return { made, hmax, ell, p }
}

function spreadOf(w, o, P, dry, { g, N, R, wx, wy, s }) {
  const repeat = w.repeat
  const span = (N - 1) * 2, depth = (R - 1) * g, reach = 0.7 * o.spread * Math.max(span, depth)
  const nq = repeat ? Math.round((N - 1) / 4) : Math.floor((N - 1) / 4) + 1
  const d = P.map(row => Float64Array.from({ length: nq }, (_, q) => (row[Math.min(N - 1, 4 * q)] > 0.15 ? 0 : Infinity)))
  const bias = 0.65 * Math.min(1, s)
  const cost = (dq, dr) => {
    const px = 4 * 2 * dq, pz = g * dr, len = Math.hypot(px, pz)
    return len * (1 - bias * (px * wx + pz * wy) / len)
  }
  const relax = (r, q, offs) => {
    for (const [oq, or] of offs) {
      let qq = q + oq
      const rr = r + or
      if (rr < 0 || rr >= R) continue
      if (repeat) qq = wrap(qq, nq)
      else if (qq < 0 || qq >= nq) continue
      const v = d[rr][qq] + cost(-oq, -or)
      if (v < d[r][q]) d[r][q] = v
    }
  }
  const fwd = [[-1, 0], [-1, -1], [0, -1], [1, -1]], back = fwd.map(([a, b]) => [-a, -b])
  for (let k = 0; k < 3; k++) {
    for (let r = 0; r < R; r++) for (let q = 0; q < nq; q++) relax(r, q, fwd)
    for (let r = R - 1; r >= 0; r--) for (let q = nq - 1; q >= 0; q--) relax(r, q, back)
  }
  const field = grow({ nx: 64, ny: 64, pattern: 0.35, variety: 0.5, seed: 13 * o.seed + 5, steps: 2500 })
  const tile = 300 * Math.max(0.1, o.cloudSize), st = 1.5 * Math.min(1, s)
  let sx = 64 / tile / (1 + st * wx * wx)
  if (repeat) sx = Math.max(1, Math.round(span * sx / 64)) * 64 / span
  const sz = 64 / tile / (1 + 0.35 * st * wy * wy)
  const lo = 0.6 - 0.45 * o.clouds
  return P.map((row, r) => row.map((_, i) => {
    const q = i / 4, q0f = Math.floor(q), t = q - q0f
    const q0 = repeat ? wrap(q0f, nq) : Math.min(q0f, nq - 1), q1 = repeat ? wrap(q0 + 1, nq) : Math.min(q0 + 1, nq - 1)
    if (d[r][q0] >= reach || d[r][q1] >= reach) return 0
    const dist = d[r][q0] + (d[r][q1] - d[r][q0]) * t
    const thr = lo + (1.02 - lo) * S(0, reach, dist) ** 0.6
    return S(thr, thr + 0.12, sample(field, 64, 64, 2 * i * sx, r * g * sz)) * (1 - 0.85 * dry[r][i])
  }))
}

// 8.5: one row's cloud shapes.
export function cloudShapes(w, o, cf, r, { xs, y, yc, g }) {
  const N = xs.length, made = cf.made[r], out = []
  const base = y - 0.55 * g - Math.min(cf.ell * cf.hmax * (0.3 + 0.7 * cf.p), Math.max(0, y - 60 - 2 * g))
  const cs = 0.9 * g
  const amount = made.map((m, i) => m * S(0.2, 0.65, border(w, xs[i], y, yc, y - base + g * (0.15 + 1.8 * o.heart * Math.sqrt(m)))))
  const runs = []
  for (let i = 0; i < N;) {
    if (!(amount[i] >= 0.05)) { i++; continue }
    let j = i, most = 0
    while (j < N && amount[j] >= 0.05) { most = Math.max(most, amount[j]); j++ }
    runs.push({ i, j, from: i, length: j - 1 - i, most })
    i = j
  }
  if (w.repeat && runs.length > 1 && runs[0].i === 0 && runs.at(-1).j === N) {
    const a = runs[0], b = runs.at(-1)
    const length = (a.j - 1) + (N - 1 - b.i), most = Math.max(a.most, b.most)
    Object.assign(a, { length, most, from: b.i - (N - 1) })
    Object.assign(b, { length, most })
  }
  for (const run of runs) {
    if (run.j - run.i < 3 && !(w.repeat && (run.i === 0 || run.j === N))) continue
    const whole = w.repeat && run.i === 0 && run.j === N
    const kb = 0.9 / Math.max(0.1, o.cloudSize)
    const tops = []
    for (let qc = run.i; qc < run.j; qc++) {
      const along = whole ? 1 : 1 - Math.abs(2 * (qc - run.from) / Math.max(1, run.length) - 1) ** 2.5
      const cw = S(0, 1, Math.min(amount[qc] / run.most, along))
      const lift = o.tips + (o.heart - o.tips) * cw
      const raw = Math.sqrt(run.most) * lift * g * (0.9 + 0.9 * w.R(w.AP, xs[qc], 1.6 * kb, 7, kb * yc))
      const n = Math.floor(raw / cs)
      tops.push([xs[qc], base - cs * (n + S(0.05, 1, raw / cs - n)) - 0.15 * g])
    }
    const xa = xs[run.i], xb = xs[run.j - 1]
    if (o.shadow > 0) out.push({ kind: 'shadow', shadow: o.shadow, pts: [[xa, y - 0.12 * g], [xb, y - 0.12 * g], [xb, y + 0.12 * g], [xa, y + 0.12 * g]] })
    out.push({ kind: 'cloud', pts: [[xa, base], ...tops, [xb, base]] })
  }
  return out
}
