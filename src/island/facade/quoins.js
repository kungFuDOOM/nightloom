// Stone quoins at the corners of the brick apartment houses and hotels:
// a pale strip up each corner seen from across the city, and near by the
// long and short blocks laid alternately into the brick. In the
// building's own trim stone (world/uptown/shells.js paints lintel).
import {panel} from '../../world/uptown/relief.js'

export function quoins(kit,street) {
  for (const r of kit.lots) {
    if (!r.palette || r.key%4 === 0) continue
    if (r.type !== 'suite' && r.type !== 'deco' && r.type !== 'home') continue
    const stone = r.palette.lintel
    for (const f of r.faces) {
      if (f.blank || f.flat || f.width < 6 || f.kind !== 'brick' || !f.grid) continue
      const low = Math.max(f.grid.base,street+4.6), high = r.top-.5
      if (high-low < 6) continue
      const half = f.width/2
      kit.face(f,400,b => {
        for (const s of [-1,1]) panel(b,s*(half-.3),low,.24,.6,high-low,stone)
      })
      kit.face(f,140,b => {
        for (let y = low, k = 0; y < high-.5; y += .62, k++) {
          if (k%2) continue
          for (const s of [-1,1]) panel(b,s*(half-.5),y,.26,1,.56,stone)
        }
      })
    }
  }
}
