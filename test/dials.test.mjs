// node test/dials.test.mjs: the panel's dials cover the setup, keep to their ranges, and act as the spec says.
import assert from 'node:assert'
import { DIALS, defaults, press, valueAt, snap, typed, panel, MENU } from '../src/dials.js'
import { START, PRESETS, OPENING } from '../src/presets.js'
import { PLACE_ORDER } from '../src/colour.js'

const dials = DIALS.flatMap(s => s.items.flatMap(d => d.items ?? [d]))
// Values no dial of its own sets: seed (Reseed moves it), Draw at (display only, 11.10).
const INTERNAL = ['seed', 'drawAt', 'custom', 'preset']
const keyed = new Set(dials.map(d => d.key))
for (const k of Object.keys(START)) assert.ok(keyed.has(k) || INTERNAL.includes(k), `a dial for ${k}`)

const sliders = dials.filter(d => d.min !== undefined)
const inRange = (where, v) => {
  for (const d of sliders) {
    assert.strictEqual(typeof v[d.key], 'number', `${where}: ${d.key} is a number`)
    assert.ok(v[d.key] >= d.min && v[d.key] <= d.max, `${where}: ${d.key} = ${v[d.key]} in ${d.min}..${d.max}`)
    assert.strictEqual(snap(d, v[d.key]), v[d.key], `${where}: ${d.key} = ${v[d.key]} on its step`)
  }
  for (const d of dials) if (d.when) d.when(v)
  for (const d of dials.filter(d => d.kind === 'select' && !d.load))
    assert.ok(d.options.some(([o]) => o === v[d.key]), `${where}: ${d.key} = ${v[d.key]} is in its menu`)
}
inRange('start', START)
inRange('defaults', defaults())
assert.strictEqual(defaults().preset, OPENING)

// Every preset loads through the menu, and the panel paints over it.
const ctx = new Proxy({ measureText: () => ({ width: 40 }) }, { get: (t, k) => t[k] ?? (() => {}), set: () => true })
const presetDial = dials.find(d => d.key === 'preset')
for (const name of Object.keys(PRESETS)) {
  const v = defaults()
  v.custom = { faroe: { colours: ['#000000'] } }
  presetDial.load(v, name)
  assert.strictEqual(v.preset, name)
  assert.deepStrictEqual(v.custom, {})
  inRange(name, v)
  panel(v, {}).paint(ctx, 400)
}
// Stepping the menu loads the next preset.
{ const v = defaults(); assert.ok(press({ dial: presetDial, step: 1 }, v)); const keys = Object.keys(PRESETS); assert.strictEqual(v.preset, keys[(keys.indexOf(OPENING) + 1) % keys.length]) }

const button = key => dials.find(d => d.key === key)
{ const v = defaults(), s = v.seed; assert.ok(press({ dial: button('reseed') }, v)); assert.strictEqual(v.seed, s + 1) }
const ticks = key => { const v = defaults(); v.ticked = []; press({ dial: button(key) }, v); return v.ticked }
assert.strictEqual(ticks('all').length, 23)
assert.strictEqual(ticks('canada').length, 7)
assert.strictEqual(ticks('elsewhere').length, 7)
assert.deepStrictEqual(ticks('all'), PLACE_ORDER)

// A place tick flips one place and keeps panel order.
{ const v = defaults(); const d = dials.find(d => d.place === 'faroe'); press({ dial: d }, v); assert.ok(!v.ticked.includes('faroe')); press({ dial: d }, v); assert.deepStrictEqual(v.ticked, PLACE_ORDER) }

// Shuffle: same colours and weights, paired; accents untouched.
{
  const v = defaults(), p = MENU.find(p => p.key === v.palette)
  press({ dial: button('shuffle') }, v)
  const c = v.custom[v.palette]
  assert.deepStrictEqual([...c.colours].sort(), [...p.colours].sort())
  c.colours.forEach((h, i) => assert.strictEqual(c.weights[i], p.weights[p.colours.indexOf(h)]))
  assert.ok(!('accents' in c))
}

// A swatch typed writes the whole palette into custom.
{ const v = defaults(); assert.ok(typed(v, 'swatch0', '#ABCDEF')); assert.strictEqual(v.custom[v.palette].paper, '#abcdef'); assert.ok(!typed(v, 'swatch2', 'red')) }

// valueAt snaps from the minimum, with the step's decimals.
{
  const pattern = dials.find(d => d.key === 'pattern'), name = dials.find(d => d.key === 'nameSize')
  assert.strictEqual(valueAt({ dial: pattern, track: [0, 180] }, 0), -0.3)
  assert.strictEqual(valueAt({ dial: pattern, track: [0, 180] }, 33), 0.05)
  assert.strictEqual(valueAt({ dial: name, track: [0, 260] }, 13), 0.055)
  assert.strictEqual(valueAt({ dial: name, track: [0, 260] }, 999), 0.3)
}
assert.strictEqual(MENU.length, 28) // the spec's 27 and Old chart (charts.js)
console.log('ok: dials', dials.length, 'sliders', sliders.length)
