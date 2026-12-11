# Builds the replay view's steps from the log: items as they were made, status as it
# moved, beats as they were told, commits at their own times with their milestone views.
import json, subprocess
from datetime import datetime, timezone, timedelta

R = r'C:\Users\imjyx\Documents\Github\ridges-rebuild'
ev = json.load(open('events.json'))
flat = json.load(open('flat.json'))
commit_ids = {k[1:]: v for k, v in json.load(open('ids.json'))['result']['created'].items()}
made = json.load(open('made.json'))          # sha -> [style, lens]
beats = json.load(open('beats.json'))        # [{at, by, said}]

items = {i['id']: i for i in flat['items']}
mine = set(commit_ids.values()) | {v[1] for v in made.values()}
keep = set(items) - mine

def t(s):
    return datetime.fromisoformat(s.replace('Z', '+00:00'))

happen = []  # (time, order, kind, data)
for e in ev:
    tid = e['target_id']
    if tid not in keep:
        continue
    if e['action'] == 'entity.create':
        happen.append((t(e['ts']), 0, 'add', tid, (e.get('detail') or {}).get('status')))
    elif e['action'] == 'entity.update':
        st = ((e.get('detail') or {}).get('changes') or {}).get('status')
        if st:
            happen.append((t(e['ts']), 1, 'flag', tid, st['to']))
log = subprocess.run(['git', '-C', R, 'log', '--all', '--format=%h%x1f%cI%x1f%s'], capture_output=True, text=True, encoding='utf-8').stdout
for line in log.strip().splitlines():
    h, when, subj = line.split('\x1f')
    happen.append((t(when).astimezone(timezone.utc), 2, 'commit', h, subj))
for b in beats:
    happen.append((t(b['at']), 3, 'beat', b['by'], b['said']))
happen.sort(key=lambda x: (x[0], x[1]))

CH = [('plan', '14:00'), ('oracle', '14:20'), ('land', '14:30'), ('rows', '16:10'), ('name', '16:30'),
      ('on the map', '16:55'), ('dials', '17:20'), ('in parallel', '17:31'), ('review', '17:50'), ('second room', '18:00:30')]
day = datetime(2026, 11, 2, tzinfo=timezone.utc)
def chapter_of(x):
    name = CH[0][0]
    for n, hm in CH:
        parts = [int(p) for p in hm.split(':')] + [0]
        if x >= day + timedelta(hours=parts[0], minutes=parts[1], seconds=parts[2]):
            name = n
    return name

steps = []; cur = None; seen = set()
def step(x):
    global cur
    cur = {'add': [], 'flag': {}, 'lines': [], '_t': x, '_ch': chapter_of(x)}
    steps.append(cur)
    return cur

pending = {'add': [], 'flag': {}}
for x, _, kind, a, b in happen:
    if kind == 'add':
        if a not in seen:
            pending['add'].append(a); seen.add(a)
    elif kind == 'flag':
        pending['flag'][a] = b
    else:
        s = step(x)
        s['add'] += pending['add']; s['flag'].update(pending['flag'])
        pending = {'add': [], 'flag': {}}
        if kind == 'commit':
            s['add'].append(commit_ids[a])
            if a in made:
                s['add'].append(made[a][1])
            s['lines'].append({'by': f'commit {a}', 'text': b})
        else:
            s['lines'].append({'by': a, 'text': b})
if pending['add'] or pending['flag']:
    s = step(happen[-1][0]); s['add'] += pending['add']; s['flag'].update(pending['flag'])

# A commit and the beat told within two minutes of it are one step.
merged = []
for s in steps:
    p = merged[-1] if merged else None
    if p and p['_ch'] == s['_ch'] and (s['_t'] - p['_t']) < timedelta(minutes=2) and len(p['lines']) < 2:
        p['add'] += s['add']; p['flag'].update(s['flag']); p['lines'] += s['lines']
    else:
        merged.append(s)

out = []; counts = {}
for s in merged:
    counts[s['_ch']] = counts.get(s['_ch'], 0) + 1
last = None
for s in merged:
    o = {}
    if s['add']: o['add'] = s['add']
    if s['flag']: o['flag'] = s['flag']
    if s['lines']: o['lines'] = s['lines']
    if s['_ch'] != last:
        o['chapter'] = {'name': s['_ch'], 'when': s['_t'].strftime('%Y-%m-%dT%H:%M:%SZ'), 'count': counts[s['_ch']]}
        last = s['_ch']
    out.append(o)
json.dump(out, open('steps.json', 'w', encoding='utf-8'), ensure_ascii=False)
print(len(out), 'steps;', sum(len(o.get('add', [])) for o in out), 'adds;', counts)
missing = keep - seen
print('never added:', [(m, items[m]['title']) for m in missing])
