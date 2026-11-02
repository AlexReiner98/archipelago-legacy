// Cut the land into stacked rows. Each row's land is a silhouette, its top
// the skyline, with strata laid over it: the skyline shifted down a band at a
// time, so the colours run parallel to the mountain's outline. Below the
// shore, shallows are low ridges in the water's colours.
export const GRID = { width: 4800, height: 2520, step: 8, pitch: 64 / 3 }

export function ridges(field, { shallows = 3, band = 20, lift = 260, slope = 0.75, reach = 0.2, palette }) {
  const { width, height, step, pitch } = GRID
  const cols = Math.floor(width / step)
  const marks = [], swell = []
  let row = 0
  for (let y = pitch * 2; y < height - pitch; y += pitch, row++) {
    const base = Math.round(y)
    const hs = [], sea = []
    for (let c = 0; c <= cols; c++) { hs.push(field.at(c / cols, y / height)); sea.push(field.sea(c / cols, y / height)) }
    const wet = runs(sea, reach)
    if (wet.length) swell.push({ y: base, x0: wet[0][0] * step, x1: wet.at(-1)[1] * step })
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
    for (let k = 0; ; k++) {
      const top = land.map(s => s - k * band)
      const found = runs(top, k ? 2 : 0)
      if (!found.length) break
      for (const [a, b] of found) {
        if (b - a < 1) continue
        const place = field.place((a + b) / 2 / cols, y / height)
        const pts = []
        for (let c = a; c <= b; c++) pts.push([c * step, base - (c === a || c === b ? 0 : Math.round(top[c]))])
        marks.push({ y: base, top: pts, fill: stratum(palette.places[place % palette.places.length], k, row) })
      }
    }
  }
  return { marks, swell }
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

// A stratum's colour: its place's colours in order up the mountain, shifted a
// little row by row so the bands do not line up like a flag.
function stratum(colours, k, row) {
  return colours[(k + ((row * 2654435761) >>> 0) % 2) % colours.length]
}
