// The island's tall anchors for the low districts, as the dressing seam
// takes them: a dresser for the tile workers and the models it places.
import {placeAnchors} from './place.js'
import {models} from './models.js'
import {group} from '../dress/swatches.js'
import {STRIDE} from '../dress/common.js'

const FADED = [[.86,.6,.52],[.55,.62,.82],[.9,.8,.56],[.62,.74,.62],[.8,.66,.78]]

export function dresser(tile,{bands = [],heightAt,STREET = -19.2,suppressed = null} = {}) {
  const {out,shapes} = placeAnchors(tile,bands,{street:STREET,heightAt,suppressed})
  const instances = []
  for (const [kind,list] of Object.entries(out)) {
    if (!list.count) continue
    const g = group(kind,list.array(),STRIDE)
    // The sign panels in the faded paint of old posters, by tone.
    if (kind === 'sign-frame') {
      const data = list.array()
      for (let k = 0; k < list.count; k++) g.colors.set(FADED[Math.floor(data[k*STRIDE+7]*FADED.length)],3*k)
    }
    instances.push(g)
  }
  const colliders = []
  for (let k = 0; k < shapes.length; k += 8) colliders.push(shapes.slice(k,k+8))
  return {instances,colliders}
}

export const kinds = models
