// node build.js: one module of the drawing's parts, for a style's code (no imports in
// the browser's worker). Writes dist/ridges.js.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
const parts = ['random', 'glyphs', 'face', 'chains', 'letter', 'land', 'ridges', 'clouds', 'title', 'palette', 'picture', 'paint', 'dials', 'draw']

// The name is set in capitals, so the map's copy carries only those glyphs.
const keep = new Set([...' ABCDEFGHIJKLMNOPQRSTUVWXYZ-&.,?'])
function source(p) {
  const text = readFileSync(`src/${p}.js`, 'utf8')
  if (p !== 'glyphs') return text
  const all = JSON.parse(text.match(/GLYPHS = (.*)\r?\n/)[1])
  all.chars = Object.fromEntries(Object.entries(all.chars).filter(([c]) => keep.has(c))
    .map(([c, [w, d]]) => [c, [w, d.replace(/-?[\d.]+/g, n => Math.round(n))]]))
  return `// Georgia's capitals, from src/glyphs.js.\nexport const GLYPHS = ${JSON.stringify(all)}\n`
}

const body = parts.map(p => `// --- ${p}.js\n` + source(p)
  .replace(/^import .*\r?\n/gm, '')
  .replace(/^export (const|function) /gm, '$1 ')).join('\n')
mkdirSync('dist', { recursive: true })
writeFileSync('dist/ridges.js', '// Ridges, rebuilt from scratch: built by build.js from src/.\n' + body)
console.log('dist/ridges.js', Buffer.byteLength(body), 'bytes')
