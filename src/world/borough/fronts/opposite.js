import { DataTexture, NearestFilter, Vector4 } from 'three'

// Four metres per texel. Keep the colour and height of the highest roof.
// At this scale a pair of depth planes is enough for the painted skyline
// to change on either side of an avenue, open up across a park, etc.
export function opposite(ctx) {
  const rows = ctx.crossing ? 784 : 384
  const north = ctx.crossing ? 1408 : 192
  const grid = new Vector4(1024,north,1/2048,1/(rows*4))
  const map = new DataTexture(new Uint8Array(512 * rows * 4), 512, rows)
  map.magFilter = map.minFilter = NearestFilter
  map.needsUpdate = true
  // Both banks finish their static shells before the first colour pass.
  map.onUpdate = () => {
    map.onUpdate = null
    map.image.data = null
  }
  function record(p, m) {
    // A district built after the upload was recorded at load time.
    if (!p || !map.image.data) return
    const path = m.points, raster = map.image.data
    let lower = Infinity, upper = -Infinity
    for (let i = 0; i < path.length; i++) {
      const z = path[i][1]
      lower = Math.min(lower, z)
      upper = Math.max(upper, z)
    }
    // Two metres vertically fits the tall crowns on the far bank too.
    const height = Math.min(255, Math.round((m.top+22)*.5))
    const row = z => Math.ceil((z+p.z+north-2)*.25)
    const col = x => Math.ceil((x+p.x+1022)*.25)
    const stop = Math.min(rows,row(upper))
    for (let y = Math.max(0,row(lower)); y < stop; y++) {
      const sample = 4*y-p.z-north+2
      let left = Infinity, right = -Infinity
      let a = path[path.length-1]
      for (let i = 0; i < path.length; i++) {
        const b = path[i]
        if ((a[1] > sample) !== (b[1] > sample)) {
          const x = a[0] + (b[0]-a[0]) * (sample-a[1]) / (b[1]-a[1])
          left = Math.min(left,x)
          right = Math.max(right,x)
        }
        a = b
      }
      const end = Math.min(512,col(right))
      for (let x = Math.max(0,col(left)); x < end; x++) {
        const i = 4*(512*y+x)
        if (height <= raster[i+3]) continue
        raster[i] = m.color >> 16
        raster[i+1] = m.color >> 8
        raster[i+2] = m.color
        raster[i+3] = height
      }
    }
  }
  return {map, grid, record}
}
