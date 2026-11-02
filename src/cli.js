// node src/cli.js <seed> <out-folder>: draws the hero frame, paper and dark.
import { writeFileSync, mkdirSync } from 'node:fs'
import { land } from './land.js'
import { ridges } from './ridges.js'
import { svg } from './svg.js'

const PALETTE = {
  water: ['#1172c0', '#5d99c7', '#9cc4df'],
  land: ['#3a5d01', '#89a629', '#d5cc48', '#942705', '#4a3d35', '#82766b', '#a89883', '#c1c6b8', '#e7e4e0'],
}

const [seed = 'hero', out = 'out'] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
const t = Date.now()
const field = land({ seed })
const drawn = ridges(field, { palette: PALETTE })
for (const scheme of ['dark', 'paper']) writeFileSync(`${out}/${seed}-${scheme}.svg`, svg(drawn, scheme))
console.log(`${drawn.marks.length} ridges, ${drawn.swell.length} swell lines, ${Date.now() - t} ms`)
