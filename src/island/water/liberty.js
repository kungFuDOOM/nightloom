// The Statue of Liberty on her island: the eleven-pointed star of the old
// fort, the granite pedestal with its loggias, and the copper figure in
// simple masses (the falling robe, the raised arm and torch, the tablet,
// the crowned head), turned to face the harbour's mouth. Floodlit after
// dark, the torch alight. Architecture only; every part can be climbed.
// Placed at the statue's own position on the island's frame; heights its
// own (fort 8 m, pedestal top 47 m, torch 93 m above the ground).
import {Batch,Solids,Strokes,STREET,granite,ashlar,shadow,warm,amber} from './kit.js'

export const STATUE = {at:[-8157,-1167],facing:[-.276,.961]}

const verdigris = {color:0x6fae9a,kind:'iron',glow:-.16}
const deep = {color:0x4c8676,kind:'iron',glow:-.1}
const flame = {color:0xffc55c,kind:'light',glow:2.2}
const fort = {color:0x8d7a70,kind:'stone'}, lawn = {color:0x3d5a2c,kind:'leaf'}

export function liberty() {
  const near = new Batch(), far = new Batch(), solids = new Solids(), strokes = new Strokes()
  const [cx,cz] = STATUE.at, yaw = Math.atan2(STATUE.facing[0],STATUE.facing[1])
  const g = STREET
  const c = Math.cos(yaw), s = Math.sin(yaw)
  const world = (x,y,z) => [cx+c*x+s*z,y,cz-s*x+c*z]
  near.push(cx,0,cz,yaw)
  far.push(cx,0,cz,yaw)

  // The star fort: eleven points, walls 8 m, a lawn on top.
  const points = 11, outer = 46, inner = 33, wall = 8
  const star = []
  for (let i = 0; i < 2*points; i++) {
    const a = Math.PI*i/points, r = i%2 ? inner : outer
    star.push([Math.sin(a)*r,Math.cos(a)*r])
  }
  for (let i = 0; i < star.length; i++) {
    const [ax,az] = star[i], [bx,bz] = star[(i+1)%star.length]
    near.quad([ax,g,az],[bx,g,bz],[bx,g+wall,bz],[ax,g+wall,az],fort)
    near.quad([ax,g+wall,az],[bx,g+wall,bz],[bx,g+wall+.8,bz],[ax,g+wall+.8,az],ashlar)
    near.tri([0,g+wall+.02,0],[bx,g+wall+.02,bz],[ax,g+wall+.02,az],lawn)
    far.quad([ax,g,az],[bx,g,bz],[bx,g+wall,bz],[ax,g+wall,az],fort)
  }
  for (let i = 0; i < 6; i++) {
    const a = Math.PI*i/3
    solids.plain(...world(0,0,0).map((v,k) => k === 1 ? g+wall/2 : v),2*inner,wall,2*inner*.58,{yaw:yaw+a})
  }
  solids.list.push({x:cx,y:g+wall/2,z:cz,w:2*inner,h:wall,d:2*inner,yaw:0,r:inner,slope:0,tag:'building',grip:true,roof:true,camera:true})

  // The pedestal: a battered base, the shaft with loggias, a balcony and cap.
  const p0 = g+wall, tiers = [[p0,p0+9,26,23],[p0+9,p0+30,18.5,17],[p0+30,p0+33,19.5,19.5],[p0+33,p0+39,16.5,15.5]]
  for (const [y0,y1,w0,w1] of tiers) {
    const mid = (w0+w1)/2
    near.box(0,(y0+y1)/2,0,mid,y1-y0,mid,granite)
    far.box(0,(y0+y1)/2,0,mid,y1-y0,mid,granite)
    solids.plain(...world(0,0,0).map((v,k) => k === 1 ? (y0+y1)/2 : v),mid,y1-y0,mid,{yaw})
  }
  // Loggias: dark recesses with columns on each face.
  for (let k = 0; k < 4; k++) {
    near.push(0,0,0,k*Math.PI/2)
    near.box(0,p0+19,8.95,8.4,7.5,.4,shadow)
    for (const x of [-3.6,-1.2,1.2,3.6]) near.box(x,p0+19,9.15,.8,7.5,.8,ashlar)
    near.box(0,p0+23.2,9.2,9.6,.8,1,ashlar)
    near.pop()
  }
  const top = p0+39

  // The figure, 46 m from her heel to the torch.
  const rod = (a,b,r0,r1,style,n=12) => { near.rod(a,b,r0,style,n,r1); return [a,b] }
  // The robe falls straight from the shoulders to a broad hem; the
  // figure is a flattened column, wider across than front to back.
  const body = (y0,y1,r0,r1,style) => rod([0,y0,0],[0,y1,0],r0,r1,style,14)
  body(top,top+3,6.4,6.2,deep)
  body(top+3,top+15,6.2,5.4,verdigris)
  body(top+15,top+25.5,5.4,5.2,verdigris)
  // Shoulders and the bust: a broad block, then the neck.
  near.box(0,top+26.5,.2,10.4,2.6,6.4,verdigris)
  near.sphere(-4.3,top+26.6,.2,2,1.8,2.6,verdigris,10,6)
  near.sphere(4.3,top+26.8,.2,2,1.8,2.6,verdigris,10,6)
  rod([0,top+27.5,.2],[0,top+29.4,.2],1.5,1.3,deep)
  // Folds of the robe and the mantle over the left shoulder.
  for (let i = 0; i < 14; i++) {
    const a = 2*Math.PI*i/14
    near.beam([Math.sin(a)*6.3,top+.5,Math.cos(a)*6.3],[Math.sin(a+.1)*5.3,top+24,Math.cos(a+.1)*5.3],.8,.8,i%2 ? deep : verdigris)
  }
  near.beam([-4.6,top+26.5,.6],[-5.6,top+9,2.4],3,1.6,deep)
  near.beam([3.8,top+25,1.2],[-2.5,top+14,4.6],2.2,1.2,deep)
  // Head and crown.
  near.sphere(0,top+31.5,.4,1.9,2.3,2,verdigris,12,8)
  rod([0,top+29,.1],[0,top+30,.2],1.3,1.2,verdigris)
  for (let i = 0; i < 7; i++) {
    const a = (i-3)*.42
    rod([Math.sin(a)*1.6,top+33,.4+Math.cos(a)*1.2],[Math.sin(a)*4.6,top+35.2,.4+Math.cos(a)*3.6],.28,.05,verdigris,4)
  }
  // The raised right arm and the torch.
  rod([4.6,top+27,0],[5.3,top+38,-.6],1.6,1.2,verdigris,8)
  rod([5.3,top+38,-.6],[5.4,top+41,-.6],1.2,1.1,deep,8)
  rod([5.4,top+41,-.6],[5.4,top+43,-.6],1.5,2.1,{color:0xd9a65a,kind:'zinc',glow:-.5},10)
  near.sphere(5.4,top+44.5,-.6,1.2,2,1.2,flame,8,6)
  // The tablet in the left arm.
  near.push(-3.6,top+20,2.6,-.25)
  near.box(0,0,0,4,7.2,1.1,verdigris)
  near.pop()
  rod([-4.6,top+26,.2],[-4.2,top+20,2],1.3,1.1,verdigris,8)
  // Far: the figure in a few masses.
  far.rod([0,top,0],[0,top+28,0],6.2,5,verdigris,6)
  far.sphere(0,top+31.5,.4,2,2.3,2,verdigris,6,4)
  far.rod([4.6,top+27,0],[5.4,top+43,-.6],1.4,1.4,verdigris,4)
  near.pop()
  far.pop()

  const P = (x,y,z) => world(x,y,z)
  const pillar = (x,y0,y1,z,r) => { const [wx,,wz] = P(x,0,z); solids.list.push({x:wx,y:(y0+y1)/2,z:wz,w:2*r,h:y1-y0,d:2*r,yaw:0,r,slope:0,tag:'building',grip:true,roof:true,camera:true}) }
  pillar(0,top,top+16,0,5.8)
  pillar(0,top+16,top+28,.2,5)
  pillar(0,top+29,top+34,.3,2.1)
  pillar(5.2,top+30,top+43,-.5,1.3)
  // Lights: the torch, and floods round the pedestal and the fort.
  strokes.bulb(P(5.4,top+44.8,-.6),1.3,0xffd27a,1)
  for (let k = 0; k < 8; k++) {
    const a = Math.PI*k/4
    strokes.bulb(P(Math.sin(a)*15,p0+.6,Math.cos(a)*15),.45,warm,.8)
    strokes.bulb(P(Math.sin(a)*48,g+.8,Math.cos(a)*48),.35,amber,.7)
  }
  return {name:'Statue of Liberty',near,far,solids:solids.list,strokes:strokes.list,centre:P(0,0,0),reach:1500,top:top+45}
}
