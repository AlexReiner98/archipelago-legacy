// node test/random.test.mjs: the random sources, hashes and diffusion fields of spec 12 / 2 / 3.4 / 8.4.
import { mulberry, hash } from '../src/random.js'
import { grow } from '../src/diffusion.js'
const rows = []
const check = (what, got, want, eps = 0) => rows.push([what, got, want, Math.abs(got - want) <= eps ? 'match' : 'DIFFERS'])
const r1 = mulberry(1), r2 = mulberry(118785)
;[0.6270739406, 0.0027357212, 0.5274470400].forEach((w, i) => check(`seed 1 draw ${i}`, r1(), w, 5e-11))
;[0.9504575557, 0.5742105737, 0.3050561368].forEach((w, i) => check(`seed 118785 draw ${i}`, r2(), w, 5e-11))
;[[0, 0, 0.2896061679], [1, 0, 0.2005988376], [0, 1, 0.1372541608], [-3, 7, 0.0142232948]].forEach(([i, j, w]) => check(`hash(${i},${j}) s15`, hash(i, j, 15), w, 5e-11))
let t = Date.now()
const f = grow({ nx: 185, ny: 93, pattern: 1, variety: 0.45, seed: 15 })
const ms = Date.now() - t
check('land field cell 0', f[0], 0.96489853, 5e-9)
check('land field cell 1000', f[1000], 0.02974648, 5e-9)
check('land field cell 9000', f[9000], 0.18086188, 5e-9)
check('land field sum', f.reduce((s, x) => s + x, 0), 8660.2550, 5e-5)
const c = grow({ nx: 64, ny: 64, pattern: 0.35, variety: 0.5, seed: 13 * 15 + 5, steps: 2500 })
check('cloud field cell 0', c[0], 0.62757117, 5e-9)
check('cloud field cell 2000', c[2000], 0.14145304, 5e-9)
check('cloud field sum', c.reduce((s, x) => s + x, 0), 1349.7719, 5e-5)
for (const r of rows) console.log(r.map(x => typeof x === 'number' ? x.toFixed(10) : x).join('  '))
console.log(`land field grown in ${ms} ms`)
if (rows.some(r => r[3] !== 'match')) process.exitCode = 1
