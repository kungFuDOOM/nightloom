// Where the island's land is, as a bitmap of 4 m cells filled once from
// its outline (even-odd, so lakes and courts inside it are water too).
// Answers in constant time for the movement's water test.
export const LAND_CELL = 4

export function landMask(rings,[x0,z0,x1,z1]) {
  const cell = LAND_CELL
  x0 -= cell; z0 -= cell
  const cols = Math.ceil((x1-x0)/cell)+2, rows = Math.ceil((z1-z0)/cell)+2
  const words = Math.ceil(cols/32), bits = new Uint32Array(words*rows)
  const crossings = []
  for (let row = 0; row < rows; row++) {
    const z = z0+(row+.5)*cell
    crossings.length = 0
    for (const ring of rings) {
      const n = ring.length
      for (let i = 0, j = n-2; i < n; j = i, i += 2) {
        const za = ring[j+1], zb = ring[i+1]
        if ((za > z) === (zb > z)) continue
        crossings.push(ring[j]+(z-za)/(zb-za)*(ring[i]-ring[j]))
      }
    }
    crossings.sort((a,b) => a-b)
    for (let k = 0; k+1 < crossings.length; k += 2) {
      const from = Math.max(0,Math.ceil((crossings[k]-x0)/cell-.5)), to = Math.min(cols-1,Math.floor((crossings[k+1]-x0)/cell-.5))
      for (let c = from; c <= to; c++) bits[row*words+(c >> 5)] |= 1 << (c & 31)
    }
  }
  return (x,z) => {
    const c = Math.floor((x-x0)/cell), r = Math.floor((z-z0)/cell)
    if (c < 0 || r < 0 || c >= cols || r >= rows) return false
    return (bits[r*words+(c >> 5)] >>> (c & 31) & 1) === 1
  }
}
