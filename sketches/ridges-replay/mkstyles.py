import json
ids = {k[1:]: v for k, v in json.load(open('ids.json'))['result']['created'].items()}
M = [
    ('c8c384d', 'The labyrinth', 'Plain Gray-Scott on the oracle\'s grid: a labyrinth that fills the frame.', 'wrap'),
    ('be1b8dc', 'First islands', 'Worms grown coarse and set in a ring round the title\'s clearing: islands, domed.', 'wrap'),
    ('a122cd4', 'Strata', 'Each row one silhouette per island, strata laid over it, coloured by place.', 'wrap'),
    ('c556bb5', 'Measured land', 'Land and shallows measured to the oracle: 19.0% land against its 19.9%.', 'wrap'),
    ('1015b0b', 'The name', 'Georgia read from its own TTF, the name set in the land as scan lines.', 'wrap'),
    ('de50c41', 'On the map', 'The first code sent to the map: land in two bands round the name, drawn in a worker.', 'build'),
    ('64848a2', 'Dials', 'Sixteen dials in six sections, painted on the drawing\'s own canvas.', 'build'),
    ('1042bea', 'Merged', 'Palettes, land modes and the letter, and clouds, merged from three sessions.', 'build'),
    ('3244b79', 'Presets', 'Frame sizes and presets, the ground following the page\'s theme, a panel that scrolls.', 'build'),
]
for i, (h, name, lead, how) in enumerate(M):
    made = ("That commit's random, land and ridges, as they were; it had no drawing of its own yet, so a small "
            "painter of the replay's draws the marks its svg.js wrote, and its name is kept as a path set from Georgia.") if how == 'wrap' else \
           "That commit's own `build.js` output, `dist/ridges.js`, unchanged."
    body = f"{lead}\n\n## Code\nThe rebuild as commit `{h}` left it ([the commit]({ids[h]})). {made}\n\n## Not the live one\nA still point of the replay. The rebuild's live drawing is e_b843fbsq."
    d = {'run': 'e_gk63r3tu',
         'reason': f'A drawing that still runs for the rebuild\'s milestone "{name}" (commit {h}), for the replay (e_nn2mjtxw)',
         'authority': {'of': 'agent', 'basis': 'Task e_nn2mjtxw: a live drawing per milestone, built from that commit\'s code'},
         'source': {'uri': f'git:ridges-rebuild {h}', 'kind': 'commit'},
         'ops': [
             {'op': 'create', 'ref': 's', 'type': 'style', 'title': f'Ridges at {h}: {name}', 'status': 'current', 'body': body, 'props': {'code': '@code'}},
         ]}
    json.dump(d, open(f'styles/{h}.change.json', 'w', encoding='utf-8'), ensure_ascii=False)
json.dump([[h,n,20+i,ids[h]] for i,(h,n,_,_) in enumerate(M)],open('milestones.json','w'))
print('ok')
