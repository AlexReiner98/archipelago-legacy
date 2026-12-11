import { readFileSync } from 'node:fs'
import { font } from '../src/ttf.js'
import { face } from '../src/face.js'
import { GLYPHS } from '../src/glyphs.js'
const a = font(readFileSync('C:/Windows/Fonts/georgia.ttf')).line('ARCHIPELAGO, ok?', { x: 50, y: 300, size: 86, track: 0.26 })
const b = face(GLYPHS).line('ARCHIPELAGO, ok?', { x: 50, y: 300, size: 86, track: 0.26 })
const na = a.d.match(/-?[\d.]+/g).map(Number), nb = b.d.match(/-?[\d.]+/g).map(Number)
console.log(na.length === nb.length, Math.max(...na.map((v, i) => Math.abs(v - nb[i]))), a.width, b.width)
