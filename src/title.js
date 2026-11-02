// The name set in the land: Georgia outlines, capitals spaced a third of the
// size (The ridges kit), placed in the frame; its box is what the land clears.
export function title(face, text, { width = 1200, height = 630, size = 86, track = 0.26, capitals = true, position = 'centre' } = {}) {
  size = +size; track = +track
  const words = capitals ? text.toUpperCase() : text
  const probe = face.line(words, { size, track })
  const cap = size * 0.69
  const x = position === 'lower left' ? width * 0.07 : (width - probe.width) / 2
  const base = position === 'centre' ? height * 0.49 + cap / 2 : height * 0.86
  const { d } = face.line(words, { x, y: base, size, track })
  return { d, box: { x0: x, x1: x + probe.width, y0: base - cap, y1: base }, size }
}
