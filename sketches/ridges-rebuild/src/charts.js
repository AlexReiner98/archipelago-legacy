// Palettes made by hand for a look, not drawn from photos of a place, kept apart from
// palettes.js (which tools-palettes.mjs writes whole). A palette here may carry its own
// ground, the colour behind everything when Background is From palette.
import { PALETTES } from './palettes.js'

PALETTES.push({
  // An old chart: rag paper gone to parchment, iron-gall ink gone brown, the land laid in
  // thin watercolour washes (ochres, sienna, sap green, rose madder, umber), the sea's
  // edge a faded verdigris that pales to the paper.
  key: 'oldChart', name: 'Old chart', group: 'By hand', credits: 0,
  paper: '#efe3c4', ink: '#3b2a1a', ground: '#e8d9b5',
  colours: ['#c9a55c', '#b5734a', '#8f9a63', '#6f7444', '#c98b7a', '#7a5a3a', '#dcc79a', '#a88f5c', '#ead9b0'],
  weights: [3, 2, 2, 2, 1, 1.5, 3, 2, 2],
  accents: [false, false, false, false, false, false, false, false, false],
  water: ['#7f9c96', '#a3b8ae', '#c4cfbd'],
  form: { rise: 0.9, rugged: 0.1, step: 1, soft: 0.25, top: 0, cliff: 0.15, atoll: 0 },
  lat: null, lon: null,
  // Every archipelago takes it, whatever places are ticked: the whole sheet is one chart.
  alone: true,
})

// Five modern looks of exploration, each one sheet (alone), its ground its own.
const look = (key, name, p) => PALETTES.push({
  key, name, group: 'By hand', credits: 0, accents: p.colours.map(() => false), lat: null, lon: null, alone: true, ...p,
})

// Polar survey: snow ground, ice and glacier blues over slate rock, meltwater shallows, and one
// thin band of expedition orange, as a tent or a survey flag stands out on the ice.
look('polarSurvey', 'Polar survey', {
  paper: '#f7f9fa', ink: '#1c2a33', ground: '#eef2f4', landAsIs: true,
  colours: ['#f7f9fa', '#d5e2e9', '#a9c2cf', '#6f8794', '#3e4c55', '#e8642c'],
  weights: [3, 3, 2, 2, 1.5, 0.35],
  water: ['#7fd0e0', '#a6dfe9', '#cdeef3'],
  form: { rise: 1.1, rugged: 0.3, step: 1, soft: -0.1, top: 0.2, cliff: 0.6, atoll: 0 },
})

// Modern sea chart: as a hydrographic office prints one, white paper, flat buff land, pale blue
// shoals, black ink, and a little of the magenta charts mark hazards and channels in.
look('seaChart', 'Modern sea chart', {
  paper: '#ffffff', ink: '#111111', ground: '#ffffff',
  colours: ['#f3e3a8', '#e7cf86', '#cdb36a', '#9c8a55', '#b0408f'],
  weights: [3, 3, 2, 1, 0.3],
  water: ['#8fc8ea', '#b5dbf2', '#d6ecf9'],
  form: { rise: 0.8, rugged: 0, step: 1, soft: 0.3, top: 0, cliff: 0, atoll: 0 },
})

// Topographic survey: a national survey sheet, brown contour ink, low greens, grey-brown relief, cyan water.
look('topoSurvey', 'Topographic survey', {
  paper: '#fbfaf6', ink: '#7a4a24', ground: '#fbfaf6',
  colours: ['#d9e8c4', '#a9c98a', '#6f9a57', '#c9b49a', '#9d8a76', '#e9e4dc'],
  weights: [3, 2.5, 2, 2, 1.5, 1],
  water: ['#5bb5e0', '#8fcbea', '#bfe2f3'],
  form: { rise: 1, rugged: 0.2, step: 1, soft: 0.1, top: 0, cliff: 0.2, atoll: 0 },
})

// Orbit: from a satellite, on black, vegetation red as false colour shows it, sand desert, dark water.
look('orbit', 'Orbit', {
  paper: '#e9edf2', ink: '#0b0e14', ground: '#0b0e14',
  colours: ['#c8283c', '#e0566a', '#8c1c30', '#d9c7a6', '#a99a80', '#f2efe9'],
  weights: [3, 2, 2, 2, 1.5, 0.6],
  water: ['#123a5c', '#1e6a8e', '#2b9fc4'],
  form: { rise: 1, rugged: 0.1, step: 1, soft: 0, top: 0, cliff: 0.3, atoll: 0 },
})

// Deep sounding: the sea floor as sonar maps it, on navy, each band from deep violet up through
// teal and green to yellow at the peaks.
look('deepSounding', 'Deep sounding', {
  paper: '#dfeaf5', ink: '#07142a', ground: '#07142a', landAsIs: true,
  colours: ['#3b2a6b', '#2c5f9e', '#1f9aa8', '#4cc38a', '#c7e34d', '#f2c14e'],
  weights: [2, 2, 2, 2, 1.5, 1],
  water: ['#0e2a52', '#1c4880', '#2a5f9c'],
  form: { rise: 1.2, rugged: 0.2, step: 1, soft: 0.2, top: 0, cliff: 0.1, atoll: 0 },
})
