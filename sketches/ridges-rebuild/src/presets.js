// The setup, as data (spec sections 10 and 11): every value the picture reads,
// its start on a fresh page, and the eleven presets as each loads.

export const FRAMES = {
  page: { w: 800, h: 1000, label: 'Page, 800 × 1000' },
  hero: { w: 1600, h: 800, label: 'Hero, 1600 × 800' },
  wide: { w: 2400, h: 900, label: 'Wide hero, 2400 × 900' },
  share: { w: 1200, h: 630, label: 'Share image, 1200 × 630' },
}

// The Face menu (7.1): value, label, group.
export const FACES = [
  ['Fraunces, serif', 'Fraunces', 'Serif, open licence'],
  ['Newsreader, serif', 'Newsreader', 'Serif, open licence'],
  ['Literata, serif', 'Literata', 'Serif, open licence'],
  ['Inter, sans-serif', 'Inter', 'Sans, open licence'],
  ['Manrope, sans-serif', 'Manrope', 'Sans, open licence'],
  ['"Space Grotesk", sans-serif', 'Space Grotesk', 'Sans, open licence'],
  ['"Bricolage Grotesque", sans-serif', 'Bricolage Grotesque', 'Sans, open licence'],
  ['Archivo, sans-serif', 'Archivo', 'Sans, open licence'],
  ['system-ui, -apple-system, "Segoe UI", sans-serif', 'System UI', 'On this computer'],
  ['Georgia, "Times New Roman", serif', 'Georgia', 'On this computer'],
  ['"Arial Black", "Helvetica Neue", Arial, sans-serif', 'Arial Black', 'On this computer'],
  ['Impact, "Arial Narrow", sans-serif', 'Impact', 'On this computer'],
]
const face = label => FACES.find(f => f[1] === label)[0]

const ALL = ['faroe', 'galapagos', 'rajaAmpat', 'haidaGwaii', 'cyclades', 'svalbard', 'maldives', 'hawaii',
  'arctic', 'gulfIslands', 'brokenGroup', 'thirtyThousand', 'thousandIslands', 'mingan', 'magdalen', 'fundyIsles',
  'discovery', 'greatSlave', 'belcher', 'lakeOfTheWoods', 'superior', 'mahone', 'notreDame']

// A fresh page (section 11's Start column).
export const START = {
  palette: 'haidaGwaii', background: null, richness: 1, photos: true,
  face: face('System UI'), weight: 600, frame: 'page',
  name: false, nameText: 'Archipelago', nameSize: 0.1, clearing: 1, flow: 0, flowReach: 1, flowRoom: 0.2, wholeName: true,
  capitals: false, italic: false, glow: true, spacing: 0, position: 'low-left',
  lineWeight: 1, thickening: 1, glowAmount: 1, halo: 1, glowColour: 'pale',
  emblem: false, drawAt: 0,
  source: 'chains', letterOn: false, letter: 'A', letterSize: 0.85, letterStrength: 1,
  pattern: 0.3, scale: 0.4, variety: 0.3, warp: 0.3, noise: 0.2, archipelagos: 4, onMap: true, ticked: ALL,
  land: 0.5, islands: 0.5, height: 0.5, maxSlope: 2, slopeVariety: 0.6, peaks: 0.6, rugged: 0.5,
  step: 0.9, soft: 0.3, bands: 3,
  rows: 90, swell: true, swellReach: 0,
  clouds: 0, cloudSize: 1, heart: 1, tips: 0.15, fromPeaks: 0.8, spread: 0.5, wind: 0.6, windDir: 0, opacity: 0.92, shadow: 0.5,
  sweep: false, sweepSeconds: 3, sweepWay: 'turns', sweepLine: true,
  landforms: true, hierarchy: 0.6, age: 0.6, relief: 0.6, edges: 0.5, foothills: 0.6, shallows: 0.4, line: 1.2, repeat: false,
  seed: 1,
}

// What a preset that lacks a value gets: the start, but for these.
export const FALLBACK = { ...START, onMap: false, face: face('Fraunces'), ticked: [] }

// The geography the three Share-likes and the heroes share.
const LAND = {
  source: 'diffusion', background: '#161614', richness: 1, photos: true, onMap: false, landforms: true, repeat: false,
  pattern: 1, scale: 0.75, variety: 0.45, warp: 1.39, noise: 0.2, archipelagos: 7, land: 0.27, islands: 0,
  height: 3, rugged: 1.63, step: 1.29, soft: 1, bands: 2, rows: 165, line: 0.6, hierarchy: 0.05, age: 0,
  shallows: 2.02, relief: 2, edges: 0.69, foothills: 1.92, peaks: 0, maxSlope: 0.75, slopeVariety: 0.53,
  clouds: 0.35, cloudSize: 0.96, heart: 2.45, tips: 0.1, shadow: 0, fromPeaks: 0.96, spread: 0, wind: 2, windDir: 360, opacity: 1,
  letterOn: false, letter: 'A', letterSize: 0.85, letterStrength: 1, ticked: ALL, seed: 15, palette: 'haidaGwaii',
}
const HERO_END_TICKS = ['haidaGwaii', 'arctic', 'brokenGroup', 'thirtyThousand', 'thousandIslands', 'magdalen', 'mahone']
const NINE = ['haidaGwaii', 'arctic', 'gulfIslands', 'brokenGroup', 'thirtyThousand', 'thousandIslands', 'mingan', 'magdalen', 'fundyIsles']

// The eleven presets, each as the panel stands once it is loaded (section 10's table).
const SHARE_NAME = { name: true, nameText: 'Archipelago', capitals: true, italic: false, spacing: 0.33, position: 'centre', glow: true, glowColour: 'pale' }
export const PRESETS = {
  Share: { ...FALLBACK, ...LAND, frame: 'share', face: face('Georgia'), weight: 400, swell: false, swellReach: 0,
    ...SHARE_NAME, nameSize: 0.125, clearing: 0.96, lineWeight: 1.21, thickening: 0, glowAmount: 0, halo: 0,
    flow: 1, flowReach: 3, flowRoom: 1, wholeName: false, emblem: false, drawAt: 0 },
  'Share v2': { ...FALLBACK, ...LAND, frame: 'share', face: face('Georgia'), weight: 400, swell: true,
    ...SHARE_NAME, nameSize: 0.12, clearing: 1.21, lineWeight: 1, thickening: 1, glowAmount: 0, halo: 0,
    flow: 1, flowReach: 1, flowRoom: 0.2, wholeName: true, emblem: false, drawAt: 0 },
  Hero: { ...FALLBACK, ...LAND, land: 0.26, frame: 'hero', face: face('Georgia'), swell: true, emblem: false, drawAt: 0 },
  'Hero 2': { ...FALLBACK, ...LAND, frame: 'share', face: face('System UI'), weight: 700, swell: true,
    name: true, nameText: 'A living map of all your work', nameSize: 0.09, clearing: 0.9, capitals: false, italic: false,
    spacing: 0, position: 'centre', emblem: false, drawAt: 0 },
  'Hero Start': { ...FALLBACK, ...LAND, frame: 'hero', face: face('Georgia'), weight: 600, swell: true,
    pattern: 0.3, scale: 0.3, warp: 1.95, noise: 0, land: 0.45,
    name: false, nameText: 'Archipelago', nameSize: 0.1, clearing: 1, capitals: false, italic: false, spacing: 0, position: 'low-left', emblem: false, drawAt: 0 },
  'Hero End': { ...FALLBACK, ...LAND, frame: 'hero', face: face('Georgia'), weight: 600, swell: true, seed: 84, ticked: HERO_END_TICKS,
    pattern: 1.5, scale: -0.15, warp: 1.51, noise: 0, land: 0,
    name: false, nameText: 'Archipelago', nameSize: 0.1, clearing: 1, capitals: false, italic: false, spacing: 0, position: 'low-left', emblem: false, drawAt: 0 },
  Clouds: { ...FALLBACK, ...LAND, land: 0.26, face: face('Georgia') },
  Balanced: { ...FALLBACK, source: 'diffusion', seed: 11, palette: 'haidaGwaii', richness: 2, photos: true, onMap: true, landforms: false, ticked: NINE,
    pattern: 0.85, scale: 0.7, variety: 0, warp: 0.63, noise: 0.02, archipelagos: 12, land: 0.68, islands: 0.82,
    height: 0.19, rugged: 0.41, step: 1.55, soft: 1, bands: 4, rows: 100, line: 0.25, hierarchy: 1, age: 0.25,
    shallows: 0.7, relief: 1, edges: 0.39, foothills: 0.86, peaks: 0.6 },
  Chunky: { ...FALLBACK, source: 'diffusion', seed: 11, palette: 'haidaGwaii', richness: 2, photos: true, onMap: true, landforms: false, ticked: NINE,
    pattern: 0.85, scale: 0.8, variety: 0, warp: 0.63, noise: 0.38, archipelagos: 12, land: 0.68, islands: 0.82,
    height: 0.19, rugged: 0.41, step: 1.55, soft: 1, bands: 4, rows: 35, line: 0, hierarchy: 1, age: 0.25,
    shallows: 0.7, relief: 1, edges: 0.39 },
  'Group of seven vibes': { ...FALLBACK, ...LAND, seed: 5, land: 0.26, shallows: 3, frame: 'page', face: face('Fraunces'), weight: 600,
    background: null, clouds: 0, cloudSize: 1, heart: 1, tips: 0.15, shadow: 0.5, fromPeaks: 0.8, spread: 0.5, wind: 0.6, windDir: 0, opacity: 0.92 },
  Emblem: { ...FALLBACK, ...LAND, palette: 'arctic', seed: 40, ticked: HERO_END_TICKS, frame: 'page', face: face('Georgia'), background: null,
    letterOn: true, letter: 'A', letterSize: 1.01, letterStrength: 0.98,
    pattern: 1.15, scale: 0.65, variety: 0, warp: 0, noise: 0, archipelagos: 1, land: 0.26, rows: 50, line: 0,
    shallows: 2.14, edges: 0, maxSlope: 1.4, clouds: 0, swell: false, emblem: true, drawAt: 0 },
}
// Clouds and Group of seven keep the palette's deep water as the ground.
PRESETS.Clouds.background = null
// Alex's Wide spacing preset (saved on the map, e_ddfthb9r, 13 Nov 2026), less its palette: the base of the looks below.
const WIDE = { ...FALLBACK, ticked: ALL, age: 0, face: "Georgia, \"Times New Roman\", serif", flow: 0, glow: true, halo: 0, land: 0.27, line: 0.6, name: true, rows: 165, seed: 15, soft: 1, step: 1.29, tips: 0.1, warp: 1.39, wind: 2, bands: 2, edges: 0.69, frame: "share", heart: 2.45, noise: 0.2, onMap: false, peaks: 0, scale: 0.75, swell: false, clouds: 0.35, drawAt: 0, emblem: false, height: 3, italic: true, letter: "A", photos: true, relief: 2, repeat: false, rugged: 1.63, shadow: 0, source: "diffusion", spread: 0, weight: 400, islands: 0, opacity: 1, pattern: 1, spacing: 0.54, variety: 0.45, windDir: 360, capitals: true, clearing: 0.96, flowRoom: 1, letterOn: false, maxSlope: 0.75, nameSize: 0.125, nameText: "Archipelago", position: "centre", richness: 1, shallows: 2.02, cloudSize: 0.96, flowReach: 3, foothills: 1.92, fromPeaks: 0.96, hierarchy: 0.05, landforms: true, wholeName: false, background: null, glowAmount: 0, glowColour: "pale", letterSize: 0.85, lineWeight: 2.5, swellReach: 0, thickening: 0, archipelagos: 7, slopeVariety: 0.53, letterStrength: 1 }
// The six looks of charts.js, each the Wide spacing drawing in its palette.
for (const [name, palette] of [['Old chart', 'oldChart'], ['Polar survey', 'polarSurvey'], ['Modern sea chart', 'seaChart'], ['Topographic survey', 'topoSurvey'], ['Orbit', 'orbit'], ['Deep sounding', 'deepSounding']])
  PRESETS[name] = { ...WIDE, palette }
// Mixes: the Wide spacing drawing with each archipelago in a different look, the first one's ground behind all.
PRESETS['Survey atlas'] = { ...WIDE, palette: 'topoSurvey', mix: ['seaChart', 'polarSurvey', 'oldChart'] }
PRESETS['Night survey'] = { ...WIDE, palette: 'orbit', mix: ['deepSounding'] }
PRESETS['Every look'] = { ...WIDE, palette: 'oldChart', mix: ['polarSurvey', 'seaChart', 'topoSurvey', 'orbit', 'deepSounding'] }
// The page opened on Share (section 10); it opens on Old chart while Alex makes a historical-map drawing (13 Nov 2026).
export const OPENING = 'Old chart'
