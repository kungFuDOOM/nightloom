// NIGHTLOOM's print pass settings, shared by the final pass and the game:
// x is the strength of the extra halftone in the shadows, y the color
// misregistration (0..1), driven by the player's speed. Off on the low tier
// (the final pass compiles it out there).
import {Vector2,Vector4} from 'three'
export const loom = {value: new Vector2(1, 0)}
// The night grade (finish.frag): x its strength, y the height fog, z the
// extra bloom on lights, w the resting misregistration of the plates.
// The low tier keeps the grade and the fog, which cost a few operations,
// halves the bloom and compiles the extra plate samples out.
export const grade = {value: new Vector4(1, 1, 1, 1)}
export function gradeTier(low) {
  grade.value.set(1, 1, low ? .5 : 1, low ? 0 : 1)
}
export function loomSpeed(speed, dt) {
  const target = Math.min(1, Math.max(0, (speed - 9) / 30))
  loom.value.y += (target - loom.value.y) * (1 - Math.exp(-dt * 4))
}
