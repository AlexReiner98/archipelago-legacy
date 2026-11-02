// A letter seeded in the land: its outline (path data in the frame's units, as
// face.line gives it) filled on the land's grid, 1 inside and 0 outside, then
// softened by how strongly the land is to keep to it.
export function letterMask(d, { cols, rows, width = 1200, height = 630, soft = 0 }) {
  const edges = []
  let x0 = 0, y0 = 0, px = 0, py = 0
  const to = (x, y) => { edges.push([px, py, x, y]); px = x; py = y }
  const nums = d.match(/[MLQZ]|-?[\d.]+/g) || []
  for (let i = 0; i < nums.length;) {
    const c = nums[i++]
    if (c === 'M') { if (px !== x0 || py !== y0) to(x0, y0); px = x0 = +nums[i++]; py = y0 = +nums[i++] }
    else if (c === 'L') to(+nums[i++], +nums[i++])
    else if (c === 'Q') {
      const cx = +nums[i++], cy = +nums[i++], ex = +nums[i++], ey = +nums[i++], sx = px, sy = py
      for (let t = 0.125; t <= 1; t += 0.125) {
        const u = 1 - t
        to(u * u * sx + 2 * u * t * cx + t * t * ex, u * u * sy + 2 * u * t * cy + t * t * ey)
      }
    } else if (c === 'Z') to(x0, y0)
  }
  const mask = new Float32Array(cols * rows)
  for (let r = 0; r < rows; r++) {
    const y = (r / (rows - 1)) * height
    const cross = []
    for (const [ax, ay, bx, by] of edges) {
      if ((ay <= y) === (by <= y)) continue
      cross.push([ax + (y - ay) / (by - ay) * (bx - ax), by > ay ? 1 : -1])
    }
    cross.sort((a, b) => a[0] - b[0])
    // Nonzero winding: inside wherever the running sum is not zero.
    let wind = 0
    for (let j = 0; j < cross.length - 1; j++) {
      wind += cross[j][1]
      if (!wind) continue
      const c0 = Math.ceil(cross[j][0] / width * (cols - 1)), c1 = Math.floor(cross[j + 1][0] / width * (cols - 1))
      for (let c = Math.max(0, c0); c <= Math.min(cols - 1, c1); c++) mask[r * cols + c] = 1
    }
  }
  return soft >= 1 ? blur(mask, cols, rows, Math.round(soft)) : mask
}

// A box blur, run twice, of the given radius in cells.
function blur(a, cols, rows, r) {
  let src = a
  for (let pass = 0; pass < 4; pass++) {
    const out = new Float32Array(src.length), horiz = pass % 2 === 0
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      let s = 0, n = 0
      for (let k = -r; k <= r; k++) {
        const xx = horiz ? x + k : x, yy = horiz ? y : y + k
        if (xx < 0 || yy < 0 || xx >= cols || yy >= rows) continue
        s += src[yy * cols + xx]; n++
      }
      out[y * cols + x] = s / n
    }
    src = out
  }
  return src
}
