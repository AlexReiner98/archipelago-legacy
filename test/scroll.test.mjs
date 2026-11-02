// node test/scroll.test.mjs: the panel's hits follow its scroll.
import assert from 'node:assert'
import { panel, defaults, DIALS } from '../src/dials.js'
const ctx = new Proxy({ measureText: () => ({ width: 40 }) }, { get: (t, k) => t[k] ?? (() => {}), set: () => true })
const values = defaults()
const p = panel(values, { panel: '#000', line: '#111', text: '#fff', muted: '#888', accent: '#00f' })
p.paint(ctx, 400)
for (const s of DIALS) if (!s.open) {
  // Open every section by its header, wherever it now is.
  for (let y = 0; y < 3000; y += 5) { const h = p.hit(20, y); if (h?.section === s.section) { p.toggle(s.section); p.paint(ctx, 400); break } if (!h && y > 400) { p.scrollBy(300); p.paint(ctx, 400); y = 0 } }
}
p.scrollBy(-1e6); p.paint(ctx, 400)
// A point on a control, low on the panel.
let at = 300
while (!p.hit(100, at)?.dial && at < 400) at++
const top = p.hit(100, at)
assert.ok(p.scrollBy(500), 'the panel scrolls when it runs past the foot')
p.paint(ctx, 400)
const after = p.hit(100, at)
assert.notStrictEqual(after?.dial, top?.dial, 'the same point finds a lower control once scrolled')
assert.ok(!p.hit(300, 300), 'a point right of the panel finds nothing')
for (const f of p.fields()) assert.ok(f.y0 >= 0 && f.y1 <= 400, 'a laid field is wholly in sight')
p.scrollBy(1e6); p.paint(ctx, 400)
assert.ok(!p.scrollBy(10), 'the scroll stops at the foot')
console.log('ok:', top?.dial?.key ?? top?.section, '->', after?.dial?.key ?? after?.section)
