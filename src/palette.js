// The palettes the real Ridges offers, read off its panel: each palette's
// swatches sampled from a screenshot (2 Nov 2026, so within a few units of the
// real values), in the panel's order, under the group the select puts it in.
// Each swatch list runs light, dark, then the photo's colours.
const ROWS = {
  'Canada': [
    ['Haida Gwaii', ['#e7e4df', '#0a0a0a', '#2e3f1d', '#4c4a39', '#446026', '#637d34', '#b26642', '#8f8f7c', '#85a03b', '#e4609c', '#bbad8b', '#a8c141']],
    ['Arctic Archipelago', ['#fef9f3', '#231f1c', '#393030', '#59442f', '#6b5a52', '#6c5a9e', '#7e6d68', '#928484', '#e86a1b', '#a09a9c', '#e56ddd', '#ddc27b', '#d0cee1']],
    ['Broken Group', ['#fcf7f1', '#0d0908', '#262b17', '#3a4317', '#57544d', '#668234', '#767a83', '#88a549', '#f47268', '#f09523', '#abafb8', '#b6d170', '#d4dde7']],
    ['Thirty Thousand Islands', ['#eae7e2', '#040605', '#070c08', '#161d15', '#3a403e', '#465224', '#606760', '#66712d', '#c46a1b', '#909382', '#ea6bcb', '#a4aaaa', '#dcba41', '#d5d9d8']],
    ['Thousand Islands', ['#e4e5e0', '#010101', '#0d140c', '#20271f', '#424c31', '#506159', '#b8344e', '#6b7e78', '#6c863c', '#8d9d9b', '#8ab043', '#b9bbb1']],
    ['Magdalen Islands', ['#f1ece6', '#0b090a', '#3f392b', '#56503d', '#746237', '#6c716b', '#817842', '#988a68', '#e255c0', '#e18860', '#c2a690', '#c7d8e0']],
    ['Mahone Bay', ['#efece7', '#1e201f', '#2a2b19', '#605a46', '#9a3314', '#6c5291', '#6b7c20', '#6f7374', '#d75659', '#999d2e', '#9a9a90', '#d578bb', '#c8c054', '#b9bfbd']],
  ],
  'Elsewhere': [
    ['Faroe', ['#f9f4f0', '#0f1014', '#25292c', '#194187', '#61654c', '#3872c5', '#888578', '#7aaa3d', '#999ca1', '#c2b781', '#cccfd8']],
    ['Galápagos', ['#e9e4de', '#0b090a', '#410c05', '#34302d', '#4d443d', '#92331e', '#7d746c', '#127ccf', '#9d9183', '#53a5e2', '#96c4ea']],
    ['Raja Ampat', ['#e5e4df', '#0f1110', '#393b2d', '#184967', '#545742', '#0a68b0', '#b13f2f', '#29804d', '#7a7454', '#8d9387', '#5dc37a']],
    ['Cyclades', ['#ebe3d6', '#222023', '#6f1f3c', '#0f4977', '#6c5d4a', '#3772b0', '#c16c48', '#6c9bca', '#b39981', '#c9b9a7', '#8dd0ff']],
    ['Svalbard', ['#e6ebe4', '#1a100c', '#614a33', '#46516f', '#55698c', '#836e57', '#71829c', '#9498a4', '#bb9a6d', '#d8b78d', '#c8d2db']],
    ['Maldives', ['#e7e4dd', '#000000', '#151908', '#0c3b81', '#404646', '#3f6168', '#517f83', '#448ecd', '#7c9ba0', '#50b2e9', '#b5b9ab']],
    ["Hawai'i", ['#fcf7f1', '#0b0c0e', '#1f262e', '#4e3729', '#565c2c', '#89422a', '#be5f41', '#3593c6', '#98a869', '#c2d4d8', '#efe062']],
  ],
  'Canada, set aside': [
    ['Gulf Islands', ['#e8e5e0', '#151610', '#3d3b26', '#504d46', '#655a2d', '#615d54', '#806f37', '#7b64b3', '#80786d', '#b57e2b', '#9e968a', '#bab55f', '#bfc2cb']],
    ['Mingan Archipelago', ['#f3e9e0', '#1b1714', '#3f2f1f', '#574134', '#6b5447', '#796f66', '#747b2e', '#8c847a', '#b29064', '#c675c2', '#c3ac9a', '#d3d5e4']],
    ['Fundy Isles', ['#faf1ec', '#131311', '#3a382b', '#47493a', '#535a51', '#7a7c7b', '#8e8c87', '#f07844', '#a5a299', '#b8b4ad', '#cbc8bf', '#cedfe9']],
    ['Discovery Islands', ['#f4efe9', '#0d0f0e', '#2d2d25', '#3e3b2c', '#4b4831', '#5d5442', '#74634a', '#847455', '#7b8c96', '#9c8d72', '#b1b6b4', '#9fd682']],
    ['Great Slave Lake, East Arm', ['#f4efeb', '#1e201d', '#424323', '#4f512b', '#55584d', '#5d5f38', '#6e6e44', '#817e6c', '#989c9b', '#b1bac4', '#dabf4d', '#d2dfea']],
    ['Belcher Islands', ['#f7f2ec', '#131416', '#2f3032', '#454543', '#5f5e5a', '#72716c', '#bf5351', '#85847e', '#908d84', '#9c988f', '#a8a598', '#c6c6bc', '#e3da41']],
    ['Lake of the Woods', ['#f9f6f1', '#221a17', '#48494e', '#556066', '#5f7175', '#70888a', '#a29371', '#839d9e', '#93b6b7', '#f9df44']],
    ['Lake Superior islands', ['#f0ebe5', '#171914', '#3d4335', '#524f4b', '#5c5d2b', '#686a67', '#7f7b40', '#908b80', '#baafa3', '#c2c2c0', '#d4d3cf']],
    ['Notre Dame Bay', ['#fef9f3', '#090907', '#36332e', '#4a453f', '#5d5752', '#716962', '#cc4c4c', '#83807b', '#939393', '#a5a5a7', '#cda94c', '#b7bbbe', '#e7e6e2']],
  ],
  'By hand': [
    ['Faroe, by hand', ['#e8e0d3', '#24282b', '#4e6c54', '#94a88b', '#2f3a40', '#5f8094', '#b8c4ca', '#b35438', '#d57990', '#f0ece0', '#8c6949']],
    ['Galápagos, by hand', ['#eddfc4', '#292420', '#3b3a37', '#cb512c', '#e2b03c', '#3f8f8c', '#6f7d40', '#a8ad6a', '#db8f67', '#f7eddb', '#2e5f7d']],
    ['Raja Ampat, by hand', ['#e6e7df', '#14252d', '#307a5b', '#80b38a', '#2cb3a5', '#205f8a', '#f3c14c', '#e66f50', '#d9487a', '#f08a3e', '#f9f3e5']],
    ['Haida Gwaii, by hand', ['#e6ded3', '#1a2521', '#3c5c44', '#7c9577', '#8c4b32', '#d7a039', '#4c3355', '#6f8f98', '#cac1b0', '#2d3a40', '#b85a36']],
  ],
}
export const PALETTES = Object.entries(ROWS).flatMap(([group, rows]) => rows.map(([name, swatches]) => ({ name, group, swatches })))

// The shallows keep their own blues, whatever the palette.
export const WATER = ['#1781d7', '#5d99c7', '#9cc4df']
export const GROUNDS = { 'Neutral dark': '#161614', Paper: '#f6f5f2' }

// What colours a picture: one palette for each place, the chosen palette the
// first place's and the rest drawn by the seed from the archipelagos the
// places are named for (every palette but those made by hand).
export function colours({ palette = 'Haida Gwaii', swatches = null, photos = true, richness = 1, ground = 'Neutral dark', seed = 'hero', places = 7 } = {}) {
  const chosen = PALETTES.find(p => p.name === palette) ?? PALETTES[0]
  // The rest drawn from a list that does not depend on the chosen one, so
  // choosing a palette recolours only the first place.
  const others = PALETTES.filter(p => p.group !== 'By hand')
  let h = 2166136261
  for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  const picked = [chosen]
  for (let i = 1; i < places; i++) {
    h = Math.imul(h ^ i, 2246822519) >>> 0
    picked.push(others.splice(h % others.length, 1)[0] ?? chosen)
  }
  // Each palette's colours go up the land dark at the shore to light at the
  // summit. As in the photos, each takes a share of the height as a photo
  // gives it room: muted colours wide, bright ones a thin seam. Off, the
  // swatches as set share the height evenly.
  const lists = picked.map((p, i) => {
    const up = ((i === 0 && swatches) || p.swatches).map(c => rich(c, richness)).sort((a, b) => luma(a) - luma(b))
    const share = up.map(c => (photos ? (1 - chroma(c)) ** SHARE : 1))
    let sum = 0
    const edges = share.map(w => (sum += w))
    return { colours: up, edges: edges.map(e => e / sum) }
  })
  const back = ground === 'From palette' ? deepest(chosen.swatches) : GROUNDS[ground] ?? GROUNDS['Neutral dark']
  return {
    water: WATER,
    ground: scheme(back),
    // A stratum's colour: t its height, 0 at the shore to 1 at the tallest,
    // nudged a little row by row so bands do not line up like a flag.
    land(place, t, row) {
      const { colours, edges } = lists[place % lists.length]
      const shift = ((row * 2654435761) >>> 0) % 2
      const h = Math.min(1, Math.max(0, t + (shift - 0.5) * JITTER)) ** RISE
      return colours[edges.findIndex(e => e >= h)]
    },
  }
}

// The ground, and the swell and name drawn on it, the name dark on a light ground.
export function scheme(ground) {
  const light = luma(ground) > 0.5
  return light
    ? { ground, swell: 'rgba(11,10,10,0.18)', name: '#0b0a0a' }
    : { ground, swell: 'rgba(231,228,224,0.30)', name: '#e7e4e0' }
}

// The palette's darkest colour, deepened, as a ground.
function deepest(sw) {
  const [r, g, b] = rgb(sw.slice(2).reduce((a, c) => (luma(c) < luma(a) ? c : a)))
  return hex([r * 0.45, g * 0.45, b * 0.45])
}

// Richness: saturation scaled about each colour's own grey, kept in range.
export function rich(c, k) {
  if (k === 1) return c
  const v = rgb(c), y = 0.299 * v[0] + 0.587 * v[1] + 0.114 * v[2]
  return hex(v.map(x => y + (x - y) * k))
}

// How strongly a muted colour widens its share, and how the height is lifted
// before it is read (both set against the oracle hero's colour measures).
const SHARE = 2
const RISE = 0.6
const JITTER = 0.1
const chroma = c => { const v = rgb(c); return (Math.max(...v) - Math.min(...v)) / 255 }
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))
const hex = v => '#' + v.map(x => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('')
function luma(c) { const [r, g, b] = rgb(c); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 }
