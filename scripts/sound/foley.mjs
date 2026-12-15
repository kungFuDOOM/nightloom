import { clips, river, rose } from '../../src/sound/clips.js'
import { buffer, frames, high, join, master, seed } from './foley/dsp.mjs'
import { roseTake } from './foley/rose.mjs'
import { shore, under, wash, propeller } from './foley/water.mjs'
import { cloth, leaves, scuff, step } from './foley/contact.mjs'
import { clack, railBody, railMetal, squeal } from './foley/train.mjs'
import { city, hvac, vehicle, wind } from './foley/streets.mjs'
import { horn, ferry, siren } from './foley/signals.mjs'
import { chirp, coo, wings, flick, pencil } from './foley/birds.mjs'
import { jump, landing, release, rush, snap, spool, tension, whip } from './foley/flight.mjs'

const beds = { shore, under, propeller, cityA: city, cityB: dst => city(dst, true), wind, hvac, railBody, railMetal, rush, tension }
const shots = {
  splash: dst => wash(dst,true), stroke1: wash, stroke2: wash,
  cab: vehicle, truck: dst => vehicle(dst, true), horn, toot: dst => horn(dst, true), siren, ferry,
  snap, whip, spool, release, jump, land: landing, land2: dst => landing(dst, true),
  chirp, coo, wings, flick, pencil, leaves, railClack: clack, railClack2: dst => clack(dst, true), squeal,
}
const takes = { cloth, scuff, tar: (dst, n) => step(dst, false, n), steel: (dst, n) => step(dst, true, n) }

// Generate in manifest order. No runtime synthesis or random playback state.
export function foley() {
  const sounds = {}
  for (const [name, duration] of Object.entries({...clips,...river,...rose})) {
    seed(name)
    const loop = beds[name]
    const signal = buffer(duration + (loop ? 1.5 : 0))
    if (loop) loop(signal)
    else if (rose[name]) roseTake(signal, name)
    else if (shots[name]) shots[name](signal)
    else takes[name.slice(0, -1)](signal, Number(name.at(-1)) - 1)
    high(signal, 25)
    sounds[name] = master(loop ? join(signal, frames(duration)) : signal)
  }
  return sounds
}
