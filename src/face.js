// A face from a glyph table (each character its advance and outline in font
// units, y up), answering as ttf.js's font does: path data for a line of text.
export function face({ unitsPerEm, chars }) {
  return {
    unitsPerEm,
    line(text, { x = 0, y = 0, size = 100, track = 0 } = {}) {
      const s = size / unitsPerEm
      let pen = x, d = ''
      for (const ch of text) {
        const [advance, outline] = chars[ch] || chars['?'] || [unitsPerEm / 2, '']
        let i = 0
        d += outline.replace(/-?[\d.]+/g, n => (i++ % 2 ? y - n * s : pen + n * s).toFixed(1))
        pen += advance * s + track * size
      }
      return { d, width: pen - x - track * size }
    },
  }
}
