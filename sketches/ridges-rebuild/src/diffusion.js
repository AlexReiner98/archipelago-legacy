// The reaction-diffusion field (spec 3.4): a torus of nx × ny cells in 32-bit
// floats, grown from seeded spots with feed and kill varied by a drift noise.
import { mulberry, clamp, wrap } from './random.js'

const ease = t => t * t * (3 - 2 * t)

export function grow({ nx, ny, pattern, variety, seed, steps = 4000 }) {
  const n = nx * ny
  // Drift: a 3 × gy lattice, filled row by row.
  const gy = Math.max(1, Math.round(3 * ny / nx))
  const drift = mulberry(7 * seed + 11)
  const lattice = Float64Array.from({ length: 3 * gy }, () => drift())
  const F = new Float32Array(n), K = new Float32Array(n)
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    const fx = 3 * x / nx, fy = gy * y / ny
    const x0 = Math.floor(fx), y0 = Math.floor(fy), tx = ease(fx - x0), ty = ease(fy - y0)
    const at = (i, j) => lattice[wrap(j, gy) * 3 + wrap(i, 3)]
    const d = (at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * tx) * (1 - ty) + (at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * tx) * ty
    const tau = clamp(pattern + 1.6 * variety * (d - 0.5), -0.6, 2.2)
    F[y * nx + x] = 0.0367 + (0.0545 - 0.0367) * tau
    K[y * nx + x] = 0.0649 + (0.062 - 0.0649) * tau
  }
  let u = new Float32Array(n).fill(1), v = new Float32Array(n)
  const spots = mulberry(104729 * seed + 7)
  const count = 6 + Math.round(n / 300)
  for (let k = 0; k < count; k++) {
    const cx = Math.floor(spots() * nx), cy = Math.floor(spots() * ny), rho = 1 + Math.floor(3 * spots())
    for (let dy = -rho; dy <= rho; dy++) for (let dx = -rho; dx <= rho; dx++) {
      const c = wrap(cy + dy, ny) * nx + wrap(cx + dx, nx)
      u[c] = 0.5
      v[c] = 0.25 + 0.1 * spots()
    }
  }
  let u2 = new Float32Array(n), v2 = new Float32Array(n)
  const L = new Int32Array(nx), R = new Int32Array(nx), U = new Int32Array(ny), D = new Int32Array(ny)
  for (let x = 0; x < nx; x++) { L[x] = wrap(x - 1, nx); R[x] = wrap(x + 1, nx) }
  for (let y = 0; y < ny; y++) { U[y] = wrap(y - 1, ny) * nx; D[y] = wrap(y + 1, ny) * nx }
  for (let s = 0; s < steps; s++) {
    for (let y = 0; y < ny; y++) {
      const row = y * nx, up = U[y], dn = D[y]
      for (let x = 0; x < nx; x++) {
        const c = row + x, l = L[x], r = R[x]
        const uc = u[c], vc = v[c]
        const lu = 0.2 * (u[row + l] + u[row + r] + u[up + x] + u[dn + x]) + 0.05 * (u[up + l] + u[up + r] + u[dn + l] + u[dn + r]) - uc
        const lv = 0.2 * (v[row + l] + v[row + r] + v[up + x] + v[dn + x]) + 0.05 * (v[up + l] + v[up + r] + v[dn + l] + v[dn + r]) - vc
        const uvv = uc * vc * vc
        u2[c] = uc + lu - uvv + F[c] * (1 - uc)
        v2[c] = vc + 0.5 * lv + uvv - (F[c] + K[c]) * vc
      }
    }
    ;[u, u2] = [u2, u]
    ;[v, v2] = [v2, v]
  }
  let max = 1e-6
  for (let c = 0; c < n; c++) if (v[c] > max) max = v[c]
  for (let c = 0; c < n; c++) v[c] = v[c] / max
  return v
}

// The field at a fractional cell, bilinear with wrap.
export function sample(f, nx, ny, x, y) {
  x = wrap(x, nx); y = wrap(y, ny)
  const x0 = Math.floor(x), y0 = Math.floor(y), tx = x - x0, ty = y - y0
  const x1 = (x0 + 1) % nx, y1 = (y0 + 1) % ny
  const a = f[y0 * nx + x0], b = f[y0 * nx + x1], c = f[y1 * nx + x0], d = f[y1 * nx + x1]
  return (a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty
}
