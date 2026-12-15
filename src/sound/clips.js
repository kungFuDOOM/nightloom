// Duration in seconds. Each source is mono at 48 kHz.
export const clips = {
  cityA: 16.75, cityB: 18.25, wind: 12.5, hvac: 7.75,
  cab: 5.5, truck: 6.5, horn: 1.25, toot: 0.9, siren: 9.5, ferry: 3.5,
  snap: 0.5, whip: 0.65, spool: 0.9, release: 0.7, jump: 0.65, land: 1, land2: 1, rush: 8.25, tension: 6.5,
  coo: 2.75, wings: 1.5, chirp: 3.25, leaves: 2.5,
  railBody: 9.5, railMetal: 8.25, railClack: 0.95, railClack2: 0.95, squeal: 2.75,
  tar1: 0.5, tar2: 0.5, tar3: 0.5, tar4: 0.5, tar5: 0.5, tar6: 0.5, tar7: 0.5,
  steel1: 0.75, steel2: 0.75, steel3: 0.75, steel4: 0.75, steel5: 0.75, steel6: 0.75, steel7: 0.75,
  cloth1: 0.5, cloth2: 0.5, cloth3: 0.5, cloth4: 0.5,
  scuff1: 0.65, scuff2: 0.65, scuff3: 0.65,
  flick: 0.31, pencil: 0.66,
}

// Mono beds and gestures for the river, after the flight overdub.
export const river = {
  shore: 7.81, under: 3.71, propeller: 3.19, splash: 1.64, stroke1: .63, stroke2: .59,
}

// Two prints of the same performance, through the mill window and on air.
export const rose = {
  roomPiano: 1.61, roomGrace: .54, roomLean: .92, roomFall: 1.57, roomTurn: 1.14,
  fmPiano: 1.61, fmGrace: .54, fmLean: .92, fmFall: 1.57, fmTurn: 1.14, fmBrush: 1.13,
}

// Concert MIDI pitches shared by the instrument takes and the player.
export const rosePitch = { Piano:66, Grace:58, Lean:60, Fall:56, Turn:58, Brush:0 }
