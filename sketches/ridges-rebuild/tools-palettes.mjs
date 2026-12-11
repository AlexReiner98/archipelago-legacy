// node tools-palettes.mjs <spec.md>: writes src/palettes.js from section 6.8 of the spec.
import { readFileSync, writeFileSync } from 'node:fs'
const md = readFileSync(process.argv[2], 'utf8').replace(/\r/g, '')
const blocks = md.split(/^#### P\d+\. /m).slice(1)
const out = []
for (const b of blocks) {
  const text = b.split(/^## 7\./m)[0]
  const name = text.split('\n')[0].trim()
  const key = text.match(/Stored key: "(\w+)"/)[1]
  const group = text.match(/Menu group: ([^.]+)\./)[1]
  const credits = +text.match(/Photo credits: (\d+)/)[1]
  const [, paper, ink] = text.match(/Paper (#\w+), ink (#\w+)/)
  // A number, never taking the full stop that ends the sentence.
  const N = '([+-]?\\d+(?:\\.\\d+)?)'
  const lf = text.match(new RegExp(`height ×${N}, rugged ${N}, step ×${N}, soft ${N}, flat tops ${N}, sheer sides ${N}(, atoll: yes)?`))
  const pos = text.match(new RegExp(`latitude ${N}, longitude ${N}`))
  const boost = text.match(new RegExp(`Boost: chroma ×${N}, sea ×${N}, lift \\+${N}`))
  const ws = text.match(/Water swatches \(raw, in stored order\): ([^\n]+)/)[1]
  const water = ws.startsWith('none') ? null : ws.replace(/\.$/, '').split(', ')
  const rows = [...text.matchAll(/^\| \d+ \| (#\w+) \| ([^|]+) \| (yes|no) \| (#\w+) \|$/gm)]
  const colours = rows.map(r => r[1]), rich1 = rows.map(r => r[4])
  const stored = rows.every(r => !/none stored/.test(r[2]))
  const weights = stored ? rows.map(r => +r[2]) : null
  const accents = rows.map(r => r[3] === 'yes')
  const check = text.match(/Check values: ([^\n]+)/)[1]
  out.push({ key, name, group, credits, paper, ink, colours, weights, accents, water,
    form: { rise: +lf[1], rugged: +lf[2], step: +lf[3], soft: +lf[4], top: +lf[5], cliff: +lf[6], atoll: lf[7] ? 1 : 0 },
    lat: +pos[1], lon: +pos[2], ...(boost ? { boost: { chroma: +boost[1], sea: +boost[2], lift: +boost[3] } } : {}),
    check: { rich1, text: check } })
}
const checks = Object.fromEntries(out.map(p => [p.key, p.check]))
for (const p of out) delete p.check
writeFileSync('src/palettes.js', '// The 27 palettes, raw, as section 6.8 of the spec gives them (made by tools-palettes.mjs).\nexport const PALETTES = ' + JSON.stringify(out) + '\n')
writeFileSync('test/palette-checks.json', JSON.stringify(checks, null, 1))
console.log(out.length, out.map(p => p.key + ':' + p.colours.length).join(' '))
