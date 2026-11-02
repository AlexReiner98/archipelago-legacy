// node src/cli.js <seed> <out-folder>: draws the hero frame, paper and dark.
import { writeFileSync, mkdirSync } from 'node:fs'
import { readFileSync } from 'node:fs'
import { svg } from './svg.js'
import { font } from './ttf.js'
import { picture } from './picture.js'

const [seed = 'hero', out = 'out', text = 'Archipelago', clear = '0.06'] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
const t = Date.now()
const { drawn, name } = picture(font(readFileSync('C:/Windows/Fonts/georgia.ttf')), { seed, text, clear: +clear })
for (const scheme of ['dark', 'paper']) writeFileSync(`${out}/${seed}-${scheme}.svg`, svg(drawn, scheme, name))
console.log(`${drawn.marks.length} ridges, ${drawn.swell.length} swell lines, ${Date.now() - t} ms`)
