import json, hashlib
c = {k[1:]: v for k, v in json.load(open('ids.json'))['result']['created'].items()}
order = [m[0] for m in json.load(open('meta.json'))]
groups = {}
for h in order:
    d = hashlib.md5(open(f'pics/{h}.jpg', 'rb').read()).hexdigest()
    groups.setdefault(d, []).append(h)
names = {'c8c384d': 'The labyrinth', 'be1b8dc': 'First islands', 'a122cd4': 'Strata', 'c556bb5': 'Measured land',
         '1015b0b': 'The name in the land', 'b0b6f8b': 'Two bands round the name', 'db1fa53': 'Palettes from the photos',
         'd3c88cd': 'Land modes, on their branch', '1042bea': 'Merged: the preset picture'}
base = 'C:\\Users\\imjyx\\Documents\\Github\\ridges-replay\\pics\\'
ops = []; g = []
for d, hs in groups.items():
    h = hs[0]; ref = 'p' + h
    tail = (', unchanged through ' + ', '.join('`' + x + '`' for x in hs[1:]) + '.') if len(hs) > 1 else '.'
    body = f"The hero, dark, as the code at `{h}` draws it{tail}\n\n## How it was made\n`node src/cli.js hero out` in a worktree of that commit, rendered with headless Chrome at 1200 \u00d7 630."
    ops.append({'op': 'create', 'ref': ref, 'type': 'file', 'title': 'Picture: ' + names[h], 'body': body,
                'status': 'current', 'props': {'path': base + h + '.png'}})
    ops.append({'op': 'link', 'type': 'part_of', 'from': ref, 'to': 'e_58nh62ez'})
    for x in hs:
        ops.append({'op': 'link', 'type': 'about', 'from': ref, 'to': c[x]})
    g.append(hs)
json.dump({'run': 'e_gk63r3tu', 'reason': "Each distinct picture the rebuild's commits draw, kept as a figure (a commit item cannot hold one)",
           'authority': {'of': 'agent', 'basis': "Rendered from each commit's own code"}, 'ops': ops},
          open('pics-change.json', 'w', encoding='utf-8'), ensure_ascii=False)
json.dump(g, open('groups.json', 'w'))
print(g)
