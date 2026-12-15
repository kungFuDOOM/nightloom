// The exchange's weathered copper spires and the newer solar canopy
// have opposite profiles. The shadow cast across the roof is part of each.
const gold={color:0xe3a75d,kind:'zinc'}
const ivory={color:0xffdbad,kind:'ceramic'}
const dusk={color:0x30405a,kind:'iron'}
const turquoise={color:0x4b8384,kind:'iron'}
const ochre={color:0xa96446,kind:'iron'}
const lamp={color:0xffbe79,glow:1.58}
const ink={color:0x343249,kind:'iron'}

// Put a tapered cap on each of four outriggers. The long taper knifes
// below the cornice. A deep fold puts one half in shade even at noon.
function ribs(b,x,y,w,d,h){
  const tip=[x,y+h,d*.64], foot=[x,y-.36,d*.22]
  const left=[x-w,y+.19,d*.48], right=[x+w,y+.19,d*.48]
  const crest=[x,y+.19,d]
  b.tri(foot,right,crest,ochre)
  b.tri(foot,crest,left,turquoise)
  b.tri(left,crest,tip,gold)
  b.tri(crest,right,tip,ivory)
  const a=[x-w,y+.19,.03],c=[x+w,y+.19,.03],t=[x,y+h,.03]
  b.tri(c,a,t,ink)
  b.quad(a,left,tip,t,dusk)
  b.quad(right,c,t,tip,ochre)
  b.tri(foot,left,a,dusk)
  b.tri(foot,c,right,dusk)
}

function crown({b,ctx,elevations,medium}) {
  const x=162.9,z=144, y=203.2
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const px=x+4.57*sx,pz=z+5.35*sz,h=sz===-1?9.3:7.3
    ctx.solid(px,y+h/2,pz,.82,h,.82)
    b.box(px,y+h/2,pz,.82,h,.82,turquoise)
    for(let post=0;post<3;post++){
      const s=1.11-post*.29, offset=post*.48
      b.box(px,y+h-1.16+offset,pz,s,.57,s,post%2?gold:ivory)
    }
    b.rod([px,y+h,pz],[px,y+h+1.46,pz],.17,gold,4,.026)
    b.box(px+.42*sx,y+h*.49,pz,.09,h-1.91,.16,gold)
    b.box(px,y+h*.49,pz+.43*sz,.14,h-1.91,.08,lamp)
  }
  // The cornice wraps all four sides of the closed crown.
  ctx.solid(x,205.8375,z,11.01,.505,12.51,{tag:'trim',grip:false,roof:false,player:false})
  elevations(b,null,x,z,9.6,11.1,(width,i,px,pz)=>{
    b.box(0,205.77,.16,width,.37,.85,dusk)
    b.box(0,205.99,.42,width,.2,.57,turquoise)
    b.box(0,205.74,.62,width,.06,.12,lamp)
    for(const side of [-1,1]){
      const span=width*.5-.47
      for(let k=0;k<6;k++){
        const a=(k+.5)/6
        const offset=side*span*a, h=1.17+3.89*a*a
        ribs(b,offset,206.14,span/12,.93,h)
      }
    }
    medium.push(()=>{
      b.push(px,0,pz,i*Math.PI/2)
      for(const s of [-1,1]){
        const start=[0,206.19,.48], end=[s*(width/2-.29),209.77,.61]
        b.beam(start,end,.16,.1,ivory,[0,0,1])
        b.beam([0,206.04,.48],[end[0],209.62,.61],.064,.09,lamp,[0,0,1])
      }
      b.pop()
    })
  })
}

function canopy({b,ctx,medium}){
  const x=191.8,z=82.5,y=122.1
  for(const dx of [-3.4,3.4])for(const dz of [-2.69,2.69]){
    const px=x+dx,pz=z+dz
    b.box(px,y+1.48,pz,.29,3.06,.29,ochre)
    b.box(px,y+.32,pz,.45,.62,.45,ink)
    ctx.box(px,y+1.48,pz,.3,3,.3)
    b.beam([px,y+1.73,pz],[px+Math.sign(dx)*1.55,y+2.96,pz],.17,.14,ivory)
  }
  for(const dz of [-2.69,2.69]){
    b.box(x,y+2.96,z+dz,11.4,.25,.24,dusk)
    b.box(x,y+2.81,z+dz,10.8,.07,.13,lamp)
  }
  // The vanes tilt gently south. The wide service strips are traversable.
  for(let i=0;i<6;i++){
    const px=x+(i-2.5)*1.98,h=y+3.15
    b.box(px,h,z,1.92,.17,9.1,dusk)
    b.box(px-.89,h,z,.18,.25,9.28,ivory)
    for(const s of [-1,1])b.box(px,h,z+s*4.57,1.91,.26,.13,ochre)
    for(let j=0;j<5;j++){
      const a=z+(j-2.5)*1.78
      b.quad([px-.77,h+.13,a+1.72],[px+.88,h+.32,a+1.72],
        [px+.88,h+.32,a],[px-.77,h+.13,a],{kind:'glass',color:(i+j)%3?0x344f75:0x3c5974})
    }
    medium.push(()=>{
      for(let j=0;j<4;j++){
        const u=px-.57+j*.41
        b.box(u,h+.175+j*.047,z,.026,.029,8.81,turquoise)
      }
    })
  }
  ctx.solid(x,y+3.22,z,11.85,.34,9.1)
}

export function crests(kit){
  if(kit.tall)crown(kit)
  else canopy(kit)
}
