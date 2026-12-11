// The random sources and noises of spec section 2: mulberry32 streams, the
// lattice hash, value noise and its fBm, and the smoothstep everything uses.

// 2.1: a stream from a seed number.
export function mulberry(seed) {
  let s = seed | 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = ((t + Math.imul(t ^ (t >>> 7), 61 | t)) | 0) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v)
export const wrap = (a, m) => ((a % m) + m) % m

// S(a, b, t), also falling when a > b.
export function S(a, b, t) {
  let s = (t - a) / (b - a)
  s = s < 0 ? 0 : s > 1 ? 1 : s
  return s * s * (3 - 2 * s)
}

const q = t => t * t * (3 - 2 * t)

// 2.3: the hash of lattice point (i, j) under seed s and period P.
export function hash(i, j, s, P = 0) {
  if (P > 0) i = wrap(i, P)
  let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(s, -2048144777)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

export function value(x, y, s, P = 0) {
  const x0 = Math.floor(x), y0 = Math.floor(y)
  const fx = q(x - x0), fy = q(y - y0)
  const a = hash(x0, y0, s, P), b = hash(x0 + 1, y0, s, P), c = hash(x0, y0 + 1, s, P), d = hash(x0 + 1, y0 + 1, s, P)
  return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy
}

// fBm of n octaves; the period, when there is one, is the value noise's own at every octave.
export function fbm(n, s, P = 0) {
  return (x, y) => {
    let sum = 0, norm = 0, amp = 0.5, f = 1
    for (let o = 0; o < n; o++) {
      sum += amp * value(f * x, f * y, s, P)
      norm += amp
      amp *= 0.5
      f *= 2
    }
    return sum / norm
  }
}
