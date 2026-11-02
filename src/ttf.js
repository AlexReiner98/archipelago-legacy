// Read a TrueType font's outlines: enough of head, hhea, hmtx, cmap (format 4),
// loca and glyf to turn a line of text into SVG path data.
export function font(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const tables = {}
  for (let i = 0, n = v.getUint16(4); i < n; i++) {
    const at = 12 + 16 * i
    const tag = String.fromCharCode(...bytes.subarray(at, at + 4))
    tables[tag] = v.getUint32(at + 8)
  }
  const unitsPerEm = v.getUint16(tables.head + 18)
  const longLoca = v.getInt16(tables.head + 50) === 1
  const metrics = v.getUint16(tables.hhea + 34)
  const ascent = v.getInt16(tables.hhea + 4)
  const glyphs = cmap(v, tables.cmap)

  const advance = g => v.getUint16(tables.hmtx + 4 * Math.min(g, metrics - 1))
  const offset = g => longLoca ? v.getUint32(tables.loca + 4 * g) : 2 * v.getUint16(tables.loca + 2 * g)

  // A glyph's contours, each a list of { x, y, on } in font units.
  function contours(g) {
    const start = tables.glyf + offset(g), end = tables.glyf + offset(g + 1)
    if (start === end) return []
    const count = v.getInt16(start)
    if (count < 0) return composite(start + 10)
    const ends = []
    for (let i = 0; i < count; i++) ends.push(v.getUint16(start + 10 + 2 * i))
    const total = ends.at(-1) + 1
    let p = start + 10 + 2 * count
    p += 2 + v.getUint16(p)
    const flags = []
    while (flags.length < total) {
      const f = v.getUint8(p++)
      flags.push(f)
      if (f & 8) for (let r = v.getUint8(p++); r > 0; r--) flags.push(f)
    }
    const read = (short, same) => {
      const out = []
      let at = 0
      for (const f of flags) {
        if (f & short) { const d = v.getUint8(p++); at += f & same ? d : -d }
        else if (!(f & same)) { at += v.getInt16(p); p += 2 }
        out.push(at)
      }
      return out
    }
    const xs = read(2, 16), ys = read(4, 32)
    const out = []
    let from = 0
    for (const e of ends) {
      out.push(flags.slice(from, e + 1).map((f, i) => ({ x: xs[from + i], y: ys[from + i], on: !!(f & 1) })))
      from = e + 1
    }
    return out
  }

  // A composite glyph: its parts moved by their offsets (scaled parts are read as unscaled).
  function composite(p) {
    const out = []
    for (;;) {
      const flags = v.getUint16(p), g = v.getUint16(p + 2)
      p += 4
      let dx, dy
      if (flags & 1) { dx = v.getInt16(p); dy = v.getInt16(p + 2); p += 4 }
      else { dx = v.getInt8(p); dy = v.getInt8(p + 1); p += 2 }
      if (flags & 8) p += 2
      else if (flags & 64) p += 4
      else if (flags & 128) p += 8
      for (const c of contours(g)) out.push(c.map(q => ({ ...q, x: q.x + dx, y: q.y + dy })))
      if (!(flags & 32)) return out
    }
  }

  return {
    unitsPerEm, ascent,
    // Path data for a line of text, its baseline at y, its left at x, at size px;
    // track adds space after each letter, as a share of the size.
    line(text, { x = 0, y = 0, size = 100, track = 0 } = {}) {
      const s = size / unitsPerEm
      let pen = x, d = ''
      for (const ch of text) {
        const g = glyphs.get(ch.codePointAt(0)) ?? 0
        for (const c of contours(g)) d += contour(c, pen, y, s)
        pen += advance(g) * s + track * size
      }
      return { d, width: pen - x - track * size }
    },
  }
}

function cmap(v, at) {
  const map = new Map()
  for (let i = 0, n = v.getUint16(at + 2); i < n; i++) {
    const platform = v.getUint16(at + 4 + 8 * i), encoding = v.getUint16(at + 6 + 8 * i)
    const sub = at + v.getUint32(at + 8 + 8 * i)
    if (platform !== 3 || encoding !== 1 || v.getUint16(sub) !== 4) continue
    const segs = v.getUint16(sub + 6) / 2
    const ends = sub + 14, starts = ends + 2 * segs + 2, deltas = starts + 2 * segs, ranges = deltas + 2 * segs
    for (let k = 0; k < segs; k++) {
      const end = v.getUint16(ends + 2 * k), start = v.getUint16(starts + 2 * k)
      const delta = v.getInt16(deltas + 2 * k), range = v.getUint16(ranges + 2 * k)
      for (let c = start; c <= end && c !== 0xffff; c++) {
        let g
        if (range === 0) g = (c + delta) & 0xffff
        else {
          g = v.getUint16(ranges + 2 * k + range + 2 * (c - start))
          if (g) g = (g + delta) & 0xffff
        }
        map.set(c, g)
      }
    }
    return map
  }
  return map
}

// One contour as path data: quadratic curves, off-curve pairs meeting at their midpoint.
function contour(points, x, y, s) {
  const P = q => [+(x + q.x * s).toFixed(1), +(y - q.y * s).toFixed(1)]
  const n = points.length
  if (!n) return ''
  let first = points.findIndex(q => q.on)
  let start
  if (first < 0) { const a = points[0], b = points[1 % n]; start = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, on: true }; first = 0 }
  else start = points[first]
  let d = `M${P(start).join(' ')}`
  let ctrl = null
  for (let i = 1; i <= n; i++) {
    const q = points[(first + i) % n]
    if (q.on) {
      d += ctrl ? `Q${P(ctrl).join(' ')} ${P(q).join(' ')}` : `L${P(q).join(' ')}`
      ctrl = null
    } else if (ctrl) {
      const mid = { x: (ctrl.x + q.x) / 2, y: (ctrl.y + q.y) / 2 }
      d += `Q${P(ctrl).join(' ')} ${P(mid).join(' ')}`
      ctrl = q
    } else ctrl = q
  }
  if (ctrl) d += `Q${P(ctrl).join(' ')} ${P(start).join(' ')}`
  return d + 'Z'
}
