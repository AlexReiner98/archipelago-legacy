// node build.js: one module of the drawing's parts, for a style's code (no imports in
// the browser's worker). Writes dist/ridges.js.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
const parts = ['palettes', 'charts', 'random', 'diffusion', 'colour', 'presets', 'land', 'rows', 'clouds', 'text', 'picture', 'paint', 'sweep', 'dials', 'draw']

const body = parts.map(p => `// --- ${p}.js\n` + readFileSync(`src/${p}.js`, 'utf8').replace(/\r\n/g, '\n')
  .replace(/^import [^\n]*\n/gm, '')
  .replace(/^export (const|function) /gm, '$1 ')).join('\n')
mkdirSync('dist', { recursive: true })
writeFileSync('dist/ridges.js', '// Ridges, rebuilt to the original\'s specification: built by build.js from src/.\n' + body)
// The same parts for a page that wants the picture without the panel.
writeFileSync('dist/still.js', body.replace(/^export default function draw/m, 'function draw') + '\nexport { picture, paint, text, PRESETS }\n')
console.log('dist/ridges.js', Buffer.byteLength(body), 'bytes')
