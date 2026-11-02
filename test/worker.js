import draw from '../dist/ridges.js'
onmessage = ({ data }) => {
  const t = performance.now()
  try {
    draw({ canvas: data.canvas, theme: { dark: data.dark }, size: { width: 1200, height: 700, dpr: 1 }, style: {}, on: () => {} })
    postMessage(`drawn in ${Math.round(performance.now() - t)} ms`)
  } catch (e) { postMessage('error ' + e.message) }
}
