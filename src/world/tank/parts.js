export const turn = Math.PI * 2
export const signs = [-1, 1]

export const iron = color => ({ kind: 'iron', color })
export const zinc = color => ({ kind: 'zinc', color })
export const ink = iron(0x333448)
export const steel = iron(0x485265)
export const blue = iron(0x587079)
export const oxide = iron(0x814847)
export const lip = zinc(0x94898a)
export const nut = iron(0x716670)

export const polar = (r, y, a) => [r * Math.sin(a), y, r * Math.cos(a)]

export function skin(b, n, y, r, top, rTop, color) {
  for (let i = 0; i < n; i++) {
    const t = i * turn / n, u = (i + 1) * turn / n
    b.quad(polar(r,y,t), polar(r,y,u), polar(rTop,top,u), polar(rTop,top,t), color)
  }
}

// A punched head seen face on. The dark collar sits inside the plate.
export function bolt(b, x, y, z, r = .027, color = nut) {
  b.rod([x,y,z-.006], [x,y,z+.32*r], 1.24*r, ink, 7, 1.16*r, false)
  b.rod([x,y,z+.18*r], [x,y,z+.95*r], r, color, 6, .82*r)
}

export function hoop(b, y, r, h, color, n = 56) {
  skin(b, n, y, r-.065, y+.006, r, ink)
  skin(b, n, y+.006, r, y+h, r, color)
  skin(b, n, y+h, r, y+h+.005, r-.065, lip)
}
