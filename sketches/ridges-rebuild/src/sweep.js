// The sweep: one terrain shown in many looks, a line crossing the picture with the next look
// behind it, as one map read many ways. The terrain is made once (its forms from the chosen
// palette); each look only recolours its shapes, so nothing but colour changes as the line passes.
import { enrich, waters, lands, landColour, luma } from './colour.js'
import { paletteOf } from './picture.js'

// The looks a sweep passes through, the chosen palette first.
export const SWEEP_LOOKS = ['oldChart', 'polarSurvey', 'seaChart', 'topoSurvey', 'orbit', 'deepSounding']
export function sweepLooks(o) {
  const rest = SWEEP_LOOKS.filter(k => k !== o.palette)
  return [o.palette, ...rest]
}

// The made picture in another look: the same shapes, each coloured from that palette.
export function dressed(made, o, key) {
  const p = enrich(paletteOf(o, key), o.richness)
  const ground = o.background ?? p.ground ?? waters(p).deep
  const look = { water: waters(p), land: lands(p) }
  const list = made.list.map(s => {
    if (s.kind === 'shallow') return { ...s, fill: look.water.shallow[s.depth] }
    if (s.kind === 'land') return { ...s, fill: landColour(look.land, s.n, { small: s.small, tone: s.tone, photos: o.photos }) }
    return s
  })
  return { ...made, list, ground, light: luma(ground) > 140, base: p }
}

// Where the sweep stands at time t (ms): the look shown, the next, how far the line has gone
// (0 to 1, eased; it rests on each look first), and which way it runs.
export function sweepAt(t, n, o) {
  const per = Math.max(0.5, o.sweepSeconds) * 1000
  const at = ((t % (n * per)) + n * per) % (n * per)
  const i = Math.floor(at / per), f = (at - i * per) / per
  const rest = 0.55
  const u = Math.max(0, Math.min(1, (f - rest) / (1 - rest)))
  const moved = u * u * (3 - 2 * u)
  const way = o.sweepWay === 'turns' ? (i % 2 ? 'across' : 'down') : o.sweepWay
  return { now: i, next: (i + 1) % n, moved, way }
}
