import { rng } from '../../batch.js'
import { bone, brass, bronze, deep, glaze, lamp, mix, panel, paving, sides } from './parcel.js'

const scale = {kind:'iron', color:0x636571}
const tar = {kind:'tar', color:0x44394b}
const seam = {kind:'zinc', color:0x91998d}
const rust = {kind:'iron', color:0x8a4f44}

// A brick taper with corbelled courses, a dark flue and an iron ladder.
// The rungs follow the batter of the wall all the way up the shaft.
export function chimney(p,x,base,z,h,r) {
  const point = t => [x,base+t,z]
  const radius = t => r*(1-.36*t/h)
  const body = {kind:'brick',color:[0x883f39,0x753f45,0xa45c47][(p.n+1)%3]}
  for (let i=0; i<2; ++i) {
    const y=(i+.5)*h/2, size=radius(y)
    p.solid(x,base+y,z,size*2,h/2,size*2,{r:size})
  }
  p.draw(Infinity,b=>{
    b.rod(point(0),point(h),r,body,14,radius(h),false)
    b.rod(point(h-.24),point(h-.13),radius(h)*.99,tar,14)
  })
  p.draw(240,b=>{
    for (const [t,len,k,m] of [[h-3,1.1,.055,bone],[h-1.3,.38,.12,rust],[h-.87,.85,.22,body]]) {
      b.rod(point(t),point(t+len),radius(t)+k,m,14,radius(t+len)+k,false)
    }
  })
  p.draw(125,b=>{
    for (const [t,len,k,m] of [[0,1.45,.25,body],[1.46,.22,.32,bone],[h-1.45,.15,.16,deep],
      [h-.95,.17,.26,bone],[h-.31,.35,.31,tar]]) {
      b.rod(point(t),point(t+len),radius(t)+k,m,14,radius(t+len)+k,t===0||t===h-.31)
    }
    for (let t=4; t<h-4; t+=4.7) b.rod(point(t),point(t+.18),radius(t)+.08,deep,14,radius(t)+.08,false)
    for (const s of sides) {
      b.beam([x+s*.29,base+.3,z+r+.32],[x+s*.29,base+h+1,z+radius(h)+.32],.065,.068,rust)
    }
    // The aperture is slightly off centre in the replacement cap.
    b.rod([x+.06,base+h+.04,z],[x+.06,base+h+.105,z],radius(h)*.81,0x271828,16)
  })
  p.draw(70,b=>{
    for (let t=.44; t<h+.85; t+=.42) {
      panel(b,x,base+t,z+radius(t)+.32,.59,.053,scale)
    }
    for (let t=3.9; t<h-2; t+=4.7) {
      for (const s of sides) b.box(x+s*.28,base+t,z+radius(t)+.11,.064,.095,.47,deep)
    }
    b.rod([x-.1,base+h,z-radius(h)],[x-.1,base+h+1.75,z-radius(h)],.052,seam,5)
    b.rod([x-.1,base+h+1.75,z-radius(h)],[x-.1,base+h+1.98,z-radius(h)],.106,
      {kind:'light',color:0xff352b,glow:-2},6)
    const r0=radius(h)
    for(let j=0;j<14;j++){
      const a=(j+.5)*Math.PI/7
      b.push(x+Math.sin(a)*(r0+.23),base+h-.62,z+Math.cos(a)*(r0+.23),a)
      b.box(0,0,0,.18,.43,.18,body)
      b.pop()
    }
  })
}

// The head house beside a boiler stack. Intake grilles on three sides,
// clerestory over the door, repair patches on the tar and the flue below.
export function vent(p,m) {
  const {x,z,top:y}=m, w=Math.min(8,m.w*.32), d=4.1
  p.solid(x,y+1.6,z,w,3.2,d)
  p.draw(Infinity,b=>b.box(x,y+1.6,z,w,3.2,d,{kind:'brick',color:mix(m.color,0x342530,.2)}))
  p.draw(125,b=>{
    b.push(x,y,z)
    paving(b,0,.07,0,w+2,d+1.62,tar)
    b.box(0,3.18,0,w+.34,.25,d+.36,deep)
    b.box(0,3.33,0,w+.2,.09,d+.2,scale)
    for(const s of sides){
      b.push(s*w/2,0,0,s*Math.PI/2)
      panel(b,0,1.85,.078,d-1,1.75,deep)
      for(let j=0;j<7;j++) b.box(0,1.17+j*.22,.18,d-1.18,.085,.23,scale)
      b.pop()
    }
    b.push(0,0,d/2)
    panel(b,.35,1.29,.08,1.61,2.57,bone)
    panel(b,.35,1.19,.145,1.37,2.39,deep)
    panel(b,.35,1.15,.182,1.19,2.29,glaze)
    panel(b,.35,1.8,.204,.94,.41,{kind:'glass',color:0xd08d57,glow:-.86})
    b.box(.35,2.68,.47,1.9,.14,1,deep)
    b.box(1.45,2.17,.18,.25,.12,.32,lamp)
    b.pop()
    b.pop()
  })
  p.draw(70,b=>{
    b.push(x,y,z+d/2)
    b.box(.81,1.01,.22,.07,.22,.07,brass)
    for(let j=0;j<6;j++) b.box(.01+j*.14,1.8,.225,.025,.45,.028,deep)
    b.box(-1.64,1.46,.14,.5,.81,.24,scale)
    for(const j of [0,.17]) {
      b.rod([-1.75+j,.1,.1],[-1.75+j,1.1,.1],.045,rust,5)
    }
    for(let j=0;j<3;j++) b.box(-1.64,1.54+j*.047,.272,.25,.022,.022,deep)
    b.pop()
  })
}

function inset(m, point, factor) {
  const [x,z]=point
  return [m.x+(x-m.x)*factor,m.z+(z-m.z)*factor]
}

function hipSupport(p,m,h,cap) {
  const {x,z,w,d,top:y,cut}=m
  const pitch=1-cap, lip=.11
  if(cut) {
    // Three intersecting plates leave the service terrace corners clipped.
    for(const [u,v] of [[0,1.5],[1.5,0],[.83,.83]])
      p.solid(x,y+(h+lip)*.5,z,(w-u*cut)*cap-.62,h+lip,(d-v*cut)*cap-.62)
  } else {
    // Fine courses support the four triangular ends outside the long
    // pitches. Keep every rise below a walking step, even at the hips.
    const n=Math.ceil(h/.23)
    for(let i=1;i<=n;i++){
      const scale=1-pitch*(i-.5)/n
      p.solid(x,y+h*(i-.5)/n,z,w*scale-.636,h/n,d*scale-.636)
    }
  }
  for(const f of m.faces) {
    const nx=f.nx,nz=f.nz
    const reach=(f.x-x)*nx+(f.z-z)*nz
    const u=f.x-x-reach*nx, v=f.z-z-reach*nz
    // On a chamfer the centre of each course also moves along the
    // eave. Nested slopes follow that taper without a stair at the seam.
    const n=cut ? (f.width<cut*2?3:7) : 1
    for(let i=1;i<=n;i++) {
      const run=pitch*reach*i/n, rise=h*i/n
      const scale=cut ? 1-pitch*(i-.36)/n : cap
      const width=f.width*scale-(cut ? .08 : .7)
      p.solid(f.x-nx*run*.5+u*(scale-1),y+lip*.5,f.z-nz*run*.5+v*(scale-1),
        width,rise+lip,run,{yaw:f.yaw,slope:-h/(pitch*reach)})
    }
  }
}

// Weathered folded copper roofs. The top is a flat walkable service
// terrace. Small zinc dormers cut across the standing seams below.
export function hip(p,m,h) {
  const {x,z,top:y,points}=m
  const warm=m.type==='arc'&&m.seed%2===1
  const cap=.54, metal={kind:'iron',color:warm?0xb06342:[0x336e69,0x3c8179,0x395171,0x285461][m.seed%4]}
  const diamond={kind:'zinc',color:warm?0x894246:0x284757}
  const head={kind:'iron',color:warm?0x615057:0x2d4149}
  const pitch = 1-cap
  hipSupport(p,m,h,cap)
  p.draw(Infinity,b=>{
    for(let j=0;j<points.length;j++) {
      const u=points[j],v=points[(j+1)%points.length]
      const [a,c]=inset(m,u,cap),[e,g]=inset(m,v,cap)
      b.quad([u[0],y,u[1]],[v[0],y,v[1]],[e,y+h,g],[a,y+h,c],
        m.cut&&m.faces[j].width<m.cut*2?diamond:metal)
      const q0=[a,y+h,c], q1=[e,y+h,g]
      const raised=(u,v)=>[x+(u-x)*.79,y+h+.278,z+(v-z)*.79]
      const k=raised(a,c),l=raised(e,g)
      b.quad(q0,q1,l,k,warm?bronze:brass)
      b.tri([x,y+h+.061,z],k,l,head)
    }
  })
  p.draw(240,b=>{
    for(let j=0;j<points.length;j++) {
      const u=points[j],[a,c]=inset(m,u,cap)
      b.beam([u[0],y,u[1]],[a,y+h+.09,c],.18,.22,bronze)
    }
  })
  p.draw(125,b=>{
    const rand=rng(m.seed)
    for(let j=0;j<points.length;j++){
      const u=points[j],v=points[(j+1)%points.length]
      const [a,c]=inset(m,u,cap),[e,g]=inset(m,v,cap)
      b.beam([a,y+h,c],[e,y+h,g],.26,.33,seam)
      const n=Math.round(Math.hypot(u[0]-v[0],u[1]-v[1])/1.27)
      for(let i=1;i<n;i++) {
        const t=i/n
        const x0=u[0]*(1-t)+v[0]*t,z0=u[1]*(1-t)+v[1]*t
        const x1=a*(1-t)+e*t,z1=c*(1-t)+g*t
        const shade={kind:'zinc',color:mix(metal.color,0xc7bdaa,.13+rand()*.17)}
        b.quad([x0,y,z0],[x1,y+h,z1],[x1,y+h+.15,z1],[x0,y+.15,z0],shade)
      }
    }
    for (const f of m.faces) {
      if(f.width<13)continue
      const depth = Math.abs(f.nx*(f.x-x) + f.nz*(f.z-z))*pitch
      const n=Math.floor(f.width/8)
      for(let i=0; i<n; i++) {
        b.push(f.x,0,f.z,f.yaw)
        b.push((i-(n-1)*.5)*5.3,y+h*.2,-depth*.2)
        b.box(0,.99,-1.6,1.86,2.13,3.2,metal)
        panel(b,0,1.08,.09,1.42,1.74,bone)
        panel(b,0,1.06,.17,1.18,1.51,deep)
        for (const s of sides) {
          panel(b,s*.276,1.05,.23,.48,1.32,rand()>.77 ?
            {kind:'glass',color:0xfbb373,glow:-1.06} : {kind:'glass',color:0x66768c})
          b.quad([s*1.15,2.07,.22],[0,2.63,.22],[0,2.63,-3.2],[s*1.15,2.07,-3.2],deep)
        }
        b.tri([-1.05,2.02,.04],[1.05,2.02,.04],[0,2.64,.04],bronze)
        b.box(0,.17,.12,1.68,.17,.42,brass)
        b.pop()
        b.pop()
      }
    }
  })
}

// Rows of north-light glazing. The repeated slope is interrupted by
// warm rooms, tar repairs and little ridge vents.
export function northlights(p,m,count) {
  const {x,w,d,top:y}=m
  const step=(d-2)/count, depth=step*.78, h=Math.min(2.77,step*.3)
  const span=w-2.35, l=x-span/2, r=x+span/2, z0=m.z-d/2+1
  const panes=Math.round(span/2.4)
  const scale={kind:'iron',color:[0x526671,0x3f7376,0x73525b,0x586275][m.seed%4]}
  const hatch={kind:'glass',color:mix(scale.color,0xdab18e,.61),glow:-.19}
  const profile=(j,run)=>z0+j*step+run
  // Both planes meet at the ridge cap and sink into the flat deck.
  const cap=.105
  for(let j=0;j<count;j++) {
    p.solid(x,y+cap*.5,profile(j,depth*.5),span,h+cap,depth,{slope:h/depth})
    p.solid(x,y+cap*.5,profile(j,(step+depth)*.5),span,h+cap,step-depth,{slope:-h/(step-depth)})
  }
  p.draw(Infinity,b=>{
    for(let j=0;j<count;j++) {
      const a=profile(j,0),c=profile(j,depth),e=profile(j,step)
      b.quad([l,y,a],[r,y,a],[r,y+h,c],[l,y+h,c],scale)
      b.quad([l,y+h,c],[r,y+h,c],[r,y,e],[l,y,e],{kind:'glass',color:0x88a3ac,glow:-.18})
      for(const s of sides){
        const x0=x+span*(s*.207-.137),x1=x0+span*.274
        b.quad([x0,y+h*.35+.062,a+depth*.35],[x1,y+h*.35+.062,a+depth*.35],
          [x1,y+h*.84+.062,a+depth*.84],[x0,y+h*.84+.062,a+depth*.84],hatch)
      }
      for (const edge of [l,r]) b.tri([edge,y,a],[edge,y+h,c],[edge,y,e],{kind:'brick',color:m.color})
    }
  })
  p.draw(125,b=>{
    const rand=rng(m.seed)
    for(let j=0;j<count;j++){
      const a=profile(j,0),c=profile(j,depth),e=profile(j,step)
      b.box(x,y+h,c,span+.19,.23,.32,deep)
      b.box(x,y+.12,e-.03,span,.24,.29,tar)
      const t=span/panes
      for(let i=0;i<=panes;i++){
        const v=l+t*i
        b.beam([v,y+.12,e],[v,y+h+.02,c+.07],.117,.174,deep)
        b.quad([v,y,a],[v,y+h,c],[v,y+h+.11,c],[v,y+.11,a],seam)
        if(i<panes && rand()<.47){
          const g=rand(), lit=g<.48
          const style = lit ? {kind:'glass',color:0xf9be74,glow:-.78} :
            {kind:'glass',color:g<.77 ? 0x6c7795 : 0x576e72,glow:-.21}
          b.quad([v,y+h,c+.083],[v+t,y+h,c+.083],[v+t,y,e+.083],[v,y,e+.083],style)
        }
      }
    }
  })
  p.draw(70,b=>{
    const rand=rng(m.seed+1)
    for(let j=0;j<count;j++){
      const a=profile(j,0),c=profile(j,depth),e=profile(j,step)
      b.box(x,y+h*.55,c*.55+e*.45+.074,span,.06,.118,deep)
      b.box(x,y+h+.11,c+.07,span,.048,.12,bronze)
      for(let i=0;i<4;i++) {
        const v=l+rand()*(span-1.5), t=rand()*.6, u=t+rand()*.17+.08
        b.quad([v,y+t*h+.034,a+t*depth],[v+1.23,y+t*h+.034,a+t*depth],
          [v+1.18,y+u*h+.034,a+u*depth],[v,y+u*h+.034,a+u*depth],tar)
      }
      if (j%2===0) {
        const v=l+rand()*(span-2.6)+1.3
        b.box(v,y+h*.93,c-.78,1.27,h*.44,1.03,scale)
        b.box(v,y+h*1.15,c-.78,1.4,.12,1.18,seam)
        for(let i=0;i<4;i++) panel(b,v,y+h*1.09-i*.091,c-.235,.98,.041,deep)
      }
    }
  })
}
