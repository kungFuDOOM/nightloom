// Every building on the island falls into one of a few families, read from
// its data alone: height, floors, the year it was finished, its footprint
// and the tax lot's building class and land use. The family decides how
// it is painted and what stands on its roof; the building's id varies the
// rest, so no two blocks repeat.
export const families = [
  'walk-up',    // tenements, brownstones and row houses
  'prewar',     // masonry apartment and office blocks, water towers on the roof
  'setback',    // prewar towers stepping back as they rise
  'modern',     // postwar slabs and towers, curtain walls
  'supertall',  // the tallest, 250 m and up
  'loft',       // low commercial and industrial blocks, lofts and garages
  'civic',      // churches, schools, hospitals, halls and museums
  'housing',    // postwar brick housing blocks
  'small'       // sheds, kiosks and pavilions
]
export const WALKUP = 0, PREWAR = 1, SETBACK = 2, MODERN = 3, SUPERTALL = 4, LOFT = 5, CIVIC = 6, HOUSING = 7, SMALL = 8

// Building class letters, from the city's tax lot data.
const homes = new Set('ABCRS')
const works = new Set('EFGKLTUZ')
const public_ = new Set('IJMNPQWY')

// height in metres above the street; year 0 when unknown; area in m².
export function classify({height,floors = 0,year = 0,area,cls = '',landuse = 0}) {
  const letter = cls[0] || ''
  if (area < 40 || height < 4.5) return SMALL
  if (height >= 250) return SUPERTALL
  const prewar = year > 0 ? year < 1946 : height < 70 && floors > 0 && floors < 16 && letter !== 'D'
  if (public_.has(letter) && height < 120 && !(letter === 'I' && height > 60)) return CIVIC
  if (prewar) {
    if (height >= 80) return SETBACK
    if (works.has(letter) || letter === 'O' && height < 30) return LOFT
    if (height < 24 && (floors <= 6 || !floors)) return homes.has(letter) || letter === 'H' || !letter ? WALKUP : LOFT
    return PREWAR
  }
  if (letter === 'D' && year && year < 1980 && height < 80) return HOUSING
  if (height >= 40) return MODERN
  if (works.has(letter) || landuse === 5 || landuse === 6 || landuse === 7 || landuse === 10) return LOFT
  if (height < 22) return homes.has(letter) ? WALKUP : LOFT
  return homes.has(letter) ? HOUSING : MODERN
}

// A stable 32-bit hash of a text key (FNV-1a), for each building's id.
export function hash(text) {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i),16777619)
  return h >>> 0
}
