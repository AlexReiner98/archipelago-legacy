// Draws the merged build in several settings, each as an SVG, to look at together.
import { readFileSync, writeFileSync } from 'node:fs'
import { font } from '../src/ttf.js'
import { picture } from '../src/picture.js'
import { svg } from '../src/svg.js'
import { defaults } from '../src/dials.js'
const f = font(readFileSync('C:/Windows/Fonts/georgia.ttf'))
const runs = {
  diffusion: {}, noise: { mode: 'noise' }, chains: { mode: 'chains' }, along: { mode: 'along' },
  letter: { seedLetter: true, text: '' }, overcast: { clouds: 1, wind: 1 }, gulf: { palette: 'Gulf Islands' },
}
for (const [name, o] of Object.entries(runs)) {
  const t = Date.now()
  try {
    const made = picture(f, { ...defaults(), ...o })
    writeFileSync(`out/v-${name}.svg`, svg(made.drawn, 'dark', made.name, made.weight))
    console.log(name, made.drawn.marks.length, 'ridges', Date.now() - t, 'ms')
  } catch (e) { console.log(name, 'ERROR', e.message) }
}
