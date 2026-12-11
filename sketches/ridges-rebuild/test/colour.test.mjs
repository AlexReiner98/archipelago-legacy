// node test/colour.test.mjs: each palette's water and land at Richness 0 and 1 (spec 6.8).
import assert from 'node:assert'
import { readFileSync } from 'node:fs'
import { PALETTES } from '../src/palettes.js'
import { enrich, waters, lands } from '../src/colour.js'
const checks = JSON.parse(readFileSync(new URL('./palette-checks.json', import.meta.url)))
let ok = 0, bad = []
const same = (what, got, want) => { if (JSON.stringify(got) === JSON.stringify(want)) ok++; else bad.push(`${what}: got ${got} want ${want}`) }
for (const p of PALETTES) {
  const c = checks[p.key]
  if (!c) continue // made by hand in charts.js: the spec has no check for it
  const hexes = s => s.match(/#[0-9a-f]{6}/g)
  const [r0, r1] = c.text.split('At Richness 1')
  const w0 = waters(p), e = enrich(p, 1), w1 = waters(e)
  same(p.key + ' rich1 colours', e.colours, c.rich1)
  same(p.key + ' r0 water', [w0.deep, ...w0.shallow], hexes(r0).slice(0, 4))
  const h1 = hexes(r1)
  same(p.key + ' r1 water', [w1.deep, ...w1.shallow], h1.slice(0, 4))
  const rest = h1.slice(4)
  if (p.water) { same(p.key + ' r1 swatches', e.water, rest.slice(0, 4)); rest.splice(0, 4) }
  same(p.key + ' r1 land', lands(e).colours, rest)
}
console.log(`${ok} palette checks match`, bad.length ? `, ${bad.length} do not:\n` + bad.join('\n') : '')
assert.strictEqual(bad.length, 0)
