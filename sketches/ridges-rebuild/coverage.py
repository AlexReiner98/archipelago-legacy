# python coverage.py <svg>...: land and shallows as masks (rendered by render.sh), then
# how much of the frame each covers, how many islands, and where the sea reaches.
import re, subprocess, sys, os
import numpy as np
from PIL import Image

def mask(path, keep):
    s = open(path).read()
    title = s.rfind('<g transform="scale(0.25)"') > s.find('<g transform="scale(0.25)"')
    s = re.sub(r'<rect [^>]*/>', '<rect width="1200" height="630" fill="#000"/>', s, count=1)
    def paint(m):
        tag = m.group(0)
        if 'clip-path' in tag or 'H' in re.search(r'd="([^"]*)"', tag).group(1)[:40]: kind = 'title'
        elif 'fill="none"' in tag: kind = 'swell'
        elif 'stroke="none"' in tag: kind = 'title'
        elif 'stroke-width="1.2"' in tag: kind = 'water'
        else: kind = 'land'
        if kind not in keep: return ''
        tag = re.sub(r'fill="[^"]*"', 'fill="#fff"', tag)
        return re.sub(r'stroke="[^"]*"', 'stroke="#fff"', tag) if kind == 'swell' else tag.replace('<path ', '<path stroke="#fff" ', 1)
    s = re.sub(r'<clipPath.*?</clipPath>', '', s)
    s = re.sub(r'<path [^>]*/>', paint, s)
    s = s.replace('stroke="#0b0a0a"', 'stroke="#fff"')
    tmp = f'out/_mask.svg'; open(tmp, 'w').write(s)
    subprocess.run(['sh', 'render.sh', tmp, 'out/_mask.png'], check=True)
    return np.asarray(Image.open('out/_mask.png').convert('L')) > 40

def islands(m):
    seen = np.zeros_like(m); count = 0; h, w = m.shape
    for y0, x0 in zip(*np.nonzero(m)):
        if seen[y0, x0]: continue
        count += 1; stack = [(y0, x0)]; seen[y0, x0] = True; size = 0
        while stack:
            y, x = stack.pop(); size += 1
            for yy, xx in ((y-1,x),(y+1,x),(y,x-1),(y,x+1)):
                if 0 <= yy < h and 0 <= xx < w and m[yy, xx] and not seen[yy, xx]:
                    seen[yy, xx] = True; stack.append((yy, xx))
        if size < 30: count -= 1
    return count

for path in sys.argv[1:]:
    land, water, swell = mask(path, {'land'}), mask(path, {'water', 'land'}), mask(path, {'swell'})
    ys, xs = np.nonzero(swell)
    print(f"{path}: land {100*land.mean():.1f}%  land+shallows {100*water.mean():.1f}%  islands {islands(land[::2, ::2])}  "
          f"sea x {xs.min()}..{xs.max()} y {ys.min()}..{ys.max()}  land y {np.nonzero(land)[0].min()}..{np.nonzero(land)[0].max()}")
