import { perch, upperMast } from './summit/perch.js'
import { shaft } from './summit/shaft.js'
import { crown } from './summit/crown.js'
import { gallery } from './summit/gallery.js'
import { fixtures, lookout } from './summit/lookout.js'

// An alternating setback frees the four corners, then the long fronts.
// Half-width h is measured to a front. The cut faces run along |x|+|z| = k.
const X = 94, Z = 294
const levels = [
  // base, top, h, k
  [34,102,24,41],
  [102,206,24,34],
  [206,262,19,34],
  [262,314,19,27],
  [314,352,15,27]
]
const cap = [390,406,15,27]
const drum = [406,416,5.8,8.4]
const mast = [[416,430,2.07,3.39],upperMast]
const arch = [[8,373],[7.6,378.9],[6.3,383.4],[3.9,387.1],[0,390]]
// The four great ribs face out diagonally. Curved soffit inside, one
// flat landing on each joint outside. Y, outer and inner radii, half-width.
const ribs = [
  [406,19.12,15.8,2.09],
  [411,18.14,14.67,1.97],
  [415.2,16.19,12.21,1.76],
  [419,13.26,8.89,1.51],
  [422,10.06,5.62,1.34],
  [425,6.9,2.58,1.12],
  [429,3.92,.84,.88],
  [435,1.05,.47,.56]
]
const root2 = Math.SQRT2

export function solids(ctx) {
  function block(x,z,base,top,w,d,yaw=0) {
    ctx.solid(X+x,(base+top)*.5,Z+z,w,top-base,d,{yaw})
  }
  // Four diameters cover the entire octagon with no projecting corners.
  for (const [base,top,h,k] of [...levels,cap,drum,...mast]) {
    for (const yaw of [0,Math.PI/2]) {
      block(0,0,base,top,2*(k-h),2*h,yaw)
      block(0,0,base,top,(2*h-k)*root2,k*root2,yaw+Math.PI/4)
    }
  }

  // Leave two uninterrupted runs through the open belfry. Each pier
  // has a single clipped exterior corner and two springing arches.
  for (const a of [-1,1]) for (const b of [-1,1]) {
    block(a*10,b*11.5,352,390,4,7)
    block(a*11.5,b*10,352,390,7,4)
    block(a*12,b*12,352,390,3*root2,3*root2,Math.PI/4)
    for (let i=1;i<arch.length;i++) {
      const [x,y] = arch[i], [prev,lo] = arch[i-1]
      // Slope follows local +Z. The high ends of these slabs tuck
      // inside the restaurant floor, the low edges trace the vault.
      const width=prev-x, mid=(prev+x)/2, bottom=(lo+y)/2
      const height=390-lo, pitch=(y-lo)/width
      ctx.solid(X+a*mid,bottom+height/2,Z+b*13.5,3,height,width,
        {yaw:Math.PI/2,slope:-a*pitch,grip:false})
      ctx.solid(X+a*13.5,bottom+height/2,Z+b*mid,3,height,width,
        {slope:-b*pitch,grip:false})
    }
    for (let i=1;i<ribs.length;i++) {
      const [lo,out,inner,w] = ribs[i-1], [hi,,end,u] = ribs[i]
      const back = (inner+end)*.5, center=(out+back)/(2*root2)
      block(a*center,b*center,lo,hi,w+u,out-back,a*b*Math.PI/4)
    }
  }
  fixtures(ctx,X,Z)
}

export function summit(kit) {
  function draw(range,fn) {
    kit.draw(range,b=>{
      b.push(X,0,Z)
      fn(b)
      b.pop()
    })
  }
  let seed=302394
  function wall(r,offset,across,width,base,top,params) {
    for(let i=0;i<4;i++) {
      const yaw=i*Math.PI/2+offset
      const c=Math.cos(yaw), s=Math.sin(yaw)
      kit.wall({
        x:X+r*s+across*c, z:Z+r*c-across*s, yaw, width, base, top,
        seed:seed+=4013, rows:Math.round((top-base)/4), ...params
      })
    }
  }
  shaft(wall,draw,levels)
  crown(wall,draw,arch,ribs)
  gallery(draw)
  lookout(draw)
  perch(kit,draw,X,Z)
}
