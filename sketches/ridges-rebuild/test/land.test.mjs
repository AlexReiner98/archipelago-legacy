// node test/land.test.mjs: Hero's islands and archipelago centres (spec 3.5).
import { world } from '../src/land.js'
import { PRESETS } from '../src/presets.js'
import { mulberry } from '../src/random.js'
const o = PRESETS.Hero
const w = world(o, { W: 1600, H: 800 }, mulberry(7919 * o.seed))
const want = [[4.916, 29.258], [105.202, 41.625], [55.026, 49.905], [130.299, 1.699], [159.373, 63.85], [71.029, 2.004], [19.308, 82.739]]
console.log('islands', w.islands.length, '(spec: 2)')
let bad = 0
w.centres.forEach((c, i) => { const ok = Math.abs(c.x - want[i][0]) < 6e-4 && Math.abs(c.y - want[i][1]) < 6e-4; if (!ok) bad++; console.log(c.x.toFixed(3), c.y.toFixed(3), ok ? 'match' : 'DIFFERS ' + want[i]) })
if (bad || w.islands.length !== 2) process.exitCode = 1
