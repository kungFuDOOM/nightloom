import { curbs } from './fixtures/curbs.js'
import { lamp, post } from './fixtures/light.js'
import { pit, rack, bench, hydrant, bin, cover } from './fixtures/furniture.js'
import { press, stand } from './fixtures/papers.js'
import { shelter } from './fixtures/transport.js'
import { cafe } from './fixtures/cafe.js'

export { fixturesMaterial } from './fixtures/print.js'

const make={lamp,post,pit,rack,bench,hydrant,bin,cover,press,stand,shelter}
export function fixtures(p) {
  curbs(p.k,p.n,q=>make[q.type](p,q))
  cafe(p)
}
