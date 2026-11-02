// node build.js: one module of the drawing's parts, for a style's code (no imports in
// the browser's worker). Writes dist/ridges.js.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
const parts = ['random', 'glyphs', 'face', 'land', 'ridges', 'title', 'palette', 'picture', 'paint', 'draw']
const body = parts.map(p => `// --- ${p}.js\n` + readFileSync(`src/${p}.js`, 'utf8')
  .replace(/^import .*\n/gm, '')
  .replace(/^export (const|function) /gm, '$1 ')).join('\n')
mkdirSync('dist', { recursive: true })
writeFileSync('dist/ridges.js', '// Ridges, rebuilt from scratch: built by build.js from src/.\n' + body)
console.log('dist/ridges.js', Buffer.byteLength(body), 'bytes')
