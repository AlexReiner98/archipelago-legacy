// One picture: the name set first, the land cleared round it, then cut into rows.
// Every dial is an option here, under the name the panel gives it.
import { land } from './land.js'
import { ridges } from './ridges.js'
import { title } from './title.js'
import { colours } from './palette.js'
import { clouds } from './clouds.js'

export function picture(face, o = {}) {
  const { seed = 'hero', text = 'Archipelago', clear = 0.06 } = o
  const name = text ? title(face, text, { size: o.size, track: o.track }) : null
  const box = name && { x0: name.box.x0 / 1200, x1: name.box.x1 / 1200, y0: name.box.y0 / 630, y1: name.box.y1 / 630, margin: clear }
  // Seeded with a letter: its outline set at the frame's middle, its em the
  // Letter size's share of the frame's height.
  const ch = o.seedLetter && String(o.letter ?? 'A').trim()[0]?.toUpperCase()
  const em = 630 * (o.letterSize ?? 0.8)
  const letter = ch && { d: face.line(ch, { x: 600 - face.line(ch, { size: em }).width / 2, y: 315 + em * 0.69 / 2, size: em }).d, strength: o.letterStrength ?? 0.65 }
  const field = land({ seed, clearing: box, land: o.land, archipelagos: o.archipelagos, warp: o.warp, edges: o.edges, grain: o.grain,
    mode: o.mode, pattern: o.pattern, variety: o.variety, noise: o.noise, islands: o.islands, slopeVariety: o.slopeVariety,
    peaks: o.peaks, rugged: o.rugged, relief: o.relief, foothills: o.foothills, repeat: o.repeat, hierarchy: o.hierarchy, age: o.age, letter })
  const palette = colours({ palette: o.palette, swatches: o.swatches, photos: o.photos, richness: o.richness, ground: o.ground, seed, places: field.places })
  const drawn = ridges(field, { palette, lift: o.lift, slope: o.slope, band: o.band, shallows: o.shallows, rows: o.rows })
  drawn.clouds = clouds(drawn, { seed, lift: o.lift, clouds: o.clouds, cloudSize: o.cloudSize, heart: o.heart, tips: o.tips,
    peaks: o.fromPeaks, spread: o.spread, wind: o.wind, opacity: o.opacity, shadow: o.shadow })
  return { drawn, name, weight: o.weight ?? 1.6, ground: palette.ground }
}
