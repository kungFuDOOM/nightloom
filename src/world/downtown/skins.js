// Facing materials of the high-rise quarter: [wall type, body, accent].
// Limestone and terracotta for the older stepped towers, coloured curtain
// wall for the newer ones, brick for whatever was left standing between.
export const stone = {
  ivory:    ['deco', 0xd9c2a4, 0x3f7c80],
  honey:    ['deco', 0xcf9f6c, 0x4a6f86],
  rosewood: ['deco', 0xa7655c, 0xe2b36f],
  graphite: ['deco', 0x55566f, 0xe6b25f],
  verdite:  ['deco', 0x4f7f7c, 0xedc07c],
  clay:     ['deco', 0xc27a55, 0x4d7f86],
  mauve:    ['deco', 0x8a6680, 0xe9bd83],
  slate:    ['deco', 0x3d4d6c, 0xd8a25e]
}
export const curtain = {
  lagoon:   ['glass', 0x2f7d86, 0xa9d6c6],
  cobalt:   ['glass', 0x2f4f86, 0xc6c1d8],
  orchid:   ['glass', 0x7b5c94, 0xe7bfae],
  ember:    ['glass', 0x9a5f58, 0xf0c59a],
  mist:     ['glass', 0x86a3ab, 0xd6e0cf],
  night:    ['glass', 0x2c3a5e, 0xd9a877],
  moss:     ['glass', 0x4c7a68, 0xdcd3a0],
  smoke:    ['glass', 0x6b6680, 0xe2b7a2]
}
export const frame = {
  bronze:   ['office', 0x6a4f52, 0xd69a62],
  pewter:   ['office', 0x7f8499, 0xd9ab7f],
  oxide:    ['office', 0x93584a, 0xe0b98e],
  harbor:   ['office', 0x44607a, 0xcdb596],
  olive:    ['office', 0x64775f, 0xd6c08f],
  plum:     ['office', 0x5d4668, 0xe0a877]
}
export const suite = {
  linen:    ['suite', 0xd3a783, 0x45566f],
  coral:    ['suite', 0xcb7f6c, 0x40616d],
  lilac:    ['suite', 0x9a7a90, 0xcf8b68],
  sage:     ['suite', 0x8c9a7c, 0x7a4a55]
}
export const arcade = {
  garnet:   ['arc', 0xa24c50, 0xd7a47b],
  marble:   ['arc', 0xcbab92, 0x7d4c58],
  teal:     ['arc', 0x4f7a80, 0xe3b37a]
}
export const brick = {
  claret:   ['home', 0x863f4b, 0x64838c],
  umber:    ['home', 0x90563f, 0xc88562],
  cherry:   ['home', 0xbd5d50, 0x3f6578],
  sand:     ['home', 0xc49a76, 0x8b5156],
  raisin:   ['home', 0x66445a, 0xb97c5c],
  iron:     ['mill', 0x6e5560, 0xbb9562],
  cinnabar: ['mill', 0xb3584b, 0x664a58],
  ochre:    ['mill', 0xba8058, 0x386578],
  wheat:    ['stack', 0xc48f68, 0x6b4156],
  maple:    ['stack', 0xaf6d57, 0x40717b],
  dusk:     ['stack', 0x7a5568, 0x8a565a]
}
export const tall = [stone, curtain, frame]
export const low = [...Object.values(brick), ...Object.values(suite), ...Object.values(arcade)]
export const pick = (set, random) => {
  const list = Array.isArray(set) ? set : Object.values(set)
  return list[Math.floor(random()*list.length) % list.length]
}
