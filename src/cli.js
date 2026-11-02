// node src/cli.js [preset] [out-folder]: bakes a preset's picture as SVG (spec 1.5:
// the picture only, never the name, so no text is set here).
import { writeFileSync, mkdirSync } from 'node:fs'
import { svg } from './svg.js'
import { picture } from './picture.js'
import { PRESETS } from './presets.js'

const [name = 'Hero', out = 'out'] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
const t = Date.now()
const o = PRESETS[name]
const made = picture(o)
const file = `${out}/${name.toLowerCase().replace(/ /g, '-')}.svg`
writeFileSync(file, svg(made, o))
console.log(`${file}: ${made.list.length} shapes, ${Date.now() - t} ms`)
