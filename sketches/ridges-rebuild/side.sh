#!/bin/sh
# side.sh <seed>: draws the hero, renders it, and sets it above the oracle in out/side.jpg.
node src/cli.js "${1:-hero}" out && sh render.sh "out/${1:-hero}-dark.svg" out/hero-dark.png && python -c "
from PIL import Image
a=Image.open('out/hero-dark.png').convert('RGB'); b=Image.open('oracle/hero-dark.png').convert('RGB')
c=Image.new('RGB',(600,630)); c.paste(a.resize((600,315)),(0,0)); c.paste(b.resize((600,315)),(0,315)); c.save('out/side.jpg',quality=85)"
