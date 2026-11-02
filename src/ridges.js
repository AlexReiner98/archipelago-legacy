// Cut the land into stacked rows. Each row's land is a silhouette, its top
// the skyline, with strata laid over it: the skyline shifted down a band at a
// time, so the colours run parallel to the mountain's outline. Below the
// shore, shallows are low ridges in the water's colours.
export const GRID = { width: 4800, height: 2520, step: 8, pitch: 64 / 3 }

// The frames the panel's Size offers, in the picture's pixels; drawn at four times that.
export const FRAMES = {
  share: { label: 'Share image, 1200 × 630', w: 1200, h: 630 },
  page: { label: 'Page, 800 × 1000', w: 800, h: 1000 },
  hero: { label: 'Hero, 1600 × 800', w: 1600, h: 800 },
  wide: { label: 'Wide hero, 2400 × 900', w: 2400, h: 900 },
}

export function ridges(field, { shallows = 3, band = 20, lift = 260, slope = 0.75, reach = 0.3, rows = GRID.height / GRID.pitch, frame = FRAMES.share, palette }) {
  const { step } = GRID
  const width = frame.w * 4, height = frame.h * 4
  // Rows count down a Share frame's height; a taller frame has more of them, as dense.
  const pitch = GRID.height / rows
  const cols = Math.floor(width / step)
  const marks = [], swell = []
  let row = 0
  // Baselines sit half a pitch off the grid, and each swell line a quarter pitch
  // above its row, as the oracle's do.
  for (let y = pitch * 2.5; y < height - pitch; y += pitch, row++) {
    const base = Math.round(y)
    const hs = [], sea = []
    for (let c = 0; c <= cols; c++) { hs.push(field.at(c / cols, y / height)); sea.push(field.sea(c / cols, y / height)) }
    const wet = runs(sea, reach)
    if (wet.length) swell.push({ y: Math.round(y - pitch / 4), x0: wet[0][0] * step, x1: wet.at(-1)[1] * step })
    for (let k = 0; k < shallows; k++) {
      for (const [a, b] of runs(hs, -1 + (k + 1) / (shallows + 1))) {
        if (b - a < 1) continue
        const top = []
        for (let c = a; c <= b; c++) top.push([c * step, base - (c === a || c === b ? 0 : Math.round(8 + 1.5 * k))])
        marks.push({ y: base, top, fill: palette.water[k % palette.water.length], water: true })
      }
    }
    // The skyline: the land's height, no steeper than the slope allows, so
    // land that rises fast inland draws as peaks.
    const sky = hs.map(h => Math.max(0, h) ** 1.6 * lift)
    for (let c = 1; c < sky.length; c++) sky[c] = Math.min(sky[c], sky[c - 1] + slope * step)
    for (let c = sky.length - 2; c >= 0; c--) sky[c] = Math.min(sky[c], sky[c + 1] + slope * step)
    const land = sky.map((s, c) => (hs[c] > 0 ? Math.max(4, s) : 0))
    // Strata thicken and thin along the row, so their bands wander as the
    // oracle's do instead of lining up as chevrons.
    const thick = wobble(row, cols)
    for (let k = 0; ; k++) {
      const top = land.map((s, c) => s - k * band * thick[c])
      const found = runs(top, k ? 2 : 0)
      if (!found.length) break
      for (const [a, b] of found) {
        if (b - a < 1) continue
        const place = field.place((a + b) / 2 / cols, y / height)
        const pts = []
        for (let c = a; c <= b; c++) pts.push([c * step, base - (c === a || c === b ? 0 : Math.round(top[c]))])
        let peak = 0
        for (let c = a; c <= b; c++) peak = Math.max(peak, top[c])
        marks.push({ y: base, top: pts, fill: palette.land(place, peak / lift, row) })
      }
    }
  }
  return { marks, swell, pitch, frame }
}

function runs(hs, at) {
  const out = []
  let start = -1
  hs.forEach((h, i) => {
    if (h > at && start < 0) start = i
    if ((h <= at || i === hs.length - 1) && start >= 0) { out.push([start, h > at ? i : i - 1]); start = -1 }
  })
  return out
}

// A smooth wander between 0.45 and 1.55 along a row, its own for each row.
function wobble(row, cols) {
  const knots = Array.from({ length: Math.ceil(cols / 24) + 2 }, (_, i) => {
    const h = Math.imul((row + 1) * 374761393 + i * 668265263, 1274126177) >>> 0
    return 0.45 + 1.1 * (h / 4294967296)
  })
  return Array.from({ length: cols + 1 }, (_, c) => {
    const i = Math.floor(c / 24), f = (c % 24) / 24, t = f * f * (3 - 2 * f)
    return knots[i] * (1 - t) + knots[i + 1] * t
  })
}
