// node src/cli.js <seed> <out-folder>: draws the hero frame, paper and dark.
import { writeFileSync, mkdirSync } from 'node:fs'
import { land } from './land.js'
import { ridges } from './ridges.js'
import { svg } from './svg.js'
import { font } from './ttf.js'
import { title } from './title.js'
import { readFileSync } from 'node:fs'

// Colours read off the oracle hero's fills, grouped by eye into places, lowest
// stratum first, until the palettes are read from the panel's swatches.
const PALETTE = {
  water: ['#1781d7', '#5d99c7', '#9cc4df'],
  places: [
    ['#c3ccc8', '#6d7272', '#942705', '#d5cc48', '#677a00', '#c3ccc8'],
    ['#c1c6b8', '#33403f', '#77a2aa', '#c1c6b8', '#e7e4e0'],
    ['#4a3d35', '#a89883', '#82766b', '#c9b88d', '#e7e4e0'],
    ['#953002', '#d6e8ec', '#535a06', '#fff274', '#d6e8ec'],
    ['#3a5d01', '#89a629', '#d5cc48', '#203701', '#e7e4e0'],
    ['#330000', '#96290a', '#2c2723', '#aaa69c', '#e7e4e0'],
    ['#3e727c', '#536b87', '#7b95b2', '#a6c1df', '#e7e4e0'],
  ],
}

const [seed = 'hero', out = 'out', text = 'Archipelago', clear = '0.06'] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
const t = Date.now()
const name = text ? title(font(readFileSync('C:/Windows/Fonts/georgia.ttf')), text) : null
const box = name && { x0: name.box.x0 / 1200, x1: name.box.x1 / 1200, y0: name.box.y0 / 630, y1: name.box.y1 / 630, margin: +clear }
const field = land({ seed, clearing: box })
const drawn = ridges(field, { palette: PALETTE })
for (const scheme of ['dark', 'paper']) writeFileSync(`${out}/${seed}-${scheme}.svg`, svg(drawn, scheme, name))
console.log(`${drawn.marks.length} ridges, ${drawn.swell.length} swell lines, ${Date.now() - t} ms`)
