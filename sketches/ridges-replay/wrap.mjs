// node wrap.mjs <worktree> <out.js>: wraps an early commit (no draw.js of its own) as a
// style's code. Its own random, land and ridges run as they are; the palette is its
// cli.js's; the name, where it has one, is set in node from Georgia and kept as a path,
// since the worker has no font. The painter is ours: the marks its svg.js writes, on a canvas.
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const [dir, outFile] = process.argv.slice(2)
const src = p => readFileSync(`${dir}/src/${p}.js`, 'utf8').replace(/\r\n/g, '\n')
const strip = t => t.replace(/^import .*\n/gm, '').replace(/^export (const|function) /gm, '$1 ')
const cli = src('cli')
const palette = cli.match(/^const PALETTE = \{[\s\S]*?\n\}\n/m)[0]
const { GROUNDS } = await import(pathToFileURL(`${dir}/src/svg.js`))
const sha = process.argv[4]

let name = null, clear = null
if (/title\(/.test(cli)) {
  const { font } = await import(pathToFileURL(`${dir}/src/ttf.js`))
  const { title } = await import(pathToFileURL(`${dir}/src/title.js`))
  name = title(font(readFileSync('C:/Windows/Fonts/georgia.ttf')), 'Archipelago')
  clear = +(cli.match(/clear = '([\d.]+)'/)[1])
}

const code = `// Ridges, rebuilt: the picture at commit ${sha}, as it drew before the rebuild had a
// drawing of its own. random, land and ridges are that commit's code; the painter is a wrap.
${['random', 'land', 'ridges'].map(p => `// --- ${p}.js\n` + strip(src(p))).join('\n')}
// --- the commit's cli.js
${palette}
const NAME = ${JSON.stringify(name)}
const CLEAR = ${JSON.stringify(clear)}
const GROUNDS = ${JSON.stringify(GROUNDS)}

function make() {
  const box = NAME && { x0: NAME.box.x0 / 1200, x1: NAME.box.x1 / 1200, y0: NAME.box.y0 / 630, y1: NAME.box.y1 / 630, margin: CLEAR }
  const field = land(NAME ? { seed: 'hero', clearing: box } : { seed: 'hero' })
  return ridges(field, { palette: PALETTE })
}

// The marks as svg.js writes them: swell and ridges interleaved by row, then the name's scan lines.
function paint(ctx, drawn, scheme) {
  const g = GROUNDS[scheme]
  ctx.fillStyle = g.ground
  ctx.fillRect(0, 0, GRID.width / 4, GRID.height / 4)
  ctx.save()
  ctx.scale(0.25, 0.25)
  ctx.lineJoin = ctx.lineCap = 'round'
  const rows = new Map()
  for (const s of drawn.swell) rows.set(s.y, [{ swell: s }])
  for (const m of drawn.marks) {
    if (!rows.has(m.y)) rows.set(m.y, [])
    rows.get(m.y).push(m)
  }
  for (const y of [...rows.keys()].sort((a, b) => a - b)) {
    for (const m of rows.get(y)) {
      ctx.beginPath()
      if (m.swell) {
        ctx.moveTo(m.swell.x0, m.swell.y)
        ctx.lineTo(m.swell.x1, m.swell.y)
        ctx.strokeStyle = g.swell
        ctx.lineWidth = 2.4
        ctx.stroke()
        continue
      }
      ctx.moveTo(m.top[0][0], m.y)
      for (const [px, py] of m.top) ctx.lineTo(px, py)
      ctx.lineTo(m.top.at(-1)[0], m.y)
      ctx.closePath()
      ctx.fillStyle = m.fill
      ctx.fill()
      ctx.strokeStyle = '#0b0a0a'
      ctx.lineWidth = m.water ? 1.2 : 2.4
      ctx.stroke()
    }
  }
  ctx.restore()
  if (NAME) {
    ctx.save()
    ctx.clip(new Path2D(NAME.d))
    ctx.strokeStyle = g.name
    ctx.lineWidth = 1.6
    ctx.beginPath()
    const pitch = GRID.pitch / 4
    for (let y = Math.floor(NAME.box.y0 / pitch) * pitch; y <= NAME.box.y1 + 1; y += pitch) {
      ctx.moveTo(NAME.box.x0 - 4, y)
      ctx.lineTo(NAME.box.x1 + 4, y)
    }
    ctx.stroke()
    ctx.restore()
  }
}

export default function draw({ canvas, theme, size, on }) {
  const ctx = canvas.getContext('2d')
  const drawn = make()
  const render = () => {
    const { width, height, dpr = 1 } = size
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    const scheme = theme?.dark === false ? 'paper' : 'dark'
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = GROUNDS[scheme].ground
    ctx.fillRect(0, 0, width, height)
    const scale = Math.min(width / 1200, height / 630) * 0.94
    ctx.translate((width - 1200 * scale) / 2, (height - 630 * scale) / 2)
    ctx.scale(scale, scale)
    paint(ctx, drawn, scheme)
  }
  render()
  on?.('resize', render)
}
`
writeFileSync(outFile, code)
console.log(outFile, Buffer.byteLength(code), 'bytes')
