// Leaderboard names: what a player may type and what the board will accept.
// The game uses it to tidy the name field and the Worker runs the same checks
// again on every name it stores. The refused words are in words.js.
import { anywhere, spared, whole } from './words.js'

export const shortest = 3, longest = 12

// Letters, digits, space, underscore and hyphen. Accents fold to plain
// letters and full-width forms to their ASCII ones. Anything else is dropped
// while typing and refused by the server.
const fold = raw => String(raw ?? '').normalize('NFKD').replace(/\p{M}+/gu,'').replace(/\s+/g,' ')
export const tidy = raw => fold(raw).replace(/[^A-Za-z0-9 _-]+/g,'').replace(/^ /,'').slice(0,longest)

// A stretched letter still spells the word: every letter may repeat.
const stretch = word => word.replace(/(.)(?=(.?))/g,(m,c,next)=>c === next ? c : c+'+')
const inside = new RegExp(anywhere.map(stretch).join('|'))
const exact = new RegExp('^(?:'+whole.map(stretch).join('|')+')$')
const spare = new RegExp('^(?:'+spared.join('|')+')')
// Not a place for adverts, links or pretending to speak for the game.
const links = /https?|^www|dotcom|dotgg|dotnet|dotorg|discord|telegram|onlyfans|whatsapp/
const linkEnd = /^www[ _-]|[ _-](?:dot[ _-]?)?(?:com|net|org|gg|io|xyz|ly|tv)$/
const reserved = /^(?:admin|administrator|mod|moderator|official|owner|staff|system|support|earthtojake)$/

// Digits and symbols that stand in for letters, two ways for the ambiguous 1.
const leet = {0:'o',1:'i',2:'z',3:'e',4:'a',5:'s',6:'g',7:'t',8:'b',9:'g','@':'a','$':'s'}
const squash = s => s.replace(/[ _-]+/g,'')

// The form a ban is stored under: lower case with the separators removed.
export const plain = name => squash(String(name).toLowerCase())

// A name is read several ways: digits as letters, with 1 as i and then as l,
// the same with digits at the ends of a word left off, and digits as gaps
// between words; and each of those again with v read as u. Words end at
// anything but a letter and where camelCase starts a new one. Each word is
// checked against the whole list, and all the letters run together against
// both lists, with a spared real word that starts a word taken out for the
// anywhere one.
function foul(raw) {
  const humps = fold(raw).replace(/([A-Z]+)([A-Z][a-z])/g,'$1 $2').replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase()
  const ends = humps.replace(/(?<![a-z\d@$])\d+|\d+(?![a-z\d@$])/g,' ')
  const read = (text,one) => text.replace(/[\d@$]/g,c=>c === '1' ? one : leet[c])
  const texts = [humps,ends].flatMap(text=>['i','l'].map(one=>read(text,one))).concat(humps)
  for (const text of texts.concat(texts.map(text=>text.replace(/v/g,'u')))) {
    const words = text.split(/[^a-z]+/).filter(Boolean), joined = words.join('')
    if (inside.test(words.map(word=>word.replace(spare,' ')).join('')) || exact.test(joined) || words.some(word=>exact.test(word)))
      return true
  }
  return false
}

// Returns the accepted name, or the reason to ask for another. A reserved
// name that passes every other check comes back as {name, reserved: true}:
// only the server knows who may use one, so the game sends it and the
// Worker refuses it unless the player is listed for that name.
export function check(raw) {
  const name = fold(raw).trim()
  // Refused words first, so f.u.c.k is told the same as the plain word.
  if (foul(name)) return {error:'blocked'}
  if (/[^A-Za-z0-9 _-]/.test(name)) return {error:'letters'}
  if (name.length < shortest) return {error:'short'}
  if (name.length > longest) return {error:'long'}
  if ((name.match(/[A-Za-z0-9]/g) || []).length < 2) return {error:'letters'}
  const lower = name.toLowerCase(), joined = squash(lower)
  if (links.test(joined) || linkEnd.test(lower)) return {error:'link'}
  if (reserved.test(joined)) return {name,reserved:true}
  return {name}
}

export const reasons = {
  short:'Use at least '+shortest+' characters.',
  long:'Use at most '+longest+' characters.',
  letters:'Use letters, digits, spaces, _ and - only.',
  link:'No links or handles. Try another name.',
  blocked:'Pick another name.'
}

// A name to accept as it stands, for a player who would rather not type.
export const first = ['Swift','Bold','Lucky','Neon','Amber','Jade','Inky','Dusk','Brisk','Zippy','Sunny','Rapid',
  'Brave','Vivid','Witty','Nimble','Gusty','Rusty','Misty','Jolly','Keen','Lofty','Mellow','Plucky']
export const second = ['Heron','Rook','Wren','Kite','Finch','Comet','Spark','Brush','Sling','Glider','Swing','Robin',
  'Otter','Fox','Lynx','Moth','Raven','Pilot','Dash','Flare','Gull','Hawk','Lark','Owl']
export function suggest(random=Math.random) {
  for (;;) {
    const name = first[Math.floor(random()*first.length)]+second[Math.floor(random()*second.length)]
    if (name.length <= longest) return name
  }
}
