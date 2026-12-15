// The stone base of a brick apartment house or hotel: its first storeys
// above the shops faced in limestone or granite, with the same windows
// (the same wall, drawn again in stone just in front of the brick, so the
// lit rooms line up), drawn in rusticated courses near by and capped with
// a belt course where the brick begins.
import {course,panel} from '../../world/uptown/relief.js'

// The pale stones of the island's own prewar and setback walls (style.js).
const stones = [0xe8d6b8,0xd9c2a0,0xc7c0b0,0xcead92,0xc4b79c,0xe3d3b5]

export function base(kit,street) {
  for (const r of kit.lots) {
    if (!r.ground || !r.palette || r.low) continue
    if (r.type !== 'suite' && r.type !== 'deco' && r.type !== 'home') continue
    const tall = r.top-street
    if (tall < 18 || r.key%5 === 4) continue
    const hex = stones[(r.key >>> 3)%stones.length]
    const stone = {kind:'stone',color:[(hex >> 16)/255,(hex >> 8 & 255)/255,(hex & 255)/255]}
    const lip = r.palette.lintel, groove = r.palette.shade
    for (const f of r.faces) {
      if (f.blank || f.flat || !f.grid || f.width < 4 || f.kind !== 'brick') continue
      const g = f.grid
      const n = tall > 40 ? 2 : 1
      if (g.rows < n+3) continue
      const top = g.base+g.rise*n
      kit.wall({x:f.x+f.nx*.03,z:f.z+f.nz*.03,yaw:f.yaw,width:f.width,base:g.base,top,type:r.type,color:hex,
        cols:g.cols,rows:n,xFill:g.xFill,yFill:g.yFill,seed:f.seed,key:r.key,kind:'stone',coat:f.coat})
      // The belt course where the brick begins.
      kit.face(f,400,b => course(b,0,f.width+.1,top-.08,.32,.26,lip,lip))
      // Rusticated joints between the windows, every course of stone.
      kit.face(f,120,b => {
        const pitch = g.pitch, open = pitch*g.xFill
        for (let y = g.base+.62; y < top-.3; y += .62) {
          const local = (y-g.base)/g.rise%1
          if (Math.abs(local-.5) > g.yFill/2+.02) { panel(b,0,y,.04,f.width,.05,groove); continue }
          // Across a row of windows: only on the piers between them.
          for (let i = 0; i <= g.cols; i++) {
            const a = i === 0 ? -f.width/2 : (i-.5)*pitch-f.width/2+open/2
            const c = i === g.cols ? f.width/2 : (i+.5)*pitch-f.width/2-open/2
            if (c-a > .05) panel(b,(a+c)/2,y,.04,c-a,.05,groove)
          }
        }
      })
    }
  }
}
