import draw from '../ridges-smooth.js'
const hear = {}
onmessage = ({ data }) => {
  if (data.event) return hear[data.event]?.(data.e)
  const t = performance.now()
  try {
    draw({
      canvas: data.canvas,
      theme: { dark: data.dark, inner: '#1d1d1b', line: '#3a3a36', text: '#e7e4e0', muted: '#9a978f', sea: '#3198e8' },
      size: { width: 1200, height: 700, dpr: 1 },
      style: {},
      on: (name, fn) => { hear[name] = fn },
      field: (key, spec) => postMessage({ field: { key, spec } }),
      cursor: name => postMessage({ cursor: name }),
    })
    postMessage({ title: `drawn in ${Math.round(performance.now() - t)} ms` })
  } catch (e) { postMessage({ title: 'error ' + e.message }) }
}
