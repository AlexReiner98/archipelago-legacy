// node dump.js: writes the land's height field as a greyscale PGM, for looking at.
import { writeFileSync } from 'node:fs'
import { land } from './src/land.js'
const f = land({ seed: process.argv[2] || 'hero' })
const px = Buffer.from(Array.from(f.h, v => Math.round(127 + 127 * v)))
writeFileSync('out/field.pgm', Buffer.concat([Buffer.from(`P5 ${f.cols} ${f.rows} 255\n`), px]))
