// Cut the land into stacked rows: each row a baseline, each terrace a ridge
// whose top follows the land, stepped across on the grid.
export const GRID = { width: 4800, height: 2520, step: 8, pitch: 64 / 3 }

export function ridges(field, { sea = 0.32, shallows = 3, terraces = 9, lift = 70, palette }) {
  const { width, height, step, pitch } = GRID
  const cols = Math.floor(width / step)
  const marks = []
  const swell = []
  const levels = []
  for (let k = 0; k < shallows; k++) levels.push({ at: sea * (0.55 + 0.45 * k / shallows), water: true, k })
  for (let k = 0; k < terraces; k++) levels.push({ at: sea + (1 - sea) * k / terraces, water: false, k })
  for (let y = pitch * 2; y < height - pitch; y += pitch) {
    const base = Math.round(y)
    const hs = []
    for (let c = 0; c <= cols; c++) hs.push(field.at(c / cols, y / height))
    const reach = runs(hs, sea * 0.45)
    if (reach.length) swell.push({ y: base, x0: reach[0][0] * step, x1: reach.at(-1)[1] * step })
    for (const level of levels) {
      for (const [a, b] of runs(hs, level.at)) {
        if (b - a < 1) continue
        const top = []
        for (let c = a; c <= b; c++) {
          const rise = level.water ? 3 + 2 * level.k : Math.max(0, hs[c] - sea) * lift
          top.push([c * step, base - Math.round(c === a || c === b ? 0 : rise)])
        }
        marks.push({ y: base, top, fill: colour(palette, level, hs, a, b), water: level.water })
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

function colour(palette, level, hs, a, b) {
  const list = level.water ? palette.water : palette.land
  const i = level.water ? level.k : Math.min(list.length - 1, level.k + ((a * 7 + b * 13) % 2))
  return list[i % list.length]
}
