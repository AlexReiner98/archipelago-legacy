// Draws each preset from the merged build, to look at together.
import { readFileSync, writeFileSync } from 'node:fs'
import { font } from '../src/ttf.js'
import { picture } from '../src/picture.js'
import { svg } from '../src/svg.js'
import { defaults, PRESETS } from '../src/dials.js'
const f = font(readFileSync('C:/Windows/Fonts/georgia.ttf'))
for (const [name, o] of Object.entries(PRESETS)) {
  const made = picture(f, { ...defaults(), ...o })
  writeFileSync(`out/p-${name}.svg`, svg(made.drawn, 'dark', made.name, made.weight))
  console.log(name, made.drawn.frame.w, made.drawn.frame.h, made.drawn.marks.length)
}
