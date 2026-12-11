# python stats.py <svg>...: the shape of each picture's ridges, land and water (stroke 1.2) apart.
import re, sys
def q(a, p): a = sorted(a); return a[int(p * (len(a) - 1))] if a else 0
for path in sys.argv[1:]:
    groups = {'land': [], 'water': []}
    for tag in re.findall(r'<path [^>]*/>', open(path).read()):
        d = re.search(r'd="(M[^"]*z)"', tag)
        if not d: continue
        m = re.match(r'M([\d.]+) ([\d.]+)l(.*)z', d.group(1))
        if not m: continue
        nums = [float(x) for x in re.findall(r'-?[\d.]+', m.group(3))]
        x = y = top = 0
        for i in range(0, len(nums) - 1, 2):
            x += nums[i]; y += nums[i + 1]; top = min(top, y)
        groups['water' if 'stroke-width="1.2"' in tag else 'land'].append((-top, x))
    for k, r in groups.items():
        rise = [a for a, _ in r]; width = [b for _, b in r]
        print(f"{path} {k}: {len(r)}; rise 25/50/75/95 {q(rise,.25):.0f}/{q(rise,.5):.0f}/{q(rise,.75):.0f}/{q(rise,.95):.0f}; width {q(width,.25):.0f}/{q(width,.5):.0f}/{q(width,.75):.0f}/{q(width,.95):.0f}")
