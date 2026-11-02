// One picture: the name set first, the land cleared round it, then cut into rows.
import { land } from './land.js'
import { ridges } from './ridges.js'
import { title } from './title.js'
import { PALETTE } from './palette.js'

export function picture(face, { seed = 'hero', text = 'Archipelago', clear = 0.06 } = {}) {
  const name = text ? title(face, text) : null
  const box = name && { x0: name.box.x0 / 1200, x1: name.box.x1 / 1200, y0: name.box.y0 / 630, y1: name.box.y1 / 630, margin: clear }
  return { drawn: ridges(land({ seed, clearing: box }), { palette: PALETTE }), name }
}
