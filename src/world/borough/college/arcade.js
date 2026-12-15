import { amber, bronze, copper, glass, gilt, iron, lantern, mix, panel, rib, ribbon, shade, sill, stone, strip } from './masonry.js'

// Keyed arch on a glazed opening. Depth measured from the wall.
export function arch(b,x,y,z,width,h,trim,pane,rise=width*.43,n=8) {
  const r=width*.5
  panel(b,x,y+(h-rise)*.5,z,width,h-rise,pane)
  for (const sign of [-1,1]) panel(b,x+sign*(r+.084),y+(h-rise)*.5,z+.05,.19,h-rise,trim)
  const u=y+h-rise
  for (let i=0;i<n;i++) {
    const a=Math.PI*i/n, c=a+Math.PI/n
    const v=Math.cos(a), w=Math.cos(c), s=Math.sin(a), t=Math.sin(c)
    b.tri([x,y+h-rise,z],[x+v*r,u+rise*s,z],[x+w*r,u+rise*t,z],pane)
    b.quad([x+v*r,u+rise*s,z+.05],[x+v*(r+.19),u+(rise+.2)*s,z+.05],
      [x+w*(r+.19),u+(rise+.2)*t,z+.05],[x+w*r,u+rise*t,z+.05],trim)
  }
  panel(b,x,u,z+.083,width,.095,iron)
  panel(b,x,y+h*.5,z+.093,.073,h,iron)
  panel(b,x,y,z+.088,width+.43,.12,trim)
}

// A masonry bridge is a building of its own, with a load-bearing arch and
// a covered, windowed gallery over it. X runs along the span in local space.
export function gallery(p,x,z,y,length,depth,acrossZ=false,paint=stone) {
  const angle=acrossZ ? Math.PI*.5 : 0
  const l=length*.5, d=depth*.5, h=5.3
  const rise=Math.min(length*.235,6.8)
  const point=t=>Math.sin((t-.5)*Math.PI)
  const bottom=t=>-.46-rise*(1-Math.sqrt(Math.max(0,1-t*t)))
  const sections=16
  p.solid(x,y+h*.5+.28,z,length,h+.56,depth,{yaw:angle})
  const chunks=9
  for (let i=0;i<chunks;i++) {
    const u=l*((i+.5)*2/chunks-1), v=bottom(u/l)
    p.solid(x+u*Math.cos(angle),y+v*.5,z-u*Math.sin(angle),length/chunks,-v,depth,{yaw:angle})
  }
  // Leave the landing walls free from projecting fire escapes.
  for (const m of p.masses) {
    if (m.base>y || m.top<y) continue
    for (const f of m.faces) if (Math.abs((x-f.x)*f.nx+(z-f.z)*f.nz-l)<.03 &&
      Math.abs((x-f.x)*f.nz-(z-f.z)*f.nx)<f.width*.5) f.art=true
  }
  p.draw(Infinity,b=>{
    b.push(x,y,z,angle)
    b.box(0,h*.5,0,length,h,depth,paint)
    for (let i=0;i<sections;i++) {
      const a=point(i/sections),c=point((i+1)/sections),v=bottom(a),w=bottom(c)
      for (const q of [-d,d]) b.quad([l*a,v,q],[l*c,w,q],[l*c,0,q],[l*a,0,q],paint)
      b.quad([l*a,v,-d],[l*c,w,-d],[l*c,w,d],[l*a,v,d],shade)
    }
    b.pop()
  })
  p.draw(240,b=>{
    b.push(x,y,z,angle)
    b.box(0,.1,0,length,.37,depth+.39,shade)
    b.box(0,h-.04,0,length,.36,depth+.6,copper)
    for (const q of [-d,d]) b.quad([-l,h+.14,q],[l,h+.14,q],[l,h+.97,0],[-l,h+.97,0],copper)
    b.pop()
  })
  // A pair of impost blocks transfers the vault into each wall. A ribbed
  // copper soffit runs between them, picked out with small amber lamps.
  p.draw(125,b=>{
    b.push(x,y,z,angle)
    for (const hand of [-1,1]) {
      b.push(hand*l,0,0,hand<0?0:Math.PI)
      const v=bottom(1)
      b.box(.29,v+.83,0,.62,2.1,depth+.64,stone)
      b.box(.34,v-.17,0,.83,.48,depth+.84,shade)
      b.box(.44,v+.17,0,1.02,.28,depth+1.12,sill)
      b.box(.28,v-.48,0,.71,.29,depth+.42,bronze)
      for (const u of [-1,1]) {
        b.box(.16,(v+h)*.5,u*(d+.25),.56,h-v+.5,.74,paint)
        for (const level of [v+.58,.1,h-.36]) {
          b.box(.21,level,u*(d+.25),.74,.49,.93,sill)
          b.box(.23,level-.3,u*(d+.25),.65,.13,.84,bronze)
        }
        b.beam([.29,v-.17,d*.84*u],[1.78,bottom(1-1.73/l),d*.84*u],.49,.57,stone)
      }
      b.pop()
    }
    for (let i=0;i<sections;i++) {
      const a=point(i/sections),c=point((i+1)/sections),v=bottom(a),w=bottom(c)
      for (const q of [-d+.21,-d*.43,d*.43,d-.21]) {
        b.quad([l*a,v-.08,q-.19],[l*c,w-.08,q-.19],[l*c,w-.08,q+.19],[l*a,v-.08,q+.19],i%3===0?sill:stone)
      }
      if (i>0 && i<sections-1) b.box(l*a,v-.061,0,.17,.17,depth-.19,bronze)
    }
    for (const u of [-1,1]) {
      const q=point(.25)*u, v=bottom(q)
      b.box(l*q,v-.36,0,.8,.53,.83,iron)
      b.box(l*q,v-.77,0,.65,.42,.72,ribbon)
      b.box(l*q,v-1.02,0,.71,.12,.8,bronze)
    }
    b.pop()
  })
  const bays=Math.max(3,Math.round((length-2)/3.68))
  const pitch=(length-2)/bays
  p.draw(125,b=>{
    b.push(x,y,z,angle)
    for (const sign of [-1,1]) {
      b.push(0,0,d*sign,sign>0?0:Math.PI)
      for (let i=0;i<bays;i++) {
        const q=-l+1+pitch*(i+.5)
        arch(b,q,.88,.067,pitch*.695,3.35,sill,(i+sign+1)%4===0?amber:glass)
        b.box(q,.72,.035,pitch*.85,.15,.34,bronze)
      }
      for (let i=0;i<=bays;i++) {
        const q=-l+1+pitch*i
        b.box(q,2.48,.12,.38,4.73,.33,stone)
        b.box(q,4.52,.155,.64,.43,.37,sill)
        b.box(q,4.81,-d*.47+.08,.27,.17,d+.25,shade)
        b.beam([q,h+.19,.06],[q,h+1.03,-d],.11,.096,rib)
      }
      for (let i=0;i<sections;i++) {
        const a=point(i/sections),c=point((i+1)/sections),v=bottom(a),w=bottom(c)
        strip(b,l*a,v+.26,l*c,w+.26,.094,.39,sill)
      }
      b.box(0,-.015,.23,1.21,1.44,.44,sill)
      panel(b,0,-.015,.49,.93,1.2,copper)
      b.pop()
    }
    b.pop()
  })
  p.draw(68,b=>{
    b.push(x,y,z,angle)
    for (let i=1;i<sections-1;i++) {
      const a=point(i/sections),c=point((i+1)/sections),v=bottom(a),w=bottom(c)
      for (const q of [-d*.72,0,d*.72]) {
        const u=q===0?d*.32:d*.15
        b.quad([l*a,v-.045,q-u],[l*c,w-.045,q-u],[l*c,w-.045,q+u],[l*a,v-.045,q+u],iron)
        for (const align of [-1,1]) {
          const l2=q+(u-.041)*align
          b.quad([l*a,v-.069,l2-.032],[l*c,w-.069,l2-.032],[l*c,w-.069,l2+.032],[l*a,v-.069,l2+.032],gilt)
        }
      }
    }
    for (const sign of [-1,1]) {
      b.push(0,0,d*sign,sign>0?0:Math.PI)
      for (let i=0;i<bays;i++) {
        const q=-l+1+pitch*(i+.5)
        for (let j=0;j<3;j++) panel(b,q,1.48+j*.56,.18,pitch*.69,.056,bronze)
        for (const side of [-1,1]) {
          panel(b,q+pitch*.19*side,2.35,.175,.043,2.9,bronze)
          strip(b,q,3.16,q+side*pitch*.25,3.79,.178,.042,gilt)
        }
        panel(b,q,4.31,.17,.39,.38,bronze)
      }
      for (let i=1;i<28;i++) {
        const a=point(i/28),v=bottom(a)
        strip(b,l*a,v+.15,l*a*1.015,v+.68,.115,.05,shade)
      }
      for (const a of [-1,1]) lantern(b,a*(l-.93),2.1,.295,.9)
      for (let i=0;i<8;i++) {
        const a=i*Math.PI/4, s=Math.sin(a), c=Math.cos(a)
        const r=i%2===0?.475:.32
        b.tri([-.063*c,.063*s,.52],[.063*c,-.063*s,.52],[s*r,c*r,.52],gilt)
      }
      b.pop()
    }
    b.pop()
  })
}

// Steel and fluted opal glass over a long-span lecture hall. The transverse
// frame is set out once and reused for the brick tympanum and copper ribs.
export function vault(p,m,rise,paint=copper) {
  m.roof=false
  const {x,z,w,d,top:y}=m
  const r=w*.5, l=d*.5
  const at=(t,z,over=0)=>[r*Math.cos(t),rise*Math.sin(t)+over,z]
  const pi=Math.PI
  // Follow the same twelve chord planes as the visible glazing. Each
  // slab reaches the supporting masonry even at its highest corner.
  for (let i=0;i<6;i++) {
    const [u,a]=at(i*pi/12,0),[v,c]=at((i+1)*pi/12,0)
    for (const sign of [-1,1]) {
      p.solid(x+sign*(u+v)*.5,y+a*.5,z,d,c,u-v,{yaw:pi*.5,slope:sign*(a-c)/(u-v)})
    }
  }
  p.draw(Infinity,b=>{
    b.push(x,y,z)
    for (let i=0;i<12;i++) {
      const a=i*pi/12,t=a+pi/12
      b.quad(at(a,l),at(a,-l),at(t,-l),at(t,l),i>=4&&i<8?glass:paint)
      for (const end of [-l,l]) b.tri([0,0,end],at(a,end),at(t,end),{color:m.color,kind:m.kind})
    }
    b.pop()
  })
  p.draw(240,b=>{
    b.push(x,y,z)
    for (const a of [pi/3,pi*2/3]) b.box(r*Math.cos(a),rise*Math.sin(a),0,.39,.35,d+.42,rib)
    b.box(0,rise,0,.45,.34,d+.6,rib)
    for (const offset of [-l,l]) {
      b.push(0,0,offset,offset<0?pi:0)
      arch(b,0,.68,.113,w*.64,rise*.78,bronze,glass,rise*.52,11)
      strip(b,-r*.95,.31,r*.95,.31,.134,.256,sill)
      b.pop()
    }
    b.pop()
  })
  const bays=Math.round(d/4), step=d/bays
  p.draw(125,b=>{
    b.push(x,y,z)
    for (const offset of [-l,l]) {
      b.push(0,0,offset,offset<0?pi:0)
      b.box(0,.12,0,w+.86,.35,.82,sill)
      for (let i=0;i<12;i++) {
        const a=i*pi/12, c=a+pi/12
        b.beam(at(a,.04),at(c,.04),.65,.41,stone)
      }
      b.pop()
    }
    for (let j=0;j<bays;j++) {
      const q=-l+step*j
      for (let i=0;i<12;i++) {
        const a=i*pi/12,t=a+pi/12
        b.beam(at(a,q,.05),at(t,q,.05),.21,.17,rib)
        if (i>=4&&i<8) {
          const hue=mix(0x536578,0xb3c2b0,((i*11+j*7)%17)/21)
          b.quad(at(a,q+.115,.052),at(a,q+step-.115,.052),at(t,q+step-.115,.052),at(t,q+.115,.052),
            (i*7+j*11)%13===0?amber:{color:hue,kind:'glass'})
        }
      }
    }
    b.pop()
  })
  p.draw(70,b=>{
    b.push(x,y,z)
    for (const offset of [-l,l]) {
      b.push(0,0,offset,offset<0?pi:0)
      for (let i=-5;i<=5;i++) {
        const h=(.26+.52*Math.sqrt(1-i*i/36))*rise
        panel(b,i*w*.051,.68+h*.5,.242,.095,h,bronze)
      }
      for (let i=0;i<7;i++) {
        const a=pi*i/6
        strip(b,0,.68+rise*.26,r*.64*Math.cos(a),.68+rise*(.26+.52*Math.sin(a)),.21,.095,gilt)
      }
      for (const a of [-1,1]) lantern(b,a*r*.74,1.72,.2,1.55)
      b.pop()
    }
    b.pop()
  })
}
