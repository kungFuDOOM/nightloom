import { streets } from './bourse/streets.js'

export { bourseMaterial } from './bourse/print.js'

export function bourse(p) {
  streets[p.n-2]?.[p.k-5]?.(p)
}
