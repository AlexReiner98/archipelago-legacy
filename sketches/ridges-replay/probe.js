// A probe: writes what the drawing is handed, to see whether a view's steps reach it.
export default function draw({ canvas, answer, style, size, theme }) {
  const ctx = canvas.getContext('2d')
  canvas.width = size.width; canvas.height = size.height
  ctx.fillStyle = '#161614'; ctx.fillRect(0, 0, size.width, size.height)
  ctx.fillStyle = '#e7e4e0'; ctx.font = '14px monospace'
  const lines = []
  const keys = o => o && typeof o === 'object' ? Object.keys(o).join(', ') : String(o)
  lines.push('answer: ' + keys(answer))
  for (const k of Object.keys(answer || {})) {
    const v = answer[k]
    lines.push('  ' + k + ': ' + (Array.isArray(v) ? 'array ' + v.length + ' ' + JSON.stringify(v[0] ?? null).slice(0, 220) : JSON.stringify(v)?.slice(0, 240)))
  }
  lines.push('lens keys: ' + keys(answer?.lens))
  const st = answer?.lens?.steps ?? style?.steps ?? answer?.steps
  lines.push('steps: ' + (Array.isArray(st) ? st.length + ' ' + JSON.stringify(st[3]).slice(0, 220) : String(st)))
  lines.push('style has steps: ' + ('steps' in (style || {})))
  lines.push('style: ' + keys(style))
  lines.push('theme: ' + keys(theme))
  lines.forEach((l, i) => ctx.fillText(l.slice(0, 200), 10, 24 + i * 20))
}
