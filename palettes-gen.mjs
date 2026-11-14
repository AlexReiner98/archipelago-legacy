// Turns the rebuild's place palettes into Ridges, smooth looks, as the rebuild reads them (colour.js):
// enriched (its Richness, here past its own 1 for vivid colour), then land without its water blues and
// accents, its weights, its three shallows and its deep water as the ground. Palettes too like another
// (by how far each colour sits from the other's nearest, weighted, both ways) are left out.
//   node palettes-gen.mjs [richness] [--pairs]
import { pathToFileURL } from 'node:url'
const src = 'C:/Users/imjyx/Documents/Github/ridges-rebuild/src/'
const { PALETTES } = await import(pathToFileURL(src + 'palettes.js').href)
const { lands, waters, enrich, lab } = await import(pathToFileURL(src + 'colour.js').href)
const R = +(process.argv[2] ?? 2), PAIRS = process.argv.includes('--pairs')
// Left out (14 Nov 2026, Alex: drop what is fairly redundant): thinned at a distance of 0.07 (--pairs lists
// the closest), the rebuild's own sets kept first and its set-aside ones last.
const LEFT_OUT = ['gulfIslands', 'thirtyThousand', 'thousandIslands', 'mingan', 'magdalen', 'fundyIsles', 'greatSlave', 'belcher', 'superior', 'mahone', 'notreDame']
const looks = []
for (const raw of PALETTES) {
  if (raw.alone) continue // the chart looks are written by hand in Ridges, smooth
  const p = enrich(raw, R), l = lands(p), wat = waters(p)
  const keep = l.colours.map((_, i) => !(l.accents?.[i]))
  const land = l.colours.filter((_, i) => keep[i]), weights = l.weights ? l.weights.filter((_, i) => keep[i]) : null
  looks.push({ key: p.key, name: p.name, group: p.group, paper: p.paper, ink: p.ink, ground: p.ground ?? wat.deep, land, ...(weights ? { weights } : {}), water: [wat.deep, wat.shallow[2]], shallows: wat.shallow })
}
// How unlike two looks are: each colour's distance to the other's nearest (OKLab), weighted, both ways, plus the grounds.
const dist = (A, B) => {
  const one = (X, Y) => {
    const wx = X.weights ?? X.land.map(() => 1), tot = wx.reduce((a, b) => a + b, 0)
    return X.land.reduce((s, h, i) => { const a = lab(h); return s + wx[i] * Math.min(...Y.land.map(g => { const b = lab(g); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) })) }, 0) / tot
  }
  const g = Math.hypot(...lab(A.ground).map((v, i) => v - lab(B.ground)[i]))
  return (one(A, B) + one(B, A)) / 2 + 0.3 * g
}
if (PAIRS) {
  const rows = []
  for (let i = 0; i < looks.length; i++) for (let j = i + 1; j < looks.length; j++) rows.push([dist(looks[i], looks[j]), looks[i].key, looks[j].key])
  rows.sort((a, b) => a[0] - b[0])
  for (const [d, a, b] of rows.slice(0, 25)) console.log(d.toFixed(3), a, b)
  process.exit(0)
}
const out = looks.filter(l => !LEFT_OUT.includes(l.key)).map(l => '  ' + JSON.stringify(l).replace(/"(\w+)":/g, '$1: ').replace(/"/g, "'").replace(/,(?=\w+: )/g, ', ') + ',')
console.log(out.join('\n'))
console.error(out.length, 'looks')
