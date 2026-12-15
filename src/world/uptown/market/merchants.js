// Shopfront lettering, window exhibits and tint of the sign tray.
export const shops = [
  // Six painted marquees. Their first window is the main exhibit.
  ['ROLL',      [0, 23], '#34193d', '#87fff0'],
  ['Coda',      [1, 22], '#17172c', '#ffd891'],
  ['BAKERY',    [2, 7],  '#7b323a', '#ffe691'],
  ['NOODLES',   [3, 11], '#ae3539', '#ffefc6'],
  ['BIKES',     [4, 9],  '#253953', '#ffbf59'],
  ['GROCERY',   [5, 11], '#215759', '#ffdb7d'],

  // The everyday trades share windows, but each has its own livery.
  ['CAFE',      [7, 6],  '#314c60', '#ffdaab'],
  ['TAILOR',    [10,19], '#283244', '#f6d588'],
  ['RECORDS',   [8, 14], '#44324d', '#ff776d'],
  ['LAUNDRY',   [26,10], '#e9dcc0', '#23597a'],
  ['FLORIST',   [6, 18], '#744350', '#ffe9be'],
  ['OPTIC',     [24,19], '#e7dabf', '#2a3d52'],

  ['HARDWARE',  [9, 16], '#883732', '#ffedc1'],
  ['PIZZA',     [25, 7],  '#843238', '#ffcf82'],
  ['BAGELS',    [2, 7],  '#ffcf73', '#483046'],
  ['CRAB',      [11,3],  '#dbd1bb', '#9c3332'],
  ['JAZZ',      [1, 8],  '#24182e', '#ff9973'],
  ['CABARET',   [14,23], '#502035', '#ffcc7b'],

  ['HOTEL',     [12,13], '#262541', '#ffd487'],
  ['COFFEE',    [7, 18], '#1a4744', '#c7edca'],
  ['TRATTORIA', [7,25],  '#874138', '#ffe2b8'],
  ['GALLERY',   [14,18], '#231f32', '#ffe2c2'],
  ['DRESS',     [10,6],  '#473858', '#fdc2be'],
  ['PRODUCE',   [5, 6],  '#ebc66d', '#1a4343'],

  ['DELI',      [11,5],  '#23434f', '#ffc265'],
  ['SHIPPING',  [16,9],  '#354155', '#ffac70'],
  ['TILE',      [9,14],  '#468283', '#fff2ca'],
  ['MUSIC',     [8, 1],  '#3d355d', '#c4f4f6'],
  ['SWEETS',    [2, 11], '#ac3d54', '#ffe6a3'],
  ['BISTRO',    [7, 18], '#302339', '#f3cc96'],

  // Street dining. Each of these has tables on a particular pavement.
  ['SWING',     [1, 7],  '#45263a', '#ffdb82'],
  ['JASMINE',   [3, 7],  '#28565f', '#fff5c5'],
  ['PASTELITOS',[2, 7],  '#8e303d', '#ffd486'],
  ['TEA',       [7, 3],  '#9c463a', '#fff1b8']
]

// The smaller awnings project close to the glass. Theatre names stay on
// the deep marquee. The same shop in a different street can rent a fold-out.
export const marquee = new Set([0, 1, 16, 17, 18, 30])
export const folds = new Set([2, 3, 5, 6, 7, 10, 13, 19, 20, 22, 23, 24, 26, 28, 29, 31, 32, 33])
export const trades = {
  docks:    [4, 5, 6, 8, 9, 12, 13, 14, 15, 19, 21, 24, 25, 26, 27],
  opera:    [2, 6, 7, 8, 10, 11, 14, 16, 18, 19, 20, 21, 22, 26, 27, 28, 29],
  parade:   [2, 3, 5, 6, 8, 10, 13, 14, 16, 17, 18, 19, 20, 21, 22, 23, 24, 27, 28, 29],
  park:     [2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 19, 20, 22, 23, 24, 26, 28, 29],
  exchange: [3, 6, 7, 8, 9, 10, 11, 13, 14, 18, 19, 20, 21, 22, 24, 26, 29]
}

// Lobby doors open exactly on the midpoint of the street-facing wall.
// Shop and service entries follow the rhythm of their individual bays.
export function frontageStyle(f) {
  const {type, district} = f.r
  const n = (Math.imul(f.seed, 0x7cf067a5) >>> 0) / 4294967296
  if (f.tenant) return 'shop'
  if (type === 'mill' && n < (district === 'docks' ? .49 : .31)) return 'service'
  if (type === 'home' && n > (district === 'parade' ? .60 : .37)) return 'home'
  if (district === 'docks' && n < .15) return 'service'
  if (district === 'exchange' && type === 'glass') return n < .23 ? 'shop' : 'lobby'
  const retail = {opera:.44, park:.40, parade:.66, docks:.81, exchange:.34}
  return n < retail[district] ? 'shop' : 'lobby'
}
