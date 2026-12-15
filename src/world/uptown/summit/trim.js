import { Matrix4 } from 'three'

export const pi4 = Math.PI/4
const mirror = new Matrix4().makeScale(-1,1,1)
const steel = (color,glow=0)=>({color,kind:'zinc',glow})
const metal = color=>({color,kind:'iron'})

export const ink = metal(0x27233b)
export const blue = metal(0x344361)
export const mulberry = metal(0x71445e)
export const rose = steel(0xc47764)
export const brass = steel(0xe7a34f)
export const copper = metal(0x9c524e)
export const buff = {color:0xefbb91,kind:'stone'}
export const pearl = steel(0xffdbac)
export const teal = steel(0x61a8ae)
export const amber = steel(0xff9041,1.23)
export const honey = steel(0xffca70,1.41)
export const gold = steel(0xffb754,-1.2)

export function pair(b,draw) {
  draw()
  b.push(mirror)
  draw()
  b.pop()
}

// Across the four long fronts, or the four mitres.
export function around(b,draw,r=0,diagonal=false) {
  for(let i=0; i<4; ++i) {
    b.push(0,0,0,(2*i+Number(diagonal))*pi4)
    if (r) b.push(0,0,r)
    draw(i)
    if (r) b.pop()
    b.pop()
  }
}

export function panel(b,x0,y0,x1,y1,z,color) {
  b.quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z],color)
}

export function floor(b,x0,z0,x1,z1,y,color) {
  b.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],color)
}

export function coping(b,w,section) {
  for(let i=1;i<section.length;i++) {
    const [lo,z] = section[i-1], [hi,t,finish] = section[i]
    const l=w-Math.min(0,z), h=w-Math.min(0,t)
    b.quad([-l,lo,z],[l,lo,z],[h,hi,t],[-h,hi,t],finish)
  }
}

export function ribbon(b,left,right,color) {
  for(let i=1;i<left.length;i++) b.quad(left[i-1],right[i-1],right[i],left[i],color)
}

// Moulding profiles are [radius, sum, height, finish of section below].
// Varying the radius and sum together preserves a constant margin.
function front(h,k,y,diag) {
  const w = diag ? (2*h-k)*Math.SQRT1_2 : k-h
  const z = diag ? k*Math.SQRT1_2 : h
  return [[-w,y,z],[w,y,z]]
}

export function mould(b,profiles) {
  for(const diag of [false,true]) around(b,()=>{
    let [l,r] = front(...profiles[0],diag)
    for(let i=1;i<profiles.length;i++) {
      const [h,k,y,finish] = profiles[i]
      const [p,q] = front(h,k,y,diag)
      b.quad(l,r,q,p,finish)
      l=p
      r=q
    }
  },0,diag)
}

export function capFace(b,h,k,y,color,down=false) {
  const v=k-h
  const q=[[v,y,h],[h,y,v],[h,y,-v],[v,y,-h],[-v,y,-h],[-h,y,-v],[-h,y,v],[-v,y,h]]
  if(down) q.reverse()
  b.quad(q[0],q[1],q[2],q[3],color)
  b.quad(q[3],q[4],q[7],q[0],color)
  b.quad(q[4],q[5],q[6],q[7],color)
}
