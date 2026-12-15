import { bronze, copper, disc, gilt, glass, iron, mix, rib, ribbon, shade, shell, sill, slate, stone } from './masonry.js'

// The shutter traverses a pair of semicircular rails running over the top
// of the dome. A band of constant width is left open for the telescope.
function dome(b,r,halfSlot,drawCell) {
  const a=Math.acos(halfSlot/r)
  for (let side=-1;side<=1;side+=2) {
    for (let i=0;i<5;i++) {
      const u=i*a/5, v=(i+1)*a/5
      const x=side*r*Math.cos(u), z=side*r*Math.cos(v)
      const h=r*Math.sin(u), k=r*Math.sin(v)
      for (let j=0;j<12;j++) {
        const t=j*Math.PI/12, q=t+Math.PI/12
        const l=[x,h*Math.sin(t),h*Math.cos(t)]
        const m=[z,k*Math.sin(t),k*Math.cos(t)]
        const n=[z,k*Math.sin(q),k*Math.cos(q)]
        const o=[x,h*Math.sin(q),h*Math.cos(q)]
        drawCell(l,m,n,o,i,j)
      }
    }
  }
}

function instrument(b,r,angle,close) {
  const u=Math.sin(angle), v=Math.cos(angle)
  const at=t=>[0,t*u,t*v]
  if (!close) {
    b.rod(at(0),at(r+4.32),1.78,{color:0xd5c5a7,kind:'paint'},10,1.95,false)
    b.rod(at(r+4.28),at(r+5.82),2.17,iron,10,2.32)
    b.rod(at(r+5.85),at(r+6.08),2.34,bronze,10,2.33)
    b.rod(at(r+6.085),at(r+6.21),2.08,glass,10)
  } else {
    for (const t of [r-.25,r+1.26,r+3.82]) {
      b.rod(at(t),at(t+.26),2.053,slate,12)
      b.rod(at(t+.21),at(t+.31),2.09,gilt,12)
    }
    b.rod(at(r+6.2),at(r+6.32),1.89,{color:0x154368,kind:'glass'},14,1.8)
    b.rod(at(r+6.32),at(r+6.41),1.38,{color:0x286780,kind:'glass'},12,1.55)
    b.rod(at(r+6.41),at(r+6.44),1.09,{color:0x335483,kind:'glass'},12,1.23)
    b.rod([.49,u*(r+6.45)+.53*v,v*(r+6.45)-.53*u],[.49,u*(r+6.53)+.53*v,v*(r+6.53)-.53*u],
      .35,{color:0x9af2ec,kind:'glass',glow:.56},10)
    for (const sign of [-1,1]) {
      const a=[sign*2.29,u*(r-1),v*(r-1)], c=[sign*2.29,u*(r+3.65),v*(r+3.65)]
      b.rod(a,c,.107,bronze,6)
      for (const t of [r+.02,r+1.39,r+3.42]) b.rod([sign*1.9,u*t,v*t],[sign*2.39,u*t,v*t],.17,iron,6)
    }
  }
}

export function observatory(p,m,yaw) {
  const {x,z,top:y}=m
  const r=12.88, slot=2.41, h=Math.sqrt(r*r-slot*slot), angle=.734
  const point=(x,t,offset=0)=>[x,(h+offset)*Math.sin(t),(h+offset)*Math.cos(t)]
  const base=y+3.9
  const profile=[[14.26,0,stone],[14.26,.78,shade],[13.44,1,slate],[13.44,3,bronze],
    [13.72,3.6,bronze],[12.88,3.9,iron],[0,3.9]]
  disc(p,x,z,y,base,13.57)
  // The drum is almost vertical at its foot. The walkable portion above it
  // is a set of inclined radial strips, recessed slightly under the rails.
  const shoulder=4.63
  for (let i=0;i<4;i++) {
    const a=shoulder*i/4,c=shoulder*(i+1)/4,mid=(a+c)*.5
    disc(p,x,z,base+a,base+c,Math.sqrt((h-.05)**2-mid**2))
  }
  const crown=[[0,12.47],[4.35,11.83],[7.42,10.31],[10.57,7.04],[11.94,shoulder]]
  for (let i=0;i<crown.length-1;i++) {
    const [lo,a]=crown[i], [hi,c]=crown[i+1]
    const sectors=[8,18,18,22][i],mid=(lo+hi)*.5
    const width=2*hi*Math.tan(Math.PI/sectors)
    for (let j=0;j<sectors;j++) {
      const angle=yaw+2*Math.PI*(j+.5)/sectors
      p.solid(x+mid*Math.sin(angle),base+c*.5,z+mid*Math.cos(angle),
        width,a,hi-lo,{yaw:angle,slope:(c-a)/(hi-lo)})
    }
  }
  // A stack of narrow chords parallel to the tube axis follows both the
  // cylinder and its two end caps. The thickness of a sloping surface is
  // measured vertically, the run is measured in the horizontal plane.
  const u=Math.sin(angle), v=Math.cos(angle)
  const radius=2.03, start=r-.54, end=r+6.19, center=(start+end)*.5
  for (let i=0;i<6;i++) {
    const off=radius*((i+.5)/3-1)
    const run=center*v-off*u, height=center*u+off*v
    const chord=2*Math.sqrt(radius*radius-off*off)
    p.solid(x+Math.sin(yaw)*run,base+height,z+Math.cos(yaw)*run,
      chord,radius/(3*v),(end-start)*v,{yaw,slope:u/v})
  }
  p.draw(Infinity,b=>{
    b.push(x,y,z,yaw)
    shell(b,0,0,16,profile)
    b.push(0,3.9,0)
    dome(b,r,slot,(a,c,d,e,i,j)=>{
      const paint={color:mix(0x2c6466,0x72a697,((i*3+j*7)%11)/15),kind:'iron'}
      if (!i) b.tri(a,c,d,paint)
      else b.quad(a,c,d,e,paint)
    })
    for (let j=0;j<12;j++) {
      const a=j*Math.PI/12,c=a+Math.PI/12
      // Blackened liner inside the slot. The shutter has rolled up behind.
      const recess=j>0&&j<7?-.38:.24
      b.quad(point(-slot-.05,a,recess),point(slot+.05,a,recess),point(slot+.05,c,recess),point(-slot-.05,c,recess),
        recess<0?iron:copper)
    }
    instrument(b,r,angle,false)
    b.pop().pop()
  })
  p.draw(240,b=>{
    b.push(x,base,z,yaw)
    for (const sign of [-1,1]) {
      const x=slot*sign
      for (let j=0;j<12;j++) {
        const a=j*Math.PI/12,c=a+Math.PI/12
        b.beam(point(x,a,.23),point(x,c,.23),.59,.51,rib)
      }
    }
    b.pop()
  })
  p.draw(125,b=>{
    b.push(x,base,z,yaw)
    instrument(b,r,angle,true)
    const outset=a=>[a[0]*1.004,a[1]*1.004,a[2]*1.004]
    dome(b,r,slot,(a,c,d,e,i,j)=>{
      if (i>0) b.beam(outset(a),outset(e),.082,.124,bronze)
      if (!(j%2)) b.beam(outset(a),outset(c),.125,.145,rib)
    })
    for (const sign of [-1,1]) for (let j=0;j<12;j++) {
      const t=j*Math.PI/12
      b.beam(point(sign*slot,t,.49),point(sign*slot,t+Math.PI/12,.49),.203,.24,gilt)
      if (j>6) b.beam(point(-slot,t,.31),point(slot,t,.31),.096,.1,iron)
    }
    b.pop()
  })
  p.draw(110,b=>{
    // Access catwalk and brake wheels around the base of the revolving drum.
    const at=(a,h,r)=>[x+r*Math.sin(a),y+h,z+r*Math.cos(a)]
    for (let i=0;i<32;i++) {
      const a=i*Math.PI/16,t=a+Math.PI/16
      b.rod(at(a,.46,14.08),at(a,1.92,14.08),.078,bronze,5,.078,false)
      for (const h of [1.39,1.91]) b.beam(at(a,h,14.08),at(t,h,14.08),.086,.08,iron)
      const q=at(a,2.16,13.53)
      b.push(...q,a)
      b.box(0,.05,0,.86,1.38,.35,copper)
      b.box(0,.05,.22,.38,1.24,.18,(i%8===0)?ribbon:bronze)
      b.pop()
    }
  })
  p.draw(70,b=>{
    b.push(x,base,z,yaw)
    for (const sign of [-1,1]) {
      const u=slot*sign
      for (let i=0;i<19;i++) {
        const t=(i+.5)*Math.PI/20
        b.rod(point(u-.39,t,.25),point(u+.39,t,.25),.145,bronze,6)
      }
      for (let i=0;i<=6;i++) {
        const t=Math.PI*(.42+i)/12
        b.quad(point(u,t,-.32),point(u,t,.4),point(u,t+.19,.4),point(u,t+.19,-.32),shade)
      }
    }
    // Ladder to service the shutters. Feet follow the curvature of the dome.
    const foot=(x,t)=>[x,(Math.sqrt(r*r-x*x)+.46)*Math.sin(t),(Math.sqrt(r*r-x*x)+.46)*Math.cos(t)]
    for (let i=0;i<48;i++) {
      const a=Math.PI-.032*i
      b.beam(foot(3.53,a),foot(4.41,a),.068,.061,sill)
      for (const u of [3.55,4.39]) b.beam(foot(u,a),foot(u,a-.032),.07,.063,bronze)
    }
    b.pop()
  })
}
