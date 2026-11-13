// One picture from a setup (spec sections 1 to 8): the frame and rows, the land,
// every row's heights, then its shapes in drawing order with their colours.
// Text (the letter, the clearing, Flow and the name) comes from text.js when a
// canvas can set type; without one, the picture is made as if they were off.
import { mulberry } from './random.js'
import { world, settleForms, M } from './land.js'
import { heights, shapes, clearingRoom } from './rows.js'
import { cloudField, cloudShapes } from './clouds.js'
import { FRAMES } from './presets.js'
import { byKey, enrich, waters, lands, landColour, luma, assignPalettes, PLACE_ORDER } from './colour.js'

// A palette as the panel holds it: raw, with any edits or shuffle on top.
export const paletteOf = (o, key) => ({ ...byKey(key), ...(o.custom?.[key] ?? {}) })

export function picture(o, text = null) {
  const { w: W, h: H } = FRAMES[o.frame] ?? FRAMES.page
  const R = Math.max(1, Math.round(o.rows * (H - 120) / 880))
  const g = (H - 2 * M) / R
  const N = o.repeat ? Math.floor(W / 2) + 1 : Math.floor((W - 120) / 2) + 1
  const xs = Float64Array.from({ length: N }, (_, i) => (o.repeat ? 2 * i : M + 2 * i))
  const main = mulberry(7919 * o.seed)
  const w = world(o, { W, H }, main)

  // 6.6: which palette each archipelago takes.
  let groups = []
  if (w.anchorKeys) groups = w.anchorKeys
  else if (w.mode !== 'noise') {
    const ticked = PLACE_ORDER.filter(k => (o.ticked ?? []).includes(k))
    // A preset may name its own mix of palettes (looks from charts.js among them) in place of the ticked places.
    const mix = o.mix?.length ? o.mix : ticked
    const candidates = [o.palette, ...mix.filter(k => k !== o.palette && byKey(k))]
    const sets = w.chained ? w.chains.map(c => c.pts) : w.sets ?? []
    groups = assignPalettes(o.palette, candidates, sets)
  }
  // A palette that is a look, not a place (charts.js), colours every archipelago.
  if (byKey(o.palette)?.alone && !o.mix?.length) groups = groups.map(() => o.palette)
  settleForms(w, groups)

  // The text grids, when a canvas can set them.
  const grids = text ? text.grids(o, { W, H }) : {}
  if (grids.clearing) clearingRoom(grids.clearing, H)

  const rows = []
  for (let r = 0; r < R; r++) {
    const y = M + (r + 1) * g
    rows.push(heights(w, o, r, { xs, y, g, letter: grids.letter, clearing: grids.clearing }))
  }
  const cf = cloudField(w, o, rows, { g, N })
  const list = []
  const wrapStart = { v: null }
  for (let r = 0; r < R; r++) {
    const y = M + (r + 1) * g
    list.push(...shapes(w, o, rows[r], { xs, y, g, main, wrapStart }))
    if (cf) list.push(...cloudShapes(w, o, cf, r, { xs, y, yc: rows[r].yc, g }))
  }

  // Colours: the base palette, each archipelago's, the ground.
  const rich = key => enrich(paletteOf(o, key), o.richness)
  const base = rich(o.palette)
  const ground = o.background ?? base.ground ?? waters(base).deep
  const light = luma(ground) > 140
  const looks = new Map()
  const look = key => {
    if (!looks.has(key)) { const p = rich(key); looks.set(key, { water: waters(p), land: lands(p) }) }
    return looks.get(key)
  }
  const keyOf = gi => groups[gi] ?? o.palette
  for (const s of list) {
    if (s.kind === 'shallow') s.fill = look(keyOf(s.group)).water.shallow[s.depth]
    else if (s.kind === 'land') { s.n ??= s.fill; s.fill = landColour(look(keyOf(s.group)).land, s.n, { small: s.small, tone: s.tone, photos: o.photos }) }
  }
  const made = { W, H, R, g, N, xs, list, ground, light, base, groups, rows, world: w, name: grids.name ?? null }
  swellReach(made, o)
  if (text) text.after?.(made, o, grids)
  return made
}

// 5.5: Swell reach widens the lines and adds more at the same gap.
function swellReach(made, o) {
  const lines = made.list.filter(s => s.kind === 'line')
  made.lines = lines.map(l => l.pts[0][1])
  const b = o.swellReach
  if (!(b > 0) || lines.length < 2) return
  const { W, H } = made
  const ys = made.lines, gap = (ys.at(-1) - ys[0]) / (ys.length - 1)
  const x0 = lines[0].pts[0][0], x1 = lines[0].pts.at(-1)[0]
  const left = x0 * (1 - b), right = W - (W - x1) * (1 - b)
  const line = y => ({ kind: 'line', extra: true, pts: [[left, y], [right, y]] })
  for (const l of lines) l.pts = [[left, l.pts[0][1]], [right, l.pts[0][1]]]
  const above = []
  for (let y = ys[0] - gap; y >= ys[0] * (1 - b) - 1e-6; y -= gap) above.unshift(line(y))
  const below = []
  for (let y = ys.at(-1) + gap; y <= H - (H - ys.at(-1)) * (1 - b) + 1e-6; y += gap) below.push(line(y))
  const at = made.list.indexOf(lines.at(-1)) + 1
  made.list.splice(at, 0, ...below)
  made.list.unshift(...above)
  made.lines = [...above, ...lines, ...below].map(l => l.pts[0][1]).sort((a, c) => a - c)
}
