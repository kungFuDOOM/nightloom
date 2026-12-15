import { rng } from '../../batch.js'
import { bays } from '../fronts.js'
import { boilerRoom } from './industry.js'
import { amber, bronze, copper, glass, hip, iron, mix, pad, panel, rib, seam, shade, sill, slate, stone, strip } from './masonry.js'

const pitch = { color: 0x49414c, kind:'tar' }
const washed = { color: 0x65535b, kind:'iron' }
const patina = { color: 0x365e66, kind:'iron' }
const moon = { color: 0x70939a, kind:'glass' }

// Each dormer projects from the sloping skin. The side cheeks are wedges
// running into the pitch, the glazed sash sits behind the pediment.
function dormer(b,x,y,paint,lit,open,round) {
  const a=x-.82, d=x+.82, c=y+1.79, h=y+2.25
  b.quad([a,y,0],[d,y,0],[d,c,0],[a,c,0],stone)
  for (const u of [a,d]) b.tri([u,y,0],[u,c,0],[u,c,-1.34],paint)
  panel(b,x,y+.9,.052,1.31,1.62,iron)
  panel(b,x,y+.9,.08,1.13,1.43,lit ? amber : glass)
  panel(b,x,y+.9,.102,.07,1.5,iron)
  panel(b,x,y+(open?.68:1.15),.106,1.14,open?.21:.072,iron)
  if (open) panel(b,x,y+.35,.125,1.12,.44,iron)
  b.box(x,y-.02,-.12,1.91,.16,.64,shade)
  b.box(x,y+.048,-.08,1.96,.09,.65,sill)
  if (!round) {
    b.tri([a,c,0],[d,c,0],[x,h,0],sill)
    b.tri([a+.18,c+.04,.045],[d-.18,c+.04,.045],[x,h-.105,.045],shade)
    for (const sign of [-1,1]) {
      const u=x+.99*sign
      b.quad([u,c-.04,.13],[x,h+.04,.13],[x,h+.04,-1.54],[u,c-.04,-1.54],paint)
      strip(b,u,c-.04,x,h+.04,.14,.092,bronze)
    }
  } else {
    b.box(x,c-.04,-.54,1.98,.15,1.44,paint)
    b.box(x,c+.065,-.46,1.8,.08,1.3,bronze)
  }
}

function chimney(p, x, y, z, h, paint, seed) {
  p.solid(x,y+h*.5,z,1.33,h,.88)
  p.draw(Infinity,b=>{
    b.box(x,y+h*.5,z,1.3,h,.86,paint)
    b.box(x,y+h-.18,z,1.55,.29,1.08,shade)
  })
  p.draw(125,b=>{
    b.box(x,y+.11,z,1.52,.22,1.05,iron)
    b.box(x,y+h-.48,z,1.42,.125,.95,stone)
    b.box(x,y+h,z,1.61,.125,1.15,stone)
    for (const i of [-1,1]) {
      const top=y+h+((i>0&&seed%2)?.5:.82)
      b.rod([x+.32*i,y+h,z],[x+.32*i,top,z],.233,washed,7,.185)
      b.rod([x+.32*i,top-.13,z],[x+.32*i,top+.04,z],.224,shade,7)
      b.rod([x+.32*i,top+.04,z],[x+.32*i,top+.075,z],.152,iron,7)
    }
  })
}

// A strip of pavement lights over a stairwell on the walkable lead flat.
// Each light sits between narrow copper bars and stands a hand above the roof.
function roofLight(p,x,y,z,w,d,seed) {
  const wide=w>d, yaw=wide?0:Math.PI*.5
  const span=Math.max(w,d),cross=Math.min(w,d)
  const n=Math.min(7,Math.max(3,Math.round((span-4)/2.43)))
  const l=n*.739,r=Math.min(1.67,cross*.156)
  const X=wide?x:x+cross*.122, Z=wide?z-cross*.122:z
  p.draw(Infinity,b=>{
    b.push(X,y,Z,yaw)
    b.box(0,.093,0,l*2+.46,.296,r*2+.41,iron)
    for (const side of [-1,1]) {
      b.quad([-l,.241,r*side],[l,.241,r*side],[l,.407,0],[-l,.407,0],side===1?moon:glass)
      b.tri([l*side,.241,-r],[l*side,.241,r],[l*side,.407,0],patina)
    }
    b.pop()
  })
  p.draw(220,b=>{
    b.push(X,y,Z,yaw)
    for (let i=0;i<=n;i++) {
      const u=l*(i*2/n-1)
      for (const t of [-1,1]) b.quad([u-.091,.292,t*r],[u+.091,.292,t*r],
        [u+.091,.477,0],[u-.091,.477,0],rib)
    }
    pad(b,0,.492,0,2*l+.32,.17,bronze)
    b.pop()
  })
  p.draw(112,b=>{
    b.push(X,y,Z,yaw)
    const random=rng(seed+601)
    b.box(0,.438,0,2*l+.31,.114,.148,bronze)
    for (const t of [-1,1]) {
      b.box(0,.25,t*(r+.046),2*l+.41,.139,.223,patina)
      for (let i=0;i<n;i++) {
        const u=l*(2*i/n-1)+.106,v=u+2*l/n-.212
        const tone=random()
        const color=mix(0x36505b,0x89c2cc,tone)
        b.quad([u,.274,t*r],[v,.274,t*r],[v,.439,0],[u,.439,0],tone>.885?amber:{color,kind:'glass'})
      }
    }
    b.pop()
  })
}

// A playable lead flat at the centre of a steep, broken-pitch slate roof.
// All these pavilions have square corners and parallel, level eaves.
export function mansard(p,m,color=slate,height=5.35) {
  const {x,z,w,d,top:y,seed}=m
  m.roof=false
  m.ledge=false
  m.lip=0
  const setback=Math.min(w*.19,d*.19,4.25)
  const ankle=height*.13, shoulder=height*.83
  const inset=setback*.22, upper=setback*.74
  const metal = color===copper ? rib : color===slate ? washed : bronze
  const tw=w-2*setback, td=d-2*setback
  const cap=y+height
  // The first row of slates extends slightly beyond the masonry below.
  const foot=inset-.4
  p.solid(x,y+ankle*.5,z,w-foot,ankle,d-foot)
  if ((shoulder-ankle)/(upper-inset)<1.76) {
    // A broad hip has a long walkable central panel. Shorter strips taper
    // the corners inwards, keeping the grade continuous along every seam.
    function panels(a,c,low,high,count) {
      const run=(c-a)/count
      for (let i=0;i<count;i++) {
        const from=low+(high-low)*i/count, to=low+(high-low)*(i+1)/count
        const offset=a+run*(i+.5), trim=2*(a+run*(i+.39))
        for (const sign of [-1,1]) {
          const slope=-sign*(to-from)/run
          p.solid(x,y+from*.5,z+sign*(d*.5-offset),w-trim,to,run,{slope})
          p.solid(x+sign*(w*.5-offset),y+from*.5,z,d-trim,to,run,{yaw:Math.PI*.5,slope})
        }
      }
    }
    panels(inset,upper,ankle,shoulder,2)
    panels(upper,setback,shoulder,height,1)
    p.solid(x,y+(height+.08)*.5,z,tw-.45,height+.08,td-.45)
  } else {
    const steps=Math.ceil((shoulder-ankle)/1.29)
    for (let i=0;i<steps;i++) {
      const t=(i+.5)/steps, trim=2*(inset+(upper-inset)*t)
      p.solid(x,y+ankle+t*(shoulder-ankle),z,w-trim,(shoulder-ankle)/steps,d-trim)
    }
    p.solid(x,y+(shoulder+height+.09)*.5,z,w-upper-setback,height+.09-shoulder,d-upper-setback)
  }
  p.draw(Infinity,b=>{
    b.box(x,y-.09,z,w+.86,.42,d+.86,stone)
    hip(b,x,y+.12,z,w+.8,d+.8,ankle-.12,w-2*inset,d-2*inset,color)
    hip(b,x,y+ankle,z,w-2*inset,d-2*inset,shoulder-ankle,w-2*upper,d-2*upper,color)
    hip(b,x,y+shoulder,z,w-2*upper,d-2*upper,height-shoulder,tw,td,color)
    pad(b,x,cap,z,tw,td,pitch)
  })
  p.draw(285,b=>{
    b.box(x,y-.35,z,w+.74,.21,d+.74,shade)
    b.box(x,cap-.03,z,tw+.44,.26,td+.44,metal)
    pad(b,x,cap+.17,z,tw-.4,td-.4,pitch)
    b.box(x,y+shoulder,z,w-2*upper+.53,.21,d-2*upper+.53,metal)
    for (const f of m.faces) {
      const count=Math.max(3,Math.round((f.width-2*inset)/3.51))
      b.push(f.x,0,f.z,f.yaw)
      for (let i=1;i<count;i++) {
        const t=i/count-.5
        seam(b,t*(f.width-2*inset),y+ankle,-inset,t*(f.width-2*upper),y+shoulder,-upper,
          .346,color===slate?0x7d8791:rib,iron)
      }
      b.pop()
    }
  })
  p.draw(125,b=>{
    const random=rng(seed)
    b.box(x,y-.23,z,w+1,.09,d+1,sill)
    for (const f of m.faces) {
      const {x0,w:step,cols} = bays(f)
      const u=f.width*.5
      b.push(f.x,0,f.z,f.yaw)
      // Folded corner and standing seams. Thin enough to recede between
      // the lower dormer windows, bright points at the soldered joints.
      b.beam([u+.3,y+.16,.33],[u-upper,y+shoulder,-upper],.11,.125,metal)
      for (let i=0;i<=cols*2;i++) {
        const l = (i/cols-1)*(u-inset)
        const r = (i/cols-1)*(u-upper)
        const paint = random()<.55 ? metal : iron
        b.quad([l-.025,y+ankle,-inset+.05],[l+.025,y+ankle,-inset+.05],
          [r+.025,y+shoulder,-upper+.05],[r-.025,y+shoulder,-upper+.05],paint)
      }
      const stride = cols>8 ? 2 : 1
      const end = Math.max(1,Math.floor(cols*.08))
      for (let i=end;i<cols-end;i+=stride) {
        const center=x0+i*step
        if (Math.abs(center)+1.05 > u-upper) continue
        b.push(0,y+ankle,-inset+.195)
        dormer(b,center,0,color,random()<.24,random()<.18,seed%3===0)
        b.pop()
      }
      b.pop()
    }
  })
  p.draw(65,b=>{
    const random=rng(seed+910)
    for (const f of m.faces) {
      const u = f.width*.5
      b.push(f.x,0,f.z,f.yaw)
      // Sun-bleached patch slates and remade flashing, sparse on the
      // shadow side. Their narrow lower edges pick up the sky.
      for (let i=0;i<Math.ceil(u*1.8);i++) {
        const t=Math.floor(random()*8)/10
        const a=ankle+t*(shoulder-ankle), c=a+.077*(shoulder-ankle)
        const l=(u-upper-.52)*(random()*2-1), r=l+.2+random()*.45
        const z0=-inset-t*(upper-inset)+.022, z1=z0-.077*(upper-inset)
        const paint={color:mix(color.color,random()<.65?0x223447:0xc7cdc0,.22),kind:'iron'}
        b.quad([l,y+a,z0],[r,y+a,z0],[r,y+c,z1],[l,y+c,z1],paint)
      }
      for (let q=-u+1;q<u;q+=2.15) panel(b,q,y-.11,.445,.063,.31,shade)
      b.pop()
    }
  })
  const chimneyColor={color:mix(m.color,0x753f44,.53),kind:'brick'}
  roofLight(p,x,cap,z,tw,td,seed)
  chimney(p,x-tw*.5+1.22,cap+.1,z-td*.5+1.27,1.95,chimneyColor,seed)
  if (tw>14 || td>16) chimney(p,x+tw*.5-1.19,cap+.1,z+td*.5-1.44,2.45,chimneyColor,seed+1)
}

// North-light bays. The steep face is glazed. Sawtooth ends remain visible
// above the loading doors, with varied glass and trusses in the long bays.
export function northLights(p,m,n=3,high=3.75) {
  m.roof=false
  const {x,w,d,top:y,seed}=m
  const pitch=(w-1.3)/n
  const a=m.z-d*.5+.68, c=m.z+d*.5-.68-boilerRoom(p,m)
  const z=(a+c)*.5
  const count=Math.round((c-a)/2.36), step=(c-a)/count
  for (let i=0;i<n;i++) {
    const r=x-w*.5+.65+pitch*(i+1),run=pitch-.88,peak=r-.88
    // One continuous walking surface up to the ridge. Treat the steep
    // glazing beyond it as a wall at the mid-depth of the pane.
    p.solid(peak-run*.5,y,z,c-a,high,run,{yaw:Math.PI*.5,slope:high/run})
    // Set the top just behind the cap. A foot already touching the lip
    // can finish the climb before its centre has reached the ridge.
    p.solid(peak+.22,y+(high-.06)*.5,z,.44,high-.06,c-a)
  }
  p.draw(Infinity,b=>{
    for (let i=0;i<n;i++) {
      const r=x-w*.5+.65+pitch*(i+1), l=r-pitch, peak=r-.88
      b.quad([l,y,a],[l,y,c],[peak,y+high,c],[peak,y+high,a],i%2===0?patina:slate)
      b.quad([r,y,c],[r,y,a],[peak,y+high,a],[peak,y+high,c],glass)
      for (const s of [a,c]) b.tri([l,y,s],[r,y,s],[peak,y+high,s],{kind:'brick',color:m.color})
    }
  })
  p.draw(290,b=>{
    for (let i=0;i<n;i++) {
      const r=x-w*.5+.65+pitch*(i+1)
      const q=r-.9
      for (const side of [-1,1]) {
        b.quad([q+.32*side,y+high-.128,a-.135],[q,y+high+.23,a-.135],
          [q,y+high+.23,c+.135],[q+.32*side,y+high-.128,c+.135],side===1?rib:patina)
      }
      const l=r-pitch
      for (const h of [-1,1]) {
        const v=h<0?a-.04:c+.04
        b.quad([l,y,v],[r,y,v],[r,y+.17,v],[l,y+.17,v],stone)
        b.quad([l,y,v],[r-.88,y+high,v],[r-.88,y+high+.17,v],[l,y+.17,v],stone)
      }
      b.push(l,y,a,-Math.PI*.5)
      for (let j=0;j<4;j++) {
        const q=(c-a)*(.085+.277*j)
        seam(b,q,0,0,q,high,.88-pitch,.382,rib,iron)
      }
      b.pop()
    }
  })
  p.draw(220,b=>{
    for (let i=0;i<n;i++) {
      const u=x-w*.5+.65+pitch*(i+.708)
      for (const side of [-1,1]) {
        const q=side<0?a-.11:c+.11
        panel(b,u,y+high*.354,q,pitch*.284,high*.242,iron)
        panel(b,u,y+high*.354,q+.057*side,pitch*.228,high*.156,(i+seed)%4===0?amber:moon)
        panel(b,u,y+high*.215,q+.069*side,pitch*.331,.168,stone)
      }
    }
  })
  p.draw(125,b=>{
    const random=rng(seed)
    const worn={kind:'iron',color:mix(m.color,0x46546a,.73)}
    for (let i=0;i<n;i++) {
      const r=x-w*.5+.65+pitch*(i+1), l=r-pitch, peak=r-.88
      for (const s of [a,c]) {
        b.beam([l,y,s],[peak,y+high,s],.17,.24,worn)
        b.beam([r,y,s],[peak,y+high,s],.27,.31,sill)
      }
      for (let j=0;j<count;j++) {
        const q=a+step*j, v=q+step
        const paint=random()<.14 ? amber : {kind:'glass',color:mix(0x32515e,0x9ba9b5,random()*.75)}
        b.quad([r+.054,y,q+.08],[peak+.054,y+high,q+.08],[peak+.054,y+high,v-.08],[r+.054,y,v-.08],paint)
        b.beam([r+.03,y,q],[peak+.03,y+high,q],.09,.16,iron)
        b.quad([l,y+.05,q],[l,y+.05,q+.064],[peak,y+high+.05,q+.064],[peak,y+high+.05,q],worn)
      }
      b.box(r-.39,y+high*.5,z,.14,.11,c-a+.31,iron)
    }
  })
}
