// node rdtest.js feed kill du dv steps: one Gray-Scott run, its V as out/rd.pgm, with stats.
import { writeFileSync } from 'node:fs'
import { random } from './src/random.js'
const [feed, kill, du, dv, steps] = process.argv.slice(2).map(Number)
const cols = 240, rows = 126, n = cols * rows, rnd = random('hero')
let u = new Float32Array(n).fill(1), v = new Float32Array(n)
for (let k = 0; k < 40; k++) {
  const cx = Math.floor(rnd() * cols), cy = Math.floor(rnd() * rows)
  for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) { const i = ((cy + y + rows) % rows) * cols + ((cx + x + cols) % cols); u[i] = 0.5; v[i] = 0.25 + 0.05 * rnd() }
}
let u2 = new Float32Array(n), v2 = new Float32Array(n)
const at = (a, x, y) => a[((y + rows) % rows) * cols + ((x + cols) % cols)]
for (let s = 0; s < steps; s++) {
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const i = y * cols + x
    const lu = at(u, x - 1, y) + at(u, x + 1, y) + at(u, x, y - 1) + at(u, x, y + 1) - 4 * u[i]
    const lv = at(v, x - 1, y) + at(v, x + 1, y) + at(v, x, y - 1) + at(v, x, y + 1) - 4 * v[i]
    const uvv = u[i] * v[i] * v[i]
    u2[i] = u[i] + du * lu - uvv + feed * (1 - u[i])
    v2[i] = v[i] + dv * lv + uvv - (feed + kill) * v[i]
  }
  ;[u, u2] = [u2, u]; [v, v2] = [v2, v]
}
let mn = 1, mx = 0, sum = 0
for (const a of v) { mn = Math.min(mn, a); mx = Math.max(mx, a); sum += a }
console.log({ mn, mx, mean: sum / n })
writeFileSync('out/rd.pgm', Buffer.concat([Buffer.from(`P5 ${cols} ${rows} 255\n`), Buffer.from(Array.from(v, a => Math.round(255 * a / (mx || 1))))]))
