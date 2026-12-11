// node test/menu.test.mjs: a select opens a menu of its options, a click picks one, a click elsewhere closes it.
import assert from 'node:assert'
import { panel, defaults, press } from '../src/dials.js'
import { PRESETS } from '../src/presets.js'
const ctx = new Proxy({ measureText: () => ({ width: 40 }) }, { get: (t, k) => t[k] ?? (() => {}), set: () => true })
const values = defaults()
const p = panel(values, { panel: '#000', line: '#111', text: '#fff', muted: '#888', accent: '#00f' })
p.paint(ctx, 600)
let at = 0
while (!(p.hit(100, at)?.dial?.key === 'preset') && at < 600) at++
const select = p.hit(100, at)
assert.ok(select?.rows?.length, 'a click on the preset select finds its options')
p.openMenu(select)
p.paint(ctx, 600)
// The menu opens under the control: its third option is two rows lower than the first.
const first = p.hit(100, select.y1 + 4 + 11), third = p.hit(100, select.y1 + 4 + 2 * 22 + 11)
assert.strictEqual(first.pick, select.rows[0].value, 'the first row picks the first option')
const name = Object.keys(PRESETS)[2]
assert.strictEqual(third.pick, name, 'the third row picks the third preset')
assert.ok(press(third, values))
assert.strictEqual(values.preset, name, 'picking a preset loads it')
assert.ok(p.hit(400, 10).close, 'a click outside the menu closes it')
p.closeMenu()
p.paint(ctx, 600)
assert.strictEqual(p.hit(100, at)?.dial?.key, 'preset', 'once closed, the panel answers again')
// A select low in the panel opens over itself.
const low = { ...select, y0: 560, y1: 584 }
p.openMenu(low)
p.paint(ctx, 600)
assert.strictEqual(p.hit(100, 550).pick !== undefined || p.hit(100, 550).inside, true, 'a low menu opens above its control')
console.log('ok: preset menu picks', name)
