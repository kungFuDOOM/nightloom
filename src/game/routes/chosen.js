// The course of the city the page builds: the summit loop, unless the
// island hands over its own as it loads. The island's course travels in the
// island's own module, so the other city's page never carries it. Only one
// city is ever in memory, so the choice is made once, before the race is
// made: read it then, never as a module loads.
import * as loop from './course.js'

export let course = loop
export function choose(own) { course = own }
