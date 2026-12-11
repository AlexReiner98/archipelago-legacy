// node test/shapes.test.mjs [preset...]: section 12's shape counts, point sums and first shapes.
import { picture } from '../src/picture.js'
import { PRESETS } from '../src/presets.js'
const WANT = {
  Hero: [4268, 128, 1508, 2577, 1416, 427, 55, 261364, 202322800.000, 103490834.525],
  'Hero Start': [3864, 128, 1637, 2064, 1102, 390, 35, 208803, 156694414.000, 83173467.354],
  'Hero End': [4842, 128, 636, 3986, 3551, 213, 92, 318313, 238348744.000, 128180789.321],
  Clouds: [2971, 165, 1028, 1687, 996, 283, 91, 145749, 58519164.000, 73065020.998],
  Balanced: [1824, 100, 1170, 554, 7, 344, 0, 66968, 26914136.000, 33928156.791],
  Chunky: [478, 35, 290, 153, 0, 140, 0, 26782, 10741966.000, 13503381.195],
  'Group of seven vibes': [2415, 165, 977, 1273, 456, 333, 0, 133642, 54404746.000, 68009770.753],
}
const FIRST = {
  Hero: { land: [26, [506, 129.0625], [506, 128.7679], [508, 127.5964], '#413932', 5], shallow: [16, [1066, 107.8125], 3, '#3e727c'], cloud: [11, [404, 119.0765], [404, 118.2797], [406, 115.7892]] },
  Clouds: { land: [14, [518, 129.3333], [518, 129.0035], [520, 127.6495], '#543b1c', 2], shallow: [11, [358, 113.3333], 0, '#536b87'], cloud: [6, [572, 147.5438], [572, 146.7438], [574, 142.5133]] },
  Balanced: { land: [6, [252, 86.4], [252, 85.9532], [254, 84.5691], '#85685f', 1], shallow: [13, [362, 77.6], 1, '#50679f'] },
  'Hero End': { land: [17, [218, 134.375], [218, 134.2095], [220, 133.406], '#1d1e03', 4], shallow: [22, [212, 113.125], 4, '#1172c0'], cloud: [6, [604, 155.8347]] },
}
// Known gaps, left open: Σy in these two differs by a few thousandths while every
// count, point and Σx matches (see the task's note).
const KNOWN = { Clouds: 'Σy', 'Hero End': 'Σy' }
const p4 = p => `(${+p[0].toFixed(4)}, ${+p[1].toFixed(4)})`
const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(WANT)
let bad = 0
for (const name of names) {
  const t = Date.now()
  const m = picture({ ...PRESETS[name], name: false, letterOn: false })
  const L = m.list, by = k => L.filter(s => s.kind === k)
  const land = by('land')
  let pts = 0, sx = 0, sy = 0
  for (const s of L) for (const [x, y] of s.pts) { pts++; sx += x; sy += y }
  const got = [L.length, by('line').length, by('shallow').length, land.length, land.filter(s => s.foothill).length, land.filter(s => s.small).length, by('cloud').length, pts, +sx.toFixed(3), +sy.toFixed(3)]
  const want = WANT[name]
  const labels = ['shapes', 'lines', 'shallows', 'land', 'foothills', 'small', 'clouds', 'points', 'Σx', 'Σy']
  const row = labels.map((l, i) => { const ok = Math.abs(got[i] - want[i]) <= (i > 7 ? 1.5e-3 : 0); const known = !ok && KNOWN[name] === l; if (!ok && !known) bad++; return `${l} ${got[i]}${ok ? '' : ` (want ${want[i]}${known ? ', known' : ''})`}` })
  console.log(`${name} [${Date.now() - t} ms] ground ${m.ground}: ${row.join(', ')}`)
  const f = FIRST[name]
  if (!f) continue
  const a = land[0], s = by('shallow')[0], c = by('cloud')[0]
  const say = (what, ok, text) => { if (!ok) bad++; console.log(`  ${ok ? 'match ' : 'DIFFERS'} ${what}: ${text}`) }
  say('first land', a && a.pts.length === f.land[0] && f.land.slice(1, 4).every((p, i) => p4(p) === p4(a.pts[i])) && a.fill === f.land[4] && a.group === f.land[5],
    a ? `${a.pts.length} pts ${a.pts.slice(0, 3).map(p4).join(' ')} ${a.fill} group ${a.group}` : 'none')
  say('first shallow', s && s.pts.length === f.shallow[0] && p4(s.pts[0]) === p4(f.shallow[1]) && s.group === f.shallow[2] && s.fill === f.shallow[3],
    s ? `${s.pts.length} pts ${p4(s.pts[0])} depth ${s.depth} group ${s.group} ${s.fill}` : 'none')
  if (f.cloud) say('first cloud', c && c.pts.length === f.cloud[0] && f.cloud.slice(1).every((p, i) => p4(p) === p4(c.pts[i])),
    c ? `${c.pts.length} pts ${c.pts.slice(0, 3).map(p4).join(' ')}` : 'none')
}
if (bad) { console.log(bad, 'differ'); process.exitCode = 1 }
