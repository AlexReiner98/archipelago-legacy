# python profile.py <png>...: where the land lies, from pixels. Land is any pixel that is
# neither the dark ground, a swell line nor the shallows' blue; printed as its share in
# each of 10 bands down the frame and 12 across it, with the name's band left out.
import sys
import numpy as np
from PIL import Image
for path in sys.argv[1:]:
    a = np.asarray(Image.open(path).convert('RGB').resize((1200, 630))).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    lum = (r + g + b) / 3
    blue = (b > r + 25) & (b > g)
    land = (lum > 70) & ~blue
    land[260:340, 220:980] = False
    down = [land[i * 63:(i + 1) * 63].mean() for i in range(10)]
    across = [land[:, i * 100:(i + 1) * 100].mean() for i in range(12)]
    print(f"{path}: land {100 * land.mean():.1f}%  shallows {100 * blue.mean():.1f}%")
    print('  down  ', ' '.join(f"{100 * v:3.0f}" for v in down))
    print('  across', ' '.join(f"{100 * v:3.0f}" for v in across))
