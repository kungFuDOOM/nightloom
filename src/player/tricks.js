// The tucked flips a release can earn (acrobat.js picks them). Each is a
// turn laid over a finished pose about the hips, with the limbs drawn into
// a ball. They are drawn and heard only: the motor never learns of them, so
// the flight, the clock and the race are the same with or without.

// How long each takes, in seconds, and which way it goes round the
// figure's own x axis, across the shoulders. Front +1 brings the head down
// and forward.
export const flips = {
  front: {span:.62, side:1},
  back:  {span:.66, side:-1}
}

// The motor's gravity, metres per second squared.
const G = 23.5

// Seconds until the fall reaches the ground below at the present rate,
// from the clearance under her and her rise. `action` is the view of the
// motor's state the poses are drawn from (phases.js).
export function airLeft(action) {
  const rise = action.velocity?.y ?? 0
  const drop = Math.max(0, action.clearance ?? 0)
  return (rise+Math.sqrt(rise*rise+2*G*drop))/G
}

// Room for the whole turn: nothing ahead within the motor's contact
// forecast, and a fall long enough to finish with a little to spare.
export function room(action, span) {
  return (action.touchdown ?? Infinity) > .43 && airLeft(action) >= span+.25
}
