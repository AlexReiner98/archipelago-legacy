// node glyphs.js: writes src/glyphs.js, Georgia's outlines for printable ASCII in font
// units, y up, so the drawing in the browser needs no font file.
import { readFileSync, writeFileSync } from 'node:fs'
import { font } from './src/ttf.js'
const f = font(readFileSync('C:/Windows/Fonts/georgia.ttf'))
const chars = {}
for (let c = 32; c < 127; c++) {
  const ch = String.fromCharCode(c)
  const { d, width } = f.line(ch, { size: f.unitsPerEm })
  // line() flips y down; flip back so face.js can place it at any baseline.
  let i = 0
  chars[ch] = [Math.round(width), d.replace(/-?[\d.]+/g, n => (i++ % 2 ? -n : +n).toString())]
}
writeFileSync('src/glyphs.js', `// Georgia's outlines for printable ASCII, made by glyphs.js from the system's georgia.ttf.\nexport const GLYPHS = ${JSON.stringify({ unitsPerEm: f.unitsPerEm, chars })}\n`)
console.log(Object.keys(chars).length, 'glyphs,', readFileSync('src/glyphs.js').length, 'bytes')
