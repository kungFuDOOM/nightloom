import { BufferAttribute } from 'three'
import { Batch } from '../../batch.js'

// Only the four-door saloons need a second silhouette. A shared zero
// attribute on the other meshes keeps a single program for the fleet.
const zeros = new BufferAttribute(new Int8Array(3*8192),3,true)
export function restyle(geometry,draw) {
  if (!draw) {
    geometry.setAttribute('restyle',zeros)
    return
  }
  const {position}=geometry.attributes
  const batch = new Batch()
  draw(batch)
  const other = batch.geometry().attributes.position
  if (other.count!==position.count) throw Error('The two sedan shells need matching vertex counts')
  const delta = new BufferAttribute(new Int16Array(position.count*3),3,true)
  for (let i=0;i<position.count;i++) {
    delta.setXYZ(i,other.getX(i)-position.getX(i),other.getY(i)-position.getY(i),
      other.getZ(i)-position.getZ(i))
  }
  geometry.setAttribute('restyle',delta)
}
