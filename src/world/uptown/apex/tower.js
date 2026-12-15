import {metal,ink,iron,alloy,pewter,brass,copper,lamp,face,sides,floor,flat,sill,coping,fold} from './metal.js'

// Corner views are paired: the diagonal head of a screen turns onto
// the next wall, then steps down by one whole flight at each terrace.
function envelope([core,south,east,west]) {
  const walls=[core,south,east,west].map(m=>sides(m).map(f=>({
    ...f,top:m[5],base:m[4],corner:0
  })))
  const [a,b,c,d]=walls
  // Omit interior walls, split the side cheeks above the adjoining roofs.
  a[2].base=east[5]
  b[3]={...b[3],...face(south[1],south[3],south[1],core[3]),base:east[5]}
  c[0]={...c[0],...face(east[1],east[2],core[1],east[2])}
  c[1]={...c[1],...face(east[0],south[3],east[0],east[3])}
  d[2]={...d[2],...face(west[0],west[3],core[0],west[3])}
  a[0].corner=b[2].corner=c[3].corner=d[1].corner=-1
  a[3].corner=b[1].corner=c[2].corner=d[0].corner=1
  return walls
}

const tints=[0x325671,0x337d7c,0x55536a,0x56938c]
const flute=metal(0x264856), petal=metal(0xf2b185,-.73), gold=metal(0xffb689,-1.43)
const tar={kind:'tar',color:0x363446}
const seam=metal(0x8cabaf,-.32), rose=metal(0xffb385,-1.12)

function head(b,{width,top,corner:s},cols,tier) {
  const edge=width/2, x=s*(edge-.64), y=top-1.24
  const span=width-1.32, rise=span*(tier===0?1.36:.92)
  // The bottom of each louver follows a raking sill, opening up to the sky.
  for(let i=1;i<cols;i++){
    const at=width*i/cols-.64
    const u=x-at*s, v=y-rise*at/span
    fold(b,u,v,u,top-.42,Math.min(.92,12/cols),.24,
      i%3===1 ? brass : flute,i%2 ? petal : copper,0,false)
  }
  fold(b,x-span*s,y-rise,x,y,1.21,.42,flute,gold)
}

function screen(kit,f,tier,seed) {
  const {width,base,top,corner:s}=f
  const cols=Math.max(2,Math.round(width/1.95)), step=width/cols
  const start=base<8 ? 8.95 : base
  const r=width*.5, l=-r
  const skin={...f,seed,cols,type:'glass',color:tints[tier],xFill:.912,yFill:[.945,.883,.826,.935][tier]}
  kit.wall({...skin,base:start,rows:Math.round((top-start)/4)})
  if (base<start) kit.wall({...skin,top:start,rows:1,yFill:.79,color:0x36485e})
  const belts=[8.95,68.95,124.95,180.95,236.95,292.95].filter(y=>y>base+.2&&y<top-4)
  kit.face(f,Infinity,b=>{
    // Broad dark ribbons at the mechanical floors, restrained elsewhere.
    for (const y of belts) {
      flat(b,l,r,y-1.49,y+.46,.095,ink)
    }
    for (const end of [-1,1]) {
      const x=end*(r-.48)
      flat(b,x-.49,x+.49,base,top,.121,flute)
      fold(b,x,base,x,top-.64,.91,.32,s===end?petal:seam,s===end?brass:pewter,.117,false)
    }
    coping(b,r,top,.62,.32,alloy)
    flat(b,l,r,top-1.02,top-.62,.165,ink)
    if (s) head(b,f,cols,tier)
    for(let j=2;j<cols-1;j+=4){
      const x=l+j*step
      fold(b,x,base,x,top-.62,.441,.191,flute,seam,0,false)
    }
  })
  kit.face(f,285,b=>{
    for(const y of belts) {
      flat(b,l,r,y+.04,y+.34,.171,pewter)
      sill(b,l,r,y+.095,.146,.275,pewter)
      flat(b,l,r,y-1.46,y-1.26,.18,brass)
    }
    flat(b,l,r,top-.963,top-.708,.23,rose)
    coping(b,r,top+.22,.22,.178,pewter,alloy,-.23)
    if (s) {
      const x=s*(r-.64), span=width-1.32, rise=span*(tier===0?1.36:.92)
      const y=top-2.74
      fold(b,x-span*s,y-rise,x,y,.293,.31,brass,copper)
      const u=s*(r-1.07)
      fold(b,u,base,u,top-.62,.295,.28,rose,flute)
    }
  })
  kit.face(f,126,b=>{
    // Dark flashing at the roof joint, broken at each scupper.
    floor(b,l+.34,r-.34,-.503,-.207,top+.014,tar)
    for(let j=2;j<cols;j+=4){
      const x=l+j*step
      floor(b,x-.369,x+.369,-.42,-.211,top+.031,pewter)
      for(let k=-2;k<=2;k++) {
        const u=x+k*.14
        floor(b,u-.043,u+.043,-.399,-.23,top+.04,ink)
      }
    }
  })
  kit.face(f,139,b=>{
    for(let j=1;j<cols;j++){
      if (j%4===2 && j<cols-1) continue
      const x=l+j*step
      fold(b,x,base,x,top-1,.1,.115,iron,pewter)
    }
    for(const y of belts) {
      for(let i=0;i<4;i++)
        flat(b,l,r,y-.32-.229*i,y-.22-.229*i,.14,i===1 ? iron : pewter)
      for(let j=1;j<=cols;j+=3) {
        const u=l+(j-.5)*step
        flat(b,u-.38,u+.38,y-1.45,y-1.26,.206,lamp)
      }
    }
    // Extra finish visible from a passing swing or the lower setbacks.
    if (s) for(let i=1;i<cols;i++) {
      const u=s*(r-i*step)
      const v=top-1.24-(i*step-.64)*(tier===0?1.36:.92)
      fold(b,u,v-.02,u,top-.42,.078,.274,brass,copper,.21)
    }
  })
}

export function tower(kit,flights) {
  const walls=envelope(flights)
  for(let i=0;i<flights.length;i++) {
    const [x0,x1,z0,z1,,y]=flights[i]
    kit.draw(Infinity,b=>floor(b,x0,x1,z0,z1,y,{color:0x737880,kind:'tar'}),'decks')
    for(let j=0;j<4;j++) screen(kit,walls[i][j],i,803+i*71+j*19)
  }
}
