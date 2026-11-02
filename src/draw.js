// The style's drawing: one picture, fitted to the view and centred on its
// ground, drawn again when the view is resized.
import { face } from './face.js'
import { GLYPHS } from './glyphs.js'
import { picture } from './picture.js'
import { paint, SCHEMES } from './paint.js'

export default function draw({ canvas, theme, size, style, on }) {
  const ctx = canvas.getContext('2d')
  const made = picture(face(GLYPHS), { seed: style?.seed ?? 'hero', text: style?.name ?? 'Archipelago' })
  const render = () => {
    const { width, height, dpr = 1 } = size
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    const scheme = theme?.dark === false ? 'paper' : 'dark'
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = SCHEMES[scheme].ground
    ctx.fillRect(0, 0, width, height)
    const scale = Math.min(width / 1200, height / 630) * 0.94
    paint(ctx, made, scheme, { x: (width - 1200 * scale) / 2, y: (height - 630 * scale) / 2, scale })
  }
  render()
  on?.('resize', render)
}
