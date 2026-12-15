// Buffers that are written again during play. Their arrays stay on the CPU
// after the first upload: shed (render/trickle.js) and release
// (render/release.js) leave them alone. Marking one changes nothing else,
// not its usage hint on the card.
const kept = new WeakSet()

export function keep(...buffers) {
  for (const b of buffers) if (b) kept.add(b)
  return buffers[0]
}

export const isKept = b => kept.has(b)
