// Which city the page builds: the player's last, kept in this browser, else
// Manhattan, which is also what a browser that keeps nothing gets. The
// address never names it. A capture build alone takes ?map= (its tools and
// the film pick a city with it), and with ?proof and no map keeps Sunset
// City, the city its tools were made for. Changing city reloads the page,
// so only one city is ever in memory.
const key = 'swing-map'
export const cities = [
  {name:'manhattan',label:'Manhattan'},
  {name:'sunset',label:'Sunset City'}
]
const names = cities.map(c=>c.name)
const capture = () => typeof __CAPTURE__ !== 'undefined' && !!__CAPTURE__
const here = () => typeof location === 'undefined' ? '' : location.search

export function chosenMap(search=here()) {
  try {
    const asked = capture() ? new URLSearchParams(search) : null
    if (names.includes(asked?.get('map'))) return asked.get('map')
    const stored = typeof localStorage === 'undefined' ? null : localStorage.getItem(key)
    if (names.includes(stored)) return stored
    return asked?.has('proof') ? 'sunset' : 'manhattan'
  } catch {
    return 'manhattan'
  }
}

// Keep the city the page was opened in as the player's last.
export function remember(name=mapName) {
  try { localStorage.setItem(key,name) } catch {}
}

// The address to reload into a city: this page's own, with no city in it.
// A capture page that was given ?map= has it changed to the new city.
export function cityAddress(name,href=location.href) {
  const url = new URL(href)
  if (capture() && url.searchParams.has('map')) url.searchParams.set('map',name)
  else url.searchParams.delete('map')
  return url.href
}

export function chooseMap(name) {
  if (!names.includes(name) || name === mapName) return
  remember(name)
  const next = cityAddress(name)
  if (next === location.href) location.reload()
  else location.replace(next)
}

export const mapName = chosenMap()
export const island = mapName === 'manhattan'
export const cityName = (name=mapName)=>cities.find(c=>c.name === name)?.label ?? ''
