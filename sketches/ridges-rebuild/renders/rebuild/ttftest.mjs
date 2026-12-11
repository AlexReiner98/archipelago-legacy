import { readFileSync, writeFileSync } from 'node:fs'
import { font } from '../src/ttf.js'
const f = font(readFileSync('C:/Windows/Fonts/georgia.ttf'))
const { d, width } = f.line('ARCHIPELAGO Ridges, quick fox &', { x: 20, y: 120, size: 90, track: 1 / 3 * 0 })
writeFileSync('out/ttf.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="#f6f5f2"/><path d="${d}" fill="#111"/><text x="20" y="260" font-family="Georgia" font-size="90">ARCHIPELAGO Ridges, quick fox &amp;</text></svg>`)
console.log(f.unitsPerEm, width)
