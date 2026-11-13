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
