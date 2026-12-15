// Two-thickness tube alphabet, folded around a limited set of sign bends.
// Coordinates are in six units of cap height. Repeated points close a loop.
const glyphs = {
  A: [[[0,0],[1.81,6],[2.19,6],[4,0]],[[.64,2],[3.36,2]]],
  C: [[[4,5],[3.17,6],[1,6],[0,5],[0,1],[1,0],[3.17,0],[4,1]]],
  D: [[[0,0],[0,6],[2.29,6],[4,4.65],[4,1.35],[2.29,0],[0,0]]],
  E: [[[4,6],[0,6],[0,0],[4,0]],[[0,3],[3.3,3]]],
  G: [[[4,5],[3.17,6],[1,6],[0,5],[0,1],[1,0],[3,0],[4,1],[4,2.87],[2.15,2.87]]],
  H: [[[0,0],[0,6]],[[4,0],[4,6]],[[0,3],[4,3]]],
  I: [[[2,0],[2,6]],[[.67,6],[3.33,6]],[[.67,0],[3.33,0]]],
  K: [[[0,0],[0,6]],[[0,2.3],[3.88,6]],[[1.42,3.5],[4,0]]],
  L: [[[0,6],[0,0],[4,0]]],
  M: [[[0,0],[0,6],[2,2.9],[4,6],[4,0]]],
  N: [[[0,0],[0,6],[4,0],[4,6]]],
  O: [[[0,5],[1,6],[3,6],[4,5],[4,1],[3,0],[1,0],[0,1],[0,5]]],
  P: [[[0,0],[0,6],[3,6],[4,5],[4,3.94],[3,3],[0,3]]],
  R: [[[0,0],[0,6],[3,6],[4,5],[4,3.94],[3,3],[0,3]],[[1.7,3],[4,0]]],
  S: [[[4,5],[3,6],[1,6],[0,5],[0,3.98],[1,3.03],[3,3.03],[4,2.08],[4,1],[3,0],[1,0],[0,1]]],
  T: [[[0,6],[4,6]],[[2,6],[2,0]]],
  U: [[[0,6],[0,1],[1,0],[3,0],[4,1],[4,6]]],
  B: [[[0,0],[0,6],[3,6],[4,5],[4,4],[3,3],[0,3]],[[2.74,3],[4,2.1],[4,1],[3,0],[0,0]]],
  F: [[[4,6],[0,6],[0,0]],[[0,3],[3.15,3]]],
  J: [[[.51,6],[4,6]],[[3.39,6],[3.39,1],[2.4,0],[1,0],[0,1]]],
  V: [[[0,6],[1.82,0],[2.18,0],[4,6]]],
  X: [[[0,0],[4,6]],[[0,6],[4,0]]],
  Z: [[[0,6],[4,6],[0,0],[4,0]]],
  W: [[[0,6],[.59,0],[2,2.72],[3.41,0],[4,6]]],
}
glyphs.Q = [...glyphs.O, [[2.47,1.51],[4.5,-.53]]]

export function word(b, text, x, y, z, h, paint, weight = .69, width = 1, tracking = 6.12) {
  const pitch = h / 6
  for (let i = 0; i < text.length; i++) {
    const tracks = glyphs[text[i]]
    if (!tracks) continue
    const dx = (i - (text.length-1)/2) * tracking
    for (const line of tracks) {
      // Meet at the angle bisector. Overlapping square ends make a
      // visible sawtooth on the eight corners of a large sign.
      const last = line.length-1
      const loop = line[0][0]===line[last][0] && line[0][1]===line[last][1]
      const normal = (a,c) => {
        const du = c[0]-a[0], dv = c[1]-a[1], length = Math.hypot(du,dv)
        return [dv/length,-du/length]
      }
      const strip = line.map(([u,v],j)=>{
        const a = line[j ? j-1 : loop ? last-1 : 0]
        const c = line[j===last ? loop ? 1:last : j+1]
        const [u0,v0] = !loop && !j ? normal(a,c) : normal(a,line[j])
        const [u1,v1] = !loop && j===last ? normal(a,c) : normal(line[j],c)
        const extend = loop ? 0 : j===0 ? weight*.36 : j===last ? -weight*.36 : 0
        const k = weight*.5/Math.max(.21,1+u0*u1+v0*v1)
        const px = u+v0*extend, py = v-u0*extend
        const point = (du,dv) => [x+(dx+px+du-2)*width*pitch, y+(py+dv-3)*pitch, z]
        return [point((u0+u1)*k,(v0+v1)*k),point(-(u0+u1)*k,-(v0+v1)*k)]
      })
      for (let j = 1; j <= last; j++) {
        b.quad(strip[j-1][0],strip[j][0],strip[j][1],strip[j-1][1],paint)
      }
    }
  }
}
