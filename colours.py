# python colours.py <svg> <oracle svg>: how a picture's land colours compare with the oracle's.
# Fills weighted by area (width x rise of each ridge): mean lightness and chroma, how many
# colours make 80% of the land, and the mean distance (RGB) from each picture's area to the
# other's nearest fill, both ways.
import re, sys
import numpy as np
def fills(path):
    out = {}
    for tag in re.findall(r'<path [^>]*/>', open(path).read()):
        if 'stroke-width="1.2"' in tag: continue
        f = re.search(r'fill="(#[0-9a-f]{6})"', tag); d = re.search(r'd="M[\d.]+ [\d.]+l([^"]*)z"', tag)
        if not f or not d: continue
        nums = [float(x) for x in re.findall(r'-?[\d.]+', d.group(1))]
        x = y = top = 0
        for i in range(0, len(nums) - 1, 2): x += nums[i]; y += nums[i + 1]; top = min(top, y)
        out[f.group(1)] = out.get(f.group(1), 0) + x * -top
    return out
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
def describe(f):
    cs = np.array([rgb(c) for c in f]); w = np.array(list(f.values())); w = w / w.sum()
    L = cs @ [0.2126, 0.7152, 0.0722] / 255; C = (cs.max(1) - cs.min(1)) / 255
    top = np.sort(w)[::-1].cumsum()
    return cs, w, (L * w).sum(), (C * w).sum(), int((top < 0.8).sum() + 1)
def reach(a, b):
    ca, wa = a[0], a[1]; cb = b[0]
    return float((wa * np.array([np.linalg.norm(cb - c, axis=1).min() for c in ca])).sum())
mine, oracle = describe(fills(sys.argv[1])), describe(fills(sys.argv[2]))
for name, d in (('picture', mine), ('oracle', oracle)):
    print(f'{name:8s} fills {len(d[0]):3d}  lightness {d[2]:.2f}  chroma {d[3]:.2f}  80% of land in {d[4]} colours')
print(f'distance picture->oracle {reach(mine, oracle):.1f}  oracle->picture {reach(oracle, mine):.1f}')
