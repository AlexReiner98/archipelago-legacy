// Cut the land into stacked rows: each row a baseline, each level a ridge
// whose top follows the land, stepped across on the grid. Below the shore,
// shallows are low ridges in the water's colours.
export const GRID = { width: 4800, height: 2520, step: 8, pitch: 64 / 3 }

export function ridges(field, { shallows = 3, terraces = 9, lift = 110, reach = 0.2, palette }) {
  const { width, height, step, pitch } = GRID
  const cols = Math.floor(width / step)
  const marks = [], swell = [], levels = []
  for (let k = 0; k < shallows; k++) levels.push({ at: -1 + (k + 1) / (shallows + 1), water: true, k })
  for (let k = 0; k < terraces; k++) levels.push({ at: k / terraces, water: false, k })
  for (let y = pitch * 2; y < height - pitch; y += pitch) {
    const base = Math.round(y)
    const hs = [], sea = []
    for (let c = 0; c <= cols; c++) { hs.push(field.at(c / cols, y / height)); sea.push(field.sea(c / cols, y / height)) }
    const wet = runs(sea, reach)
    if (wet.length) swell.push({ y: base, x0: wet[0][0] * step, x1: wet.at(-1)[1] * step })
    for (const level of levels) {
      for (const [a, b] of runs(hs, level.at)) {
        if (b - a < 1) continue
        const top = []
        for (let c = a; c <= b; c++) {
          const rise = c === a || c === b ? 0 : level.water ? 3 + 2 * level.k : Math.max(4, hs[c] * lift)
          top.push([c * step, base - Math.round(rise)])
        }
        marks.push({ y: base, top, fill: colour(palette, level, a, b), water: level.water })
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

function colour(palette, level, a, b) {
  const list = level.water ? palette.water : palette.land
  const i = level.water ? level.k : level.k + ((a * 7 + b * 13) % 3) - 1
  return list[Math.max(0, Math.min(list.length - 1, i))]
}
