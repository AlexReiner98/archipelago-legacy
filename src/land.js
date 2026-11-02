// Land from a reaction-diffusion field: Gray-Scott, seeded with spots of V,
// run on a coarse grid, then read as height.
import { random } from './random.js'

export function land({ seed = 1, cols = 150, rows = 80, steps = 2400, feed = 0.037, kill = 0.06, spots = 14, du = 1, dv = 0.5 } = {}) {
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
