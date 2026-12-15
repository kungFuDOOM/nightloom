// The three action buttons of a touch screen sit as one cluster under the
// right thumb: Swing where the thumb rests, Jump above it and Dive below.
// These are the rules a thumb is read by there, apart from the page so they
// can be checked on their own. A button is its role, its centre and its
// drawn radius, in CSS pixels.
//
// REACH   how far outside a button's drawn edge a thumb still lands on it:
//         a thumb finds a button by feel, with the eyes on the city
// ARRIVE  how far outside another button's drawn edge a sliding thumb has
//         arrived on it
export const REACH = 30, ARRIVE = 14

const edge = (b, x, y) => Math.hypot(x-b.x,y-b.y)-b.r

// The button a touch lands on: the nearest by its edge, within reach.
export function land(buttons, x, y) {
  let best = REACH, found = null
  for (const b of buttons) {
    const d = edge(b,x,y)
    if (d < best) {
      best = d
      found = b
    }
  }
  return found
}

// The button under a thumb that came down on the cluster, is pressing
// `current` and has moved to x,y. A thumb on Jump or Dive that slides onto
// another button changes over to it without lifting: back down onto Swing
// to catch a line again. A thumb on Swing stays on Swing wherever it goes:
// it is dragging to aim, or thrown sideways for a corner, as far as it
// likes. A thumb still `sliding` when it came onto Swing has not come to
// rest there yet, and may pass through.
export function slide(buttons, current, x, y, sliding=false) {
  if (current.role === 'grip' && !sliding) return current
  let best = ARRIVE, found = current
  for (const b of buttons) {
    if (b === current) continue
    const d = edge(b,x,y)
    // On the way from one to the other, the nearer edge has it.
    if (d < best && d < edge(current,x,y)) {
      best = d
      found = b
    }
  }
  return found
}
