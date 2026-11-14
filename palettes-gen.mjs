// Turns the rebuild's place palettes into Ridges, smooth looks, as the rebuild reads them (colour.js):
// land without its water blues and accents, its weights, its three shallows and its deep water as the ground.
import { pathToFileURL } from 'node:url'
const src = 'C:/Users/imjyx/Documents/Github/ridges-rebuild/src/'
const { PALETTES } = await import(pathToFileURL(src + 'palettes.js').href)
const { lands, waters } = await import(pathToFileURL(src + 'colour.js').href)
const out = []
for (const p of PALETTES) {
  if (p.alone) continue // the six chart looks are already in Ridges, smooth
  const l = lands(p), wat = waters(p)
  const keep = l.colours.map((_, i) => !(l.accents?.[i]))
  const land = l.colours.filter((_, i) => keep[i]), weights = l.weights ? l.weights.filter((_, i) => keep[i]) : null
  const look = { key: p.key, name: p.name, group: p.group, paper: p.paper, ink: p.ink, ground: p.ground ?? wat.deep, land, ...(weights ? { weights } : {}), water: [wat.deep, wat.shallow[2]], shallows: wat.shallow }
  out.push('  ' + JSON.stringify(look).replace(/"(\w+)":/g, '$1: ').replace(/"/g, "'").replace(/,(?=\w+: )/g, ', ') + ',')
}
console.log(out.join('\n'))
console.error(out.length, 'looks')
