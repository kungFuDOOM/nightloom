import { GLASS,LOUVRE,MILL } from './panes.js'

// A pier rising from the shop head to the eaves only has three exposed sides.
export function post(b,x,z,w,y,t,d,paint){
  const l=x-w*.5,r=x+w*.5
  b.quad([l,y,z+d],[r,y,z+d],[r,t,z+d],[l,t,z+d],paint)
  b.quad([r,y,z+d],[r,y,z],[r,t,z],[r,t,z+d],paint)
  b.quad([l,y,z],[l,y,z+d],[l,t,z+d],[l,t,z],paint)
}

export function landings(b,x,z,w,y,t,ink){
  const floors=Math.round((t-y)/3.38), pitch=(t-y)/floors
  const span=w/Math.round(w/2.65)
  const rail=(l,r,h,v,s=.069)=>{
    b.quad([l,h,z+1.28],[r,v,z+1.28],[r,v+s,z+1.28],[l,h+s,z+1.28],ink)
  }
  const upright=(x,h,t)=>b.quad([x,h,z+1.31],[x+.067,h,z+1.31],[x+.067,t,z+1.31],[x,t,z+1.31],ink)
  const l=x-span,r=x+span
  for(let i=1;i<floors;i++){
    const h=y+(i+.13)*pitch
    b.quad([l,h,z+1.31],[r,h,z+1.31],[r,h,z],[l,h,z],ink)
    b.quad([l,h-.09,z],[r,h-.09,z],[r,h-.09,z+1.31],[l,h-.09,z+1.31],ink)
    rail(l,r,h-.091,h-.091,.16)
    rail(l,r,h+.89,h+.89)
    for(let j=0;j<=5;j++)upright(l+.4*span*j,h,h+.93)
    if(i>1){
      const a=l+.84,c=r-.89,low=h-pitch
      b.quad([a,low,z+.46],[c,h,z+.46],[c,h,z+1.21],[a,low,z+1.21],ink)
      rail(a,c,low,h,.21)
      rail(a,c,low+.83,h+.83,.08)
      for(let j=1;j<=3;j++)upright(a+(c-a)*j/4,low+pitch*j/4,low+pitch*j/4+.88)
    }else{
      upright(l+.22,h-2.06,h)
      upright(l+.93,h-2.06,h)
      for(let k=1;k<=5;k++)rail(l+.22,l+1,h-k*.39,h-k*.39,.058)
    }
  }
}

// Keep the rooftop additions small and asymmetrical. The surface of
// the roof is itself an important part of the view in a high swing.
export function fixtures(site,x,z,w,d,y,paint,dye,i){
  const {block,box,cistern,brickStack,mast}=site
  const iron=paint.metal,trim=paint.coping
  const s=i%2?1:-1, a=x-w*.228*s,c=z-d*.18*s
  const wing=x+w*.24*s, tail=z+d*.21*s
  const hatch=(p,q,l,h)=>{
    block(p,q,y,y+1.03,l,h,iron,LOUVRE)
    block(p,q,y+1.03,y+2.36,l,h,0x7596b3,GLASS,l*.27,h)
  }
  switch(i%6){
    case 0:
      block(a,c,y,y+4.16,5.31,6.49,dye,MILL)
      box(a,y+4.24,c,5.74,.31,7,iron)
      brickStack(a+1,c-1,y+4.39,4.7)
      hatch(wing,tail,w*.24,d*.37)
      break
    case 1:
      for(let j=0;j<3;j++)block(a,c+(j-1)*2.32,y,y+1.77,4.71,1.83,0x718193,LOUVRE)
      block(wing,tail,y,y+3.43,3.61,4.2,iron)
      block(wing,tail,y+3.43,y+3.81,4.13,4.8,trim)
      if(i%4===1)mast(wing,tail,y+3.81,6.8)
      break
    case 2:
      block(a,c,y,y+2.84,w*.42,d*.44,dye,LOUVRE)
      block(a,c,y+2.84,y+3.32,w*.42+.57,d*.44+.57,iron)
      for(let j=0;j<2;j++)brickStack(wing,tail+3*j,y,6.17+1.93*j)
      break
    case 3:
      cistern(a,c,y)
      block(wing,tail,y,y+1.94,5.28,3.6,iron,LOUVRE)
      break
    case 4:
      block(x,z,y,y+2.44,w*.41,d*.39,iron,MILL)
      block(x,z,y+2.44,y+4.12,w*.43,d*.41,paint.cap,0,1.3,d*.41)
      box(a+.45*s,y+1.66,tail,1.52,3.32,1.67,dye)
      break
    case 5:
      for(let j=0;j<2;j++)hatch(x,c+4.6*j,w*.5,3.42)
      block(x+w*.369,z+d*.32,y,y+1.4,3.11,2.41,iron,LOUVRE)
      break
  }
}
