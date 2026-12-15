// Rope colors. The rope is painted white with sky in its gleam; a color
// scales that paint channel by channel, so the gleam, the catch light and
// the indigo edge that holds it against a bright sky all stay. White, the
// first, scales by exactly one. A player starts with Blue (`plain`) until
// they pick another. Every color keeps close to white's brightness, so none
// goes dim against a lit wall or a dark street.
export const webs = [
  {id:'white', name:'White', tint:[1,1,1]},
  {id:'amber', name:'Amber', tint:[1.7,1.02,.42]},
  {id:'blue', name:'Blue', tint:[.48,.95,1.6]},
  {id:'gold', name:'Gold', tint:[1.32,.98,.42]},
  {id:'coral', name:'Coral', tint:[1.5,.84,.7]},
  {id:'violet', name:'Violet', tint:[1.18,.86,1.4]},
]
export const web = id => webs.find(r=>r.id === id)
export const white = webs[0]
// The rope a player starts with, until they pick one.
export const plain = web('amber')
// A swatch for the menu: the white rope's middle tone, scaled.
export function swatch({tint}) {
  const hex = v => Math.round(255*Math.min(1,v)).toString(16).padStart(2,'0')
  return '#'+hex(.74*tint[0])+hex(.86*tint[1])+hex(.98*tint[2])
}
