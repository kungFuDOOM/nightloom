// NIGHTLOOM's print pass settings, shared by the final pass and the game:
// x is the strength of the extra halftone in the shadows, y the color
// misregistration (0..1), driven by the player's speed. Off on the low tier
// (the final pass compiles it out there).
import {Vector2} from 'three'
export const loom = {value: new Vector2(1, 0)}
export function loomSpeed(speed, dt) {
  const target = Math.min(1, Math.max(0, (speed - 9) / 30))
  loom.value.y += (target - loom.value.y) * (1 - Math.exp(-dt * 4))
}
