// Ridges, smooth: the ridges drawing rebuilt from scratch so that every dial moves the land
// continuously. Land is a smooth noise field in x, y and time; the seed is a place in that
// field, not a fresh draw; colours climb with height. So any change, time included, reshapes
// the islands gradually: they grow, pinch off and merge, never jump. One module, no imports:
// it is a layout's drawing code as it stands.

// ---- looks: each palette's land colours run from the lowest band to the peaks ----
const LOOKS = [
  { key: 'oldChart', name: 'Old chart', paper: '#efe3c4', ink: '#3b2a1a', ground: '#e8d9b5',
    // As the rebuild paints Old chart, colour for colour, weighted by how much of it shows.
    land: ['#d6a434', '#e6cf9c', '#676d23', '#f5e4bb', '#c16420', '#ae8b3d', '#d8826b', '#8c9a49', '#784c19'],
    weights: [12, 10.6, 9.3, 7.5, 7.1, 6.4, 5.8, 4.6, 3.3], water: ['#5e716c', '#bccdc8'], shallows: ['#b3c6c2', '#bccbc3', '#c3cfbc'] },
  { key: 'polarSurvey', name: 'Polar survey', paper: '#f7f9fa', ink: '#1c2a33', ground: '#eef2f4',
    land: ['#3e4c55', '#6f8794', '#a9c2cf', '#d5e2e9', '#f7f9fa'], water: ['#7fd0e0', '#cdeef3'] },
  { key: 'seaChart', name: 'Modern sea chart', paper: '#ffffff', ink: '#111111', ground: '#ffffff',
    land: ['#9c8a55', '#cdb36a', '#e7cf86', '#f3e3a8'], water: ['#8fc8ea', '#d6ecf9'] },
  { key: 'topoSurvey', name: 'Topographic survey', paper: '#fbfaf6', ink: '#7a4a24', ground: '#fbfaf6',
    land: ['#6f9a57', '#a9c98a', '#d9e8c4', '#c9b49a', '#9d8a76', '#e9e4dc'], water: ['#5bb5e0', '#bfe2f3'] },
  { key: 'orbit', name: 'Orbit', paper: '#e9edf2', ink: '#0b0e14', ground: '#0b0e14',
    land: ['#8c1c30', '#c8283c', '#e0566a', '#a99a80', '#d9c7a6', '#f2efe9'], water: ['#123a5c', '#2b9fc4'] },
  { key: 'deepSounding', name: 'Deep sounding', paper: '#dfeaf5', ink: '#07142a', ground: '#07142a',
    land: ['#3b2a6b', '#2c5f9e', '#1f9aa8', '#4cc38a', '#c7e34d', '#f2c14e'], water: ['#0e2a52', '#1c4880'] },
]
const lookOf = key => LOOKS.find(l => l.key === key) ?? LOOKS[0]
// A land colour for a noise value in -1..1, each colour as likely as its weight. Noise bunches near 0,
// so it is spread first; a smooth value gives the same colour until it crosses a step.
// The three shallows, deepest first: from the look's deep water to its shallow, as the rebuild lightens them.
const mix = (p, q, t) => '#' + [0, 1, 2].map(k => Math.round(parseInt(p.slice(1 + 2 * k, 3 + 2 * k), 16) * (1 - t) + parseInt(q.slice(1 + 2 * k, 3 + 2 * k), 16) * t).toString(16).padStart(2, '0')).join('')
const shallowsOf = look => look.shallows ?? [mix(look.water[0], look.water[1], 0.25), mix(look.water[0], look.water[1], 0.6), look.water[1]]
const snowOf = look => look.snow ?? look.land.reduce((m, col) => (luma(col) > luma(m) ? col : m))
function pick(look, n) {
  const ws = look.weights ?? look.land.map(() => 1), total = ws.reduce((a, b) => a + b, 0)
  let u = Math.min(0.9999, Math.max(0, 0.5 + 0.5 * Math.tanh(n * 2.2))) * total
  for (let i = 0; i < ws.length; i++) { u -= ws[i]; if (u < 0) return look.land[i] }
  return look.land.at(-1)
}
const luma = hex => { const n = parseInt(hex.slice(1), 16); return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) }

// ---- the dials, as data: every one a number or a tick that moves the picture continuously ----
const DIALS = [
  { head: 'Look' },
  { key: 'look', kind: 'looks' },
  { head: 'Land' },
  { key: 'place', label: 'Place', min: 0, max: 100, step: 0.1 },
  { key: 'land', label: 'Land', min: 0, max: 1, step: 0.01 },
  { key: 'size', label: 'Island size', min: 0.5, max: 4, step: 0.05 },
  { key: 'chains', label: 'Archipelagos', min: 0, max: 1.5, step: 0.01 },
  { key: 'strung', label: 'Strung', min: 0, max: 1, step: 0.01 },
  { key: 'rough', label: 'Rough coasts', min: 0, max: 1, step: 0.01 },
  { key: 'edges', label: 'Edges', min: 0, max: 2, step: 0.01 },
  { head: 'Rows' },
  { key: 'rows', label: 'Rows', min: 30, max: 200, step: 1 },
  { key: 'height', label: 'Height', min: 0.2, max: 4, step: 0.05 },
  { key: 'peaks', label: 'Peaks', min: 0, max: 1, step: 0.01 },
  { key: 'soft', label: 'Soft tops', min: 0, max: 1, step: 0.01 },
  { key: 'snow', label: 'Snow line', min: 0.3, max: 2, step: 0.01 },
  { key: 'taper', label: 'Front taper', min: 0.2, max: 4, step: 0.05 },
  { key: 'slope', label: 'Slope', min: 0.1, max: 2, step: 0.01 },
  { key: 'foothills', label: 'Foothills', min: 0, max: 1, step: 0.01 },
  { key: 'bands', label: 'Bands', min: 1, max: 4, step: 1 },
  { key: 'shallows', label: 'Shallows reach', min: 0, max: 1, step: 0.01 },
  { key: 'lineWeight', label: 'Line weight', min: 0, max: 3, step: 0.05 },
  { key: 'swell', label: 'Shallows', kind: 'check' },
  { head: 'Name' },
  { key: 'name', label: 'Name', kind: 'check' },
  { key: 'clearing', label: 'Clearing', min: 0, max: 2, step: 0.01 },
  { head: 'Morph' },
  { key: 'time', label: 'Time', min: 0, max: 50, step: 0.01 },
  { key: 'play', label: 'Play', kind: 'check' },
  { key: 'speed', label: 'Speed', min: 0.02, max: 1, step: 0.01 },
  { head: 'Sweep' },
  { key: 'sweep', label: 'Sweep between looks', kind: 'check' },
  { key: 'sweepSeconds', label: 'Seconds a look', min: 1, max: 8, step: 0.5 },
]
const START = {
  look: 'oldChart', place: 15, land: 0.6, size: 4, chains: 0.5, strung: 0.4, rough: 0.15, edges: 1.3,
  rows: 165, height: 3, slope: 0.75, taper: 1.4, soft: 0.3, snow: 0.7, snowAt: 0.5, peaks: 0.75, foothills: 0.6, bands: 2, shallows: 0.5, lineWeight: 0.6, swell: true,
  name: true, clearing: 1, time: 0, play: false, speed: 0.15, sweep: false, sweepSeconds: 3,
}

// ---- smooth noise in three dimensions: value noise on a hashed lattice, quintic between ----
function hash(x, y, z) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295 * 2 - 1
}
const fade = t => t * t * t * (t * (t * 6 - 15) + 10)
// Written out with no closures: it runs some 150,000 times a frame.
function noise(x, y, z) {
  const x0 = Math.floor(x), y0 = Math.floor(y), z0 = Math.floor(z), x1 = x0 + 1, y1 = y0 + 1, z1 = z0 + 1
  const u = fade(x - x0), v = fade(y - y0), w = fade(z - z0)
  const a0 = hash(x0, y0, z0), a1 = hash(x1, y0, z0), a2 = hash(x0, y1, z0), a3 = hash(x1, y1, z0)
  const b0 = hash(x0, y0, z1), b1 = hash(x1, y0, z1), b2 = hash(x0, y1, z1), b3 = hash(x1, y1, z1)
  const ya = a0 + (a1 - a0) * u, yb = a2 + (a3 - a2) * u, za = ya + (yb - ya) * v
  const yc = b0 + (b1 - b0) * u, yd = b2 + (b3 - b2) * u, zb = yc + (yd - yc) * v
  return za + (zb - za) * w
}
function fbm(x, y, z, octaves, rough) {
  let sum = 0, amp = 1, norm = 0, f = 1
  for (let o = 0; o < octaves; o++) { sum += amp * noise(x * f, y * f, z * f + o * 17.3); norm += amp; amp *= 0.35 + 0.3 * rough; f *= 2.03 }
  return sum / norm
}
const smooth01 = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))

// ---- the picture: rows of land profiles over a field, drawn back to front ----
const W = 1200, H = 630, M = 60

// The land's value at a point: above 0 is land. Every input moves it continuously.
function fieldAt(x, y, d, clear) {
  const s = d.size / 300, p = d.place * 0.37, t = d.time * 0.25
  const detail = fbm(x * s + p, y * s * 0.8 - p * 0.6, t, 4, d.rough)
  const blob = noise(x * s * 0.28 + 31.7 + p * 0.3, y * s * 0.28 + 7.1, t * 0.4 + 5)
  // Strung: the land drawn to the crests of a slow field, so islands line up in chains as archipelagos do
  // along a ridge under the sea; 0 leaves them clustered. Both are smooth, so the blend is too.
  const crest = 0.5 - 3 * Math.abs(noise(x * s * 0.22 + 3.3 - p * 0.2, y * s * 0.36 + 51.9, t * 0.3 + 9))
  const big = blob + (crest - blob) * d.strung
  let f = 0.75 * detail + d.chains * 0.55 * big + (d.land - 0.5) * 0.9
  const e = Math.min(x - M, W - M - x, y - M, H - M - y) / 110
  f -= d.edges * 0.6 * (1 - smooth01(e))
  if (clear) f -= d.clearing * 0.9 * clear(x, y)
  return f
}

// The name's clearing: 1 inside a padded box round the words, easing to 0 beyond it.
function clearingOf(box) {
  if (!box) return null
  return (x, y) => {
    const dx = Math.max(box.x0 - x, 0, x - box.x1), dy = Math.max(box.y0 - y, 0, y - box.y1)
    return 1 - smooth01(Math.hypot(dx, dy) / 70)
  }
}

// Each row's runs of land and shallows, sampled across, their ends found where the field crosses.
function rowsOf(d, box) {
  // Rows count as the rebuild counts them: per 880 px of drawable height, so 165 is some 96 rows here.
  const R = Math.max(1, Math.round(d.rows * (H - 120) / 880)), gap = (H - 2 * M) / R, step = 3, clear = d.name ? clearingOf(box) : null
  const xs = []
  for (let x = M; x <= W - M; x += step) xs.push(x)
  // Shallows, as the rebuild makes them: a shelf rising from 0 a little out to sea to 1 at the coast,
  // carried out along the row and fading as it goes, so the strips reach further across than down.
  const Rr = 0.1 * d.shallows, ext = Math.max(1, Math.round(28 * d.shallows))
  const fs = []
  for (let r = 0; r < R; r++) fs.push(xs.map(x => fieldAt(x, M + (r + 0.5) * gap, d, clear)))
  // How far below each point the coast is, found where the field crosses 0 between rows, so it
  // moves continuously: the rows near an island's front edge rise less, and the island tapers to the sea.
  const DEEP = 12
  const rows = []
  for (let r = 0; r < R; r++) {
    const f = fs[r], down = f.map((v, i) => {
      let prev = v
      for (let j = 1; j <= DEEP; j++) {
        const nv = r + j < R ? fs[r + j][i] : -1
        if (nv <= 0) return (j - 1 + prev / (prev - nv)) * gap
        prev = nv
      }
      return DEEP * gap
    })
    let shelf = null
    if (Rr > 0) {
      const s0 = f.map(v => smooth01((v + Rr) / Rr))
      shelf = s0.map((_, i) => {
        let m = 0
        for (let j = Math.max(0, i - ext); j <= Math.min(s0.length - 1, i + ext); j++) m = Math.max(m, s0[j] * (1 - Math.abs(j - i) / (ext + 1)))
        return m
      })
    }
    rows.push({ y: M + (r + 0.5) * gap, gap, land: runs(xs, f, 0, down), shallow: shelf ? [0.02, 0.4, 0.75].map(t => runs(xs, shelf, t)) : [] })
  }
  return rows
}
function runs(xs, f, level, down) {
  const out = []
  let cur = null
  const cross = i => xs[i - 1] + (level - f[i - 1]) / (f[i] - f[i - 1]) * (xs[i] - xs[i - 1])
  for (let i = 0; i < xs.length; i++) {
    const on = f[i] > level
    if (on && !cur) cur = { pts: i ? [[cross(i), 0, 0]] : [[xs[0], f[0], down?.[0] ?? 0]] }
    if (on) cur.pts.push([xs[i], f[i], down?.[i] ?? 0])
    if (!on && cur) { cur.pts.push([cross(i), 0, 0]); out.push(cur); cur = null }
  }
  if (cur) out.push(cur)
  return out
}

// ---- painting ----
function paintPicture(ctx, d, look, rows, box, { x, y, k }) {
  const light = luma(look.ground) > 140
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(k, k)
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip()
  ctx.fillStyle = look.ground
  ctx.fillRect(0, 0, W, H)
  ctx.lineJoin = 'round'
  const lw = d.lineWeight, B = Math.round(d.bands)
  rows.forEach((row, r) => {
    const peak = row.gap * d.height * 1.8
    // Shallows: three depths of thin strips along the row, each as high as the shelf under it, the
    // nearest the coast palest and on top; inked thinly, as the rebuild's are.
    if (d.swell) {
      const cols = shallowsOf(look)
      row.shallow.forEach((rs, depth) => {
        for (const run of rs) {
          ctx.beginPath()
          ctx.moveTo(run.pts[0][0], row.y)
          for (const [px, v] of run.pts) ctx.lineTo(px, row.y - row.gap * (0.3 + 0.35 * Math.max(0, v)))
          ctx.lineTo(run.pts.at(-1)[0], row.y)
          ctx.closePath()
          ctx.fillStyle = cols[depth]; ctx.fill()
          if (lw > 0) { ctx.strokeStyle = look.ink; ctx.lineWidth = 0.5 * lw; ctx.stroke() }
        }
      })
    }
    // The land: each run a ridge whose sides rise no steeper than the slope from the coast, so a small island
    // is a pointed tent and a large one follows the field; filled in one colour, with a second band inside.
    const sp = 1 / (11 + 30 / d.size)
    const h = v => peak * Math.pow(Math.min(1.6, Math.max(0, v) * 5), 0.8)
    for (const raw of row.land) {
      const a = raw.pts[0][0], b = raw.pts.at(-1)[0], vs = raw.pts.map(([, v]) => v), k = 2
      // Summits: the land's height times a ridged noise (1 - |n|) raised high, so it spikes at a few crests.
      const P = raw.pts.map(([px], i) => {
        let s = 0, n2 = 0
        for (let j = Math.max(0, i - k); j <= Math.min(vs.length - 1, i + k); j++) { s += vs[j]; n2++ }
        const n = 1 - Math.abs(noise(px * sp + d.place * 0.37, row.y * sp * 1.3, d.time * 0.25 + 21))
        return h(s / n2) * (1 - d.peaks + d.peaks * Math.pow(n, 6))
      })
      // Each summit spreads into a tent no steeper than the slope (the envelope, both ways), and no tent
      // climbs faster from the coast either: hills with straight sides and sea between them, as on the oracle.
      const xs2 = raw.pts.map(p => p[0]), E = P.slice()
      for (let i = 1; i < E.length; i++) E[i] = Math.max(E[i], E[i - 1] - d.slope * (xs2[i] - xs2[i - 1]))
      for (let i = E.length - 2; i >= 0; i--) E[i] = Math.max(E[i], E[i + 1] - d.slope * (xs2[i + 1] - xs2[i]))
      const all = xs2.map((px, i) => [px, Math.min(E[i], d.slope * Math.min(px - a, b - px), d.taper * raw.pts[i][2]), raw.pts[i][1]])
      // Soft: the tops eased a little, so a summit rounds off rather than ending in a needle.
      for (let pass = 0; pass < 2 && d.soft > 0; pass++) {
        const v0 = all.map(p => p[1])
        for (let i = 1; i < all.length - 1; i++) all[i][1] = v0[i] + d.soft * ((v0[i - 1] + v0[i] + v0[i + 1]) / 3 - v0[i])
      }
      // Split where the profile meets the sea, so each hill takes a colour of its own.
      const hills = []
      let cur = null
      for (const p of all) {
        if (p[1] > 0.25) { if (!cur) hills.push(cur = []); cur.push(p) } else if (cur) { cur.push(p); cur = null }
      }
      for (const pts of hills) {
      if (pts.length < 2) continue
      const top = Math.max(...pts.map(p => p[1]))
      if (top < row.gap * 1.2) continue
      // A hill's colour is read at its summit, so when two hills part or meet, the taller keeps its colour.
      const a = pts[0][0], b = pts.at(-1)[0], cx = pts.reduce((m, p) => (p[1] > m[1] ? p : m))[0]
      for (let band = 0; band < B; band++) {
        const drop = band * Math.max(row.gap * 1.6, top * 0.28)
        if (band && top - drop < row.gap * 0.8) break
        ctx.beginPath()
        ctx.moveTo(a, row.y)
        for (const [px, v] of pts) ctx.lineTo(px, row.y - Math.max(0, v - drop))
        ctx.lineTo(b, row.y)
        ctx.closePath()
        ctx.fillStyle = pick(look, noise(cx * 0.012 + band * 7.3, r * 0.83, 4.4 + band))
        ctx.fill()
        // Only the skyline is inked, never the foot: a line along the base would hatch the island dark.
        if (lw > 0) {
          ctx.beginPath()
          let on = false
          for (const [px, v] of pts) {
            const yv = row.y - Math.max(0, v - drop)
            if (v - drop > 0) { on ? ctx.lineTo(px, yv) : ctx.moveTo(px, yv); on = true } else on = false
          }
          ctx.strokeStyle = look.ink; ctx.lineWidth = lw; ctx.stroke()
        }
      }
      // Foothills, as the rebuild draws them: small rounded mounds in another colour inside the hill, where a
      // finer noise rises; each no higher than the hill over it, so it reads as a lower hill in front.
      if (d.foothills > 0) {
        const fp = 1 / 14, fh = pts.map(([px, v]) => {
          const q = noise(px * fp + d.place * 0.37, row.y * fp * 1.7, d.time * 0.25 + 41)
          return Math.min(v - 0.6, top * 0.55 * smooth01((q - 0.35 + 0.25 * d.foothills) / 0.35))
        })
        // Their sides climb no faster than a hill's, so a mound swells out of the slope, never a wall.
        for (let i = 1; i < fh.length; i++) fh[i] = Math.min(fh[i], fh[i - 1] + d.slope * (pts[i][0] - pts[i - 1][0]))
        for (let i = fh.length - 2; i >= 0; i--) fh[i] = Math.min(fh[i], fh[i + 1] + d.slope * (pts[i + 1][0] - pts[i][0]))
        let s = -1
        for (let i = 0; i <= pts.length; i++) {
          const on = i < pts.length && fh[i] > 0.5
          if (on && s < 0) s = i
          if (!on && s >= 0) {
            const e = i - 1
            if (e - s >= 2 && Math.max(...fh.slice(s, e + 1)) > row.gap * 0.9) {
              ctx.beginPath()
              ctx.moveTo(pts[s][0], row.y)
              for (let j = s; j <= e; j++) ctx.lineTo(pts[j][0], row.y - Math.max(0, fh[j]))
              ctx.lineTo(pts[e][0], row.y)
              ctx.closePath()
              const mx = pts[s + fh.slice(s, e + 1).indexOf(Math.max(...fh.slice(s, e + 1)))][0]
              ctx.fillStyle = pick(look, noise(mx * 0.012 + 19.1, r * 0.83, 9.4))
              ctx.fill()
              if (lw > 0) { ctx.strokeStyle = look.ink; ctx.lineWidth = lw; ctx.stroke() }
            }
            s = -1
          }
        }
      }
      // Snow: what rises above the snow line is the look's lightest colour, as the oracle's high peaks are.
      // The snow line falls only where the land itself is high, so snow gathers on the highest island, not on every tip.
      const high = Math.max(...pts.map(p => p[2] ?? 0)), line = peak * (d.snow + 6 * Math.max(0, d.snowAt - high))
      if (d.snow < 2 && top > line + 0.5) {
        ctx.beginPath()
        let open = false
        for (let i = 0; i < pts.length; i++) {
          const [px, v] = pts[i]
          if (v > line) {
            if (!open) { const [qx, qv] = pts[i - 1] ?? pts[i]; const sx = qv < line ? qx + (line - qv) / (v - qv) * (px - qx) : px; ctx.moveTo(sx, row.y - line); open = true }
            ctx.lineTo(px, row.y - v)
          } else if (open) {
            const [qx, qv] = pts[i - 1]; ctx.lineTo(qx + (qv - line) / (qv - v) * (px - qx), row.y - line); ctx.closePath(); open = false
          }
        }
        if (open) { ctx.lineTo(pts.at(-1)[0], row.y - line); ctx.closePath() }
        ctx.fillStyle = snowOf(look)
        ctx.fill()
        if (lw > 0) { ctx.strokeStyle = look.ink; ctx.lineWidth = 0.8 * lw; ctx.stroke() }
      }
      }
    }
  })
  if (d.name && box) {
    ctx.fillStyle = light ? look.ink : look.paper
    ctx.font = box.font
    ctx.textAlign = 'center'
    ctx.textBaseline = 'alphabetic'
    ctx.letterSpacing = `${box.spacing}px`
    ctx.fillText(box.text, W / 2 + box.spacing / 2, box.base)
    ctx.letterSpacing = '0px'
  }
  ctx.restore()
}

// Where the name stands, measured once for its clearing and its painting.
function nameBox(ctx, d) {
  if (!d.name) return null
  const px = Math.round(H * 0.125), spacing = Math.round(px * 0.54), text = 'ARCHIPELAGO'
  const font = `italic 400 ${px}px Georgia, "Times New Roman", serif`
  ctx.save(); ctx.font = font; ctx.letterSpacing = `${spacing}px`
  const w = ctx.measureText(text).width
  ctx.restore()
  const base = H / 2 + px * 0.35
  // The clearing runs the sheet's whole width, as the oracle's does: land above the name and below it.
  return { text, font, spacing, base, x0: Math.min(M, W / 2 - w / 2), x1: Math.max(W - M, W / 2 + w / 2), y0: base - px * 0.75, y1: base + px * 0.1 }
}

// ---- the panel: a flat list of dials at the left ----
function paintPanel(ctx, d, height, scroll, c, hits) {
  const width = 260, pad = 16
  ctx.save()
  ctx.fillStyle = c.panel; ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = c.line; ctx.fillRect(width - 1, 0, 1, height)
  ctx.beginPath(); ctx.rect(0, 0, width - 1, height); ctx.clip()
  ctx.translate(0, -scroll)
  ctx.textBaseline = 'middle'
  ctx.fillStyle = c.text; ctx.font = '600 15px system-ui, sans-serif'
  ctx.fillText('Ridges, smooth', pad, 26)
  let y = 48
  for (const dial of DIALS) {
    if (dial.head) {
      ctx.fillStyle = c.muted; ctx.font = '600 11px system-ui, sans-serif'
      ctx.fillText(dial.head.toUpperCase().split('').join(' '), pad, y + 14)
      y += 30; continue
    }
    if (dial.kind === 'looks') {
      LOOKS.forEach((l, i) => {
        const x0 = pad + (i % 3) * 76, y0 = y + Math.floor(i / 3) * 40
        ctx.fillStyle = l.ground; ctx.fillRect(x0, y0, 70, 18)
        l.land.forEach((col, j) => { ctx.fillStyle = col; ctx.fillRect(x0 + 4 + j * (62 / l.land.length), y0 + 4, 62 / l.land.length, 10) })
        if (d.look === l.key) { ctx.fillStyle = c.accent; ctx.fillRect(x0, y0 + 20, 70, 2) }
        ctx.fillStyle = d.look === l.key ? c.text : c.muted; ctx.font = '11px system-ui, sans-serif'
        ctx.fillText(fit(ctx, l.name, 70), x0, y0 + 30)
        hits.push({ x0, x1: x0 + 70, y0, y1: y0 + 36, act: v => { v.look = l.key } })
      })
      y += Math.ceil(LOOKS.length / 3) * 40 + 4; continue
    }
    if (dial.kind === 'check') {
      ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.strokeRect(pad + 0.5, y + 7.5, 12, 12)
      if (d[dial.key]) { ctx.fillStyle = c.accent; ctx.fillRect(pad + 3, y + 10, 7, 7) }
      ctx.fillStyle = c.text; ctx.font = '13px system-ui, sans-serif'; ctx.fillText(dial.label, pad + 20, y + 14)
      hits.push({ x0: pad, x1: width - pad, y0: y + 2, y1: y + 26, act: v => { v[dial.key] = !v[dial.key] } })
      y += 28; continue
    }
    const x0 = pad, x1 = width - pad, v = d[dial.key], t = (v - dial.min) / (dial.max - dial.min)
    ctx.fillStyle = c.text; ctx.font = '13px system-ui, sans-serif'; ctx.fillText(dial.label, x0, y + 12)
    ctx.fillStyle = c.muted; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'right'
    ctx.fillText(String(Math.abs(v) >= 10 ? Math.round(v) : +v.toFixed(2)), x1, y + 12); ctx.textAlign = 'left'
    const ty = y + 30
    ctx.fillStyle = c.line; ctx.fillRect(x0, ty - 1.5, x1 - x0, 3)
    ctx.fillStyle = c.accent; ctx.fillRect(x0, ty - 1.5, (x1 - x0) * t, 3)
    ctx.beginPath(); ctx.arc(x0 + (x1 - x0) * t, ty, 7, 0, 2 * Math.PI); ctx.fill()
    hits.push({ x0: x0 - 8, x1: x1 + 8, y0: ty - 12, y1: ty + 12, dial, track: [x0, x1] })
    y += 44
  }
  ctx.restore()
  return y + pad
}
function fit(ctx, text, room) {
  if (ctx.measureText(text).width <= room) return text
  while (text.length > 1 && ctx.measureText(text + '…').width > room) text = text.slice(0, -1)
  return text + '…'
}
const snap = (dial, v) => {
  const s = dial.min + Math.round((v - dial.min) / dial.step) * dial.step
  return +Math.max(dial.min, Math.min(dial.max, s)).toFixed(String(dial.step).split('.')[1]?.length ?? 0)
}

// ---- the drawing ----
export default function draw({ canvas, theme, size, on, cursor }) {
  const ctx = canvas.getContext('2d')
  const d = { ...START }
  const c = { panel: theme?.inner ?? '#1d1d1b', line: theme?.line ?? '#3a3a36', text: theme?.text ?? '#e7e4e0', muted: theme?.muted ?? '#9a978f', accent: '#3198e8' }
  const around = theme?.dark === false ? '#f6f5f2' : '#161614'
  let hits = [], scroll = 0, tall = 0, drag = null, timer = 0, last = Date.now(), area = null
  const t0 = Date.now()

  // The land is made again only when a dial that shapes it moves: a look or a sweep only repaints it.
  const SHAPES = ['place', 'land', 'size', 'chains', 'strung', 'rough', 'edges', 'rows', 'shallows', 'name', 'clearing', 'time']
  let made = null
  function picture() {
    const key = SHAPES.map(k => d[k]).join('|')
    if (made?.key === key) return made
    const box = nameBox(ctx, d)
    made = { key, box, rows: rowsOf(d, box) }
    return made
  }
  function frame() {
    const { width, height, dpr = 1 } = size
    if (canvas.width !== Math.round(width * dpr)) canvas.width = Math.round(width * dpr)
    if (canvas.height !== Math.round(height * dpr)) canvas.height = Math.round(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = around; ctx.fillRect(0, 0, width, height)
    const roomW = width - 260 - 40, roomH = height - 40
    const k = Math.max(0.01, Math.min(roomW / W, roomH / H, 1))
    area = { x: 260 + 20 + (roomW - W * k) / 2, y: 20 + (roomH - H * k) / 2, k }
    const p = picture()
    if (!d.sweep) paintPicture(ctx, d, lookOf(d.look), p.rows, p.box, area)
    else {
      // The sweep: this look, then the next behind a line crossing down or across, turn about.
      const order = [d.look, ...LOOKS.map(l => l.key).filter(k2 => k2 !== d.look)]
      const per = d.sweepSeconds * 1000, at = (Date.now() - t0) % (order.length * per)
      const i = Math.floor(at / per), u = smooth01(((at - i * per) / per - 0.55) / 0.45)
      const now = lookOf(order[i]), next = lookOf(order[(i + 1) % order.length]), down = i % 2 === 0
      paintPicture(ctx, d, now, p.rows, p.box, area)
      if (u > 0) {
        const w = W * area.k, h = H * area.k, reach = (down ? h : w) * u
        ctx.save(); ctx.beginPath()
        down ? ctx.rect(area.x, area.y, w, reach) : ctx.rect(area.x, area.y, reach, h)
        ctx.clip(); paintPicture(ctx, d, next, p.rows, p.box, area); ctx.restore()
        if (u < 1) {
          ctx.fillStyle = luma(next.ground) > 140 ? next.ink : next.paper
          down ? ctx.fillRect(area.x, area.y + reach - 1, w, 2) : ctx.fillRect(area.x + reach - 1, area.y, 2, h)
        }
      }
    }
    hits = []
    tall = paintPanel(ctx, d, height, scroll, c, hits)
    if (tall > height) { ctx.fillStyle = c.muted; ctx.fillRect(256, (scroll / tall) * height, 3, (height / tall) * height) }
  }
  // One frame at a time, never queued behind another, and after each a rest as long as it took:
  // where the drawing shares the page's thread, the page always keeps half of it.
  let queued = false, took = 0
  function changed() {
    if (queued) return
    queued = true
    timer = setTimeout(loop, Math.max(16, took))
  }
  function loop() {
    queued = false
    const now = Date.now(), dt = Math.min(0.1, (now - last) / 1000)
    last = now
    if (d.play) d.time = +((d.time + dt * d.speed * 4) % 50).toFixed(3)
    frame()
    took = Date.now() - now
    if (d.play || d.sweep) changed()
  }
  const hitAt = (x, y) => (x < 260 ? hits.find(h => x >= h.x0 && x <= h.x1 && y + scroll >= h.y0 && y + scroll <= h.y1) : undefined)
  const set = (h, x) => { d[h.dial.key] = snap(h.dial, h.dial.min + Math.max(0, Math.min(1, (x - h.track[0]) / (h.track[1] - h.track[0]))) * (h.dial.max - h.dial.min)) }

  on?.('pointerdown', e => {
    const h = hitAt(e.x, e.y)
    if (!h) return
    if (h.track) { drag = h; set(h, e.x) } else h.act(d)
    changed()
  })
  on?.('pointermove', e => {
    if (drag) { set(drag, e.x); changed(); return }
    cursor?.(hitAt(e.x, e.y) ? 'pointer' : 'default')
  })
  on?.('pointerup', () => { drag = null })
  on?.('wheel', e => {
    if (e.x >= 260) return
    scroll = Math.max(0, Math.min(scroll + e.deltaY, tall - size.height))
    changed()
  })
  on?.('resize', changed)
  // The map changed: nothing here reads it, but listening keeps the page from starting the drawing again.
  on?.('answer', () => {})
  last = Date.now()
  loop()
}
