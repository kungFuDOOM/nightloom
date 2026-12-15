import { Box3, Sphere } from 'three'

// Match Three's box and sphere in two passes over a finished Batch.
// A custom box can include an extra margin for a vertex shader. Keep it
// intact and use the actual position range to find the sort centre.
export function ensureBounds(geometry) {
  if (geometry.boundingBox && geometry.boundingSphere) return
  const position = geometry.attributes.position
  if (!(position?.array instanceof Float32Array) || position.itemSize !== 3 ||
      position.normalized || position.isInterleavedBufferAttribute || geometry.morphAttributes.position) {
    if (!geometry.boundingBox) geometry.computeBoundingBox()
    if (!geometry.boundingSphere) geometry.computeBoundingSphere()
    return
  }

  const data = position.array, box = new Box3()
  let minX = Infinity, minY = Infinity, minZ = Infinity
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity
  for (let i = 0; i < data.length; i += 3) {
    const x = data[i], y = data[i + 1], z = data[i + 2]
    minX = Math.min(minX, x)
    minY = Math.min(minY, y)
    minZ = Math.min(minZ, z)
    maxX = Math.max(maxX, x)
    maxY = Math.max(maxY, y)
    maxZ = Math.max(maxZ, z)
  }
  box.min.set(minX, minY, minZ)
  box.max.set(maxX, maxY, maxZ)
  if (!geometry.boundingBox) geometry.boundingBox = box
  if (geometry.boundingSphere) return

  const sphere = new Sphere()
  const center = box.getCenter(sphere.center)
  let radiusSquared = 0
  for (let i = 0; i < data.length; i += 3) {
    const x = center.x - data[i], y = center.y - data[i + 1], z = center.z - data[i + 2]
    radiusSquared = Math.max(radiusSquared, x*x + y*y + z*z)
  }
  sphere.radius = Math.sqrt(radiusSquared)
  geometry.boundingSphere = sphere
}
