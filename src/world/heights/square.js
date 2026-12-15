import { site } from '../borough/parks/site.js'
import { pickup } from '../borough/parks/courts.js'
import { allotments } from '../borough/parks/gardens.js'
import { squares } from './plan.js'

const designs = {pickup, allotments}

// A whole block given to a community garden or to ball courts.
export function square(p, plan) {
  const s = site(p,squares[plan.square])
  designs[plan.square](s)
  s.finish()
}
