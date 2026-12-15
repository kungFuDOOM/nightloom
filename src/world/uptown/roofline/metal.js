// The darker iron is also used for the underside of eaves and window reveals.
export const ink   = {kind:'tar',   color:0x282437}
export const iron  = {kind:'iron',  color:0x454357}
export const steel = {kind:'iron',  color:0x666777}
export const zinc  = {kind:'zinc',  color:0xaaa5aa}
export const brass = {kind:'zinc',  color:0xd09b6c}
export const flash = {kind:'zinc',  color:0xf9d3aa}
export const bulb  = {kind:'glass', color:0xffbe78,glow:-1.92}
export const wood  = {kind:'wood',  color:0x895349}
export const clay  = {kind:'ceramic',color:0xbd6a4a}
export const leaf  = {kind:'leaf',  color:0x55604b}
export const turn = Math.PI*2

export const choose = (u, list) => list[Math.floor(u()*list.length)]

// The palette follows the history of the building. Details such as a painted
// door, a repaired blind or a roof flashing can pick up the neighbouring hue.
const schemes = {
  docks:    [0x466267,0xa3483b,0xffaf5e,0x8b5553,0xf3a867],
  opera:    [0x3f706c,0x356260,0xdab579,0xceaf95,0xffcf8c],
  parade:   [0x783f4e,0xbd4249,0xffc96e,0xc6886f,0xff7981],
  exchange: [0x467384,0x3d6174,0xe2b693,0x9ea9b6,0xa0ebf6],
  park:     [0x5d8279,0x3c745f,0xe0914d,0xc59177,0xffc679]
}
export function palette(r, u) {
  const [cap,tin,trim,plaster,hue] = schemes[r.district]
  return {
    copper:{kind:'zinc',color:cap},
    enamel:{kind:'paint',color:tin},
    trim:{kind:'zinc',color:trim},
    plaster:{kind:'sand',color:plaster},
    brick:{kind:'brick',color:r.color},
    lamp:{kind:'glass',color:hue,glow:-1.29},
    pane:{kind:'glass',color:choose(u,[0x6d7386,0x47808a,0x788790,0x546781])}
  }
}

// A Batch keeps each face in one chunk. Give the bottom edge of the last
// quad a deeper value. A few hard corners catch a second, cooler light.
export function wash(b,lo=.55,hi=1) {
  const {count,surface}=b._chunk
  const i=3*count
  surface[i-10]*=lo
  surface[i-7]*=lo
  surface[i-4]*=hi
  surface[i-1]*=hi
}

// Dusk light across a frosted pane. Multiplying the vertex tint also gives
// the emissive pass a long colour gradient after the sun has set.
export function dusk(b,lift=1) {
  const {count,color}=b._chunk
  const i=3*count
  for(const j of [i-12,i-9]){
    color[j]*=.54*lift
    color[j+1]*=.36*lift
    color[j+2]*=.55*lift
  }
}

export function panel(b,x,y,z,w,h,m,base) {
  const l=x-w*.5,r=x+w*.5
  b.quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],m)
  if(base!=null) wash(b,base)
}

export function lid(b,x,y,z,w,d,m) {
  const l=x-w*.5,r=x+w*.5,f=z+d*.5,k=z-d*.5
  b.quad([l,y,f],[r,y,f],[r,y,k],[l,y,k],m)
}

// Anchored at the bottom. Slightly darkened foot, no buried underside.
export function plinth(b,x,y,z,w,h,d,side,top=side,base=.68) {
  const l=x-w*.5,r=x+w*.5,f=z+d*.5,k=z-d*.5,t=y+h
  panel(b,x,y,f,w,h,side,base)
  b.quad([r,y,k],[l,y,k],[l,t,k],[r,t,k],side)
  wash(b,base)
  b.quad([r,y,f],[r,y,k],[r,t,k],[r,t,f],side)
  wash(b,base)
  b.quad([l,y,k],[l,y,f],[l,t,f],[l,t,k],side)
  wash(b,base)
  lid(b,x,t,z,w,d,top)
}

export function pitch(b,x,y,z,w,h,d,rw,rd,m,roof=m) {
  const l=x-w*.5,r=x+w*.5,f=z+d*.5,k=z-d*.5,t=y+h
  const L=x-rw*.5,R=x+rw*.5,F=z+rd*.5,K=z-rd*.5
  b.quad([l,y,f],[r,y,f],[R,t,F],[L,t,F],m)
  wash(b,.8)
  b.quad([r,y,k],[l,y,k],[L,t,K],[R,t,K],m)
  wash(b,.8)
  b.quad([r,y,f],[r,y,k],[R,t,K],[R,t,F],m)
  wash(b,.78)
  b.quad([l,y,k],[l,y,f],[L,t,F],[L,t,K],m)
  wash(b,.78)
  lid(b,x,t,z,rw,rd,roof)
}

export function post(b,x,z,y,top,radius,m,n=6,r2=radius,caps=false) {
  b.rod([x,y,z],[x,top,z],radius,m,n,r2,caps)
}

export function ring(angle,y,r) {
  return [Math.sin(angle)*r,y,Math.cos(angle)*r]
}

export function patch(b,w,d) {
  lid(b,0,.027,0,w+.42,d+.42,{kind:'tar',color:0x393449,ao:.76})
  lid(b,-w*.49,.039,d*.31,.32,d*.58+.23,{kind:'tar',color:0x494051})
}

// Narrow strips under a sloping roof. The motor tests the whole footprint
// of the body, so inset the upslope side by nearly a shoe's length. The
// final step is deliberately shallow for a landing on a narrow ridge.
export function ridge(solid,w,z,d,y,top,peak=0,arched=false) {
  const n=Math.ceil((top-y)/.34)
  for(let j=0;j<n;j++) {
    const v=(j+.5)/n
    const span=arched?Math.sqrt(1-v*v) : 1-v
    solid(0,z+peak*(1-span),w,Math.max(.094,d*span-.56),
      y+(top-y)*(j+1)/n,y+(top-y)*j/n,0,'skylight')
  }
}

// Uneven flaked paint, nail marks and mineral trails under drip edges.
export function scuff(b,u,x,y,z,width,height,count=5) {
  for(let i=0;i<count;i++){
    const a=x+(u()-.5)*width, l=height*(.12+.88*u()**2)
    const w=.01+u()**2*.085, s=(u()-.44)*w
    b.tri([a,y,z],[a+s,y-l,z],[a+w,y-.009,z],u()<.24 ? steel : iron)
    if(i===1) panel(b,a-.024,y-l*.47,z+.007,.017,l*.47,steel)
  }
}

export function stripe(b,x,y,z,w,h,m) {
  const r=x+w
  b.quad([x,y,z],[r-w*.08,y+h*.56,z],[r,y+h,z],[x+w*.03,y+h*.89,z],m)
}
