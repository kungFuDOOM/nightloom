import { route } from '../route.js'
import { rng } from '../../batch.js'

const iron = (color,ao=1)=>({kind:'iron',color,ao})
const web = iron(0x3c4559), girder = iron(0x435265), paint = iron(0x516578)
const dark = iron(0x28293d,.8), rust = iron(0x824d48), rim = iron(0x8c7990)
const sides = [-1,1], print = iron(0xffffff)
const bays=width=>Math.round(width/4.21)
const archY=u=>-8.501-4.5*u*u-.68*u**6

function elevation(b,a,c,y0,y1,z,style,uv) {
  b.quad([a,y0,z],[c,y0,z],[c,y1,z],[a,y1,z],style,uv)
}

function splitUV(uv,i) {
  const mid=(uv[0][0]+uv[1][0])*.5
  return uv.map(([u,v],j)=>[(j===0||j===3)===Boolean(i)?mid:u,v])
}

function plates(b,p,atlas,a,c,divisions,near,block) {
  const pitch=(c-a)/divisions, z=6.135
  const random=rng((a+block*82)*1209)
  if (b) elevation(b,a,c,-6.925,-5.835,z-.073,iron(0x303043))
  for(let i=0;i<divisions;i++) {
    const left=a+i*pitch, right=left+pitch
    if (p) {
      const hero=block===0
      let panel=Math.floor(random()*12)
      if (panel===8) panel=5
      if (i===0 && a===-14) panel=block%2===0?8:16
      if (hero) {
        if (a===-14&&i===2) panel=12
        if (a===-14&&i===5) panel=13
        if (a===3&&i===3) panel=14
        if (a===3&&i===8) panel=15
        if (a===21&&i===6) panel=17
      } else if(random()<.12) panel=12+Math.floor(random()*6)
      const mural=hero && a===21 && (i===1||i===2)
      const uv=mural ? splitUV(atlas.mural,i-1) : atlas.panels[panel]
      elevation(p,left,right,-6.925,-5.835,z,print,uv)
      elevation(p,left,right,-8.403,-8.14,z+.07,{...print,ao:.89},atlas.lattice)
    }
    if(!b) continue
    if (near) {
      // Blade stiffeners project beyond the web. These and the flange
      // lips give the steel its alternating bright and dark verticals.
      const outside=z+.113
      const tint=i%5===3?iron(0x6d6067):paint
      elevation(b,left-.032,left+.032,-6.928,-5.82,outside,tint)
      for(const dx of [-.032,.032]) {
        const u=left+dx
        b.quad([u,-6.928,z],[u,-6.928,outside],[u,-5.82,outside],[u,-5.82,z],dx<0?web:tint)
      }
      elevation(b,left-.068,left+.068,-6.93,-6.71,outside+.018,web)
      elevation(b,left-.068,left+.068,-6.71,-6.684,outside+.018,rim)
      if(i%3===0) {
        b.box(left,-5.866,z+.105,.195,.1,.11,rust)
        b.box(left,-5.822,z+.105,.21,.036,.106,rim)
      }
    } else {
      elevation(b,left-.047,left+.047,-6.946,-5.85,z+.05,web)
    }
  }
}

function join(b,x,y,z,up,velvet,side) {
  const h=up ? .275 : -.275
  b.quad([x-.335,y,z],[x+.335,y,z],[x+.149,y+h,z],[x-.149,y+h,z],velvet?web:paint)
  for(const dx of [-.145,.145]) {
    b.tri([x+dx-.036,y+h*.45,z+.013*side],[x+dx+.031,y+h*.45,z+.013*side],[x+dx,y+h*.45+.063,z+.013*side],rim)
  }
}

function truss(b,p,atlas,a,c,near,block) {
  const w=c-a, x=(a+c)*.5
  const divisions=2*bays(w), pitch=w/divisions
  for(const side of sides) {
    const z=side*6.052
    if (side<0) {
      b?.push(a+c,0,0,Math.PI)
      p?.push(a+c,0,0,Math.PI)
    }
    plates(b,p,atlas,a,c,divisions,near,side===1?block:block+19)
    if (side<0) {
      b?.pop()
      p?.pop()
    }
    if(!b) continue
    b.box(x,-5.816,z,w,.088,.445,paint)
    b.box(x,-6.945,z,w,.085,.472,web)
    b.box(x,-6.948,z+side*.223,w,.039,.053,iron(0x735363))
    b.box(x,-8.115,z,w,.105,.532,girder)
    b.box(x,-8.26,z,w,.24,.25,dark)
    b.box(x,-8.432,z,w,.083,.504,paint)
    if (near) {
      elevation(b,a,c,-8.129,-8.106,z+.27*side,rim)
      elevation(b,a,c,-5.795,-5.766,z+.228*side,iron(0x9c858a))
      // Cable carrier along the lip of the lower chord.
      b.box(x,-8.34,z+.28*side,w,.047,.05,dark)
    }
    for(let i=0;i<divisions;i++) {
      const x0=a+i*pitch, x1=x0+pitch
      const y0=i%2===0?-8.085:-6.923
      const y1=i%2===0?-6.923:-8.085
      const shade=i%3===0?iron(0x49465b):girder
      if (near) {
        b.beam([x0,y0,z],[x1,y1,z],.202,.158,shade)
        // Short returns on the flanges and pairs of bolts at the nodes.
        b.beam([x0,y0+.057,z],[x1,y1+.057,z],.266,.053,i%4===1?iron(0x754c4d):paint)
        join(b,x0,y0,z+.167*side,i%2===0,i%3===0,side)
        if(i%2===0) {
          b.box(x0,-7.52,z-.04,.16,1.17,.171,web)
          b.box(x0,-7.51,z+.05*side,.234,1.16,.07,iron(0x43445a))
        }
      } else {
        b.quad([x0,y0-.1,z],[x1,y1-.1,z],[x1,y1+.1,z],[x0,y0+.1,z],shade)
      }
    }
  }
  if(!b) return
  for(let i=0;i<divisions;i+=2) {
    const k=a+i*pitch
    b.box(k,-6.694,0,.23,.518,12.18,web)
    b.box(k,-6.917,0,.465,.094,12.19,dark)
    if(near) {
      for(const side of sides) {
        // Raking braces seen through the open timber deck.
        b.beam([k,-6.445,side*5.98],[k+pitch*2,-6.445,side*.08],.128,.089,dark)
      }
    }
  }
}

// Double line arch with a light open spandrel over each broad avenue.
function arch(b,a,c,side,near) {
  const n=near?20:12
  const z=side*6.044
  function point(i,dy=0,offset=0) {
    const t=i/n, u=2*t-1
    return [a+(c-a)*t,archY(u)+dy,z+offset]
  }
  for(let i=0;i<n;i++) {
    if(near) {
      b.beam(point(i),point(i+1),.435,.251,girder)
      b.beam(point(i,-.638),point(i+1,-.638),.393,.217,web)
      b.beam(point(i,.062,.127*side),point(i+1,.062,.127*side),.26,.063,paint)
      b.beam(point(i,-.653,.152*side),point(i+1,-.653,.152*side),.214,.074,paint)
      b.beam(point(i,i%2?-.59:-.063),point(i+1,i%2?-.063:-.59),.15,.107,paint)
    } else {
      b.quad(point(i,-.5),point(i+1,-.5),point(i+1,.1),point(i,.1),web)
    }
    if(i%2===0 && i!==0 && (i<n*.4||i>n*.6)) {
      const [x,y]=point(i)
      if(near)b.box(x,(y-8.38)*.5,z,.19,-8.34-y,.22,web)
      else elevation(b,x-.1,x+.1,y,-8.34,z,web)
      if(near) {
        const k=i<n*.5?i-2:i+2
        b.beam(point(k),[x,-8.41,z],.174,.151,girder)
      }
    }
  }
}

function pier(b,p,atlas,x,near) {
  if(p) for(const side of sides) {
    const z=6.1*side
    for (const d of sides) {
      const u=x+d*.684
      p.quad([u,-19.036,z+.579],[u,-19.036,z-.579],[u,-18.31,z-.579],[u,-18.31,z+.579],print,atlas.stripe)
      elevation(p,x-.602,x+.602,-19.021,-18.294,z+d*.663,print,atlas.stripe)
    }
  }
  if(!b) return
  b.box(x,-8.671,0,.776,.578,13.136,web)
  b.box(x,-8.965,0,1.021,.124,13.33,paint)
  b.box(x,-8.401,0,1.075,.149,13.32,girder)
  for(const side of sides) {
    const z=6.1*side
    b.box(x,-13.455,z,.59,9.742,.628,girder)
    b.box(x,-18.659,z,1.355,1.143,1.294,{kind:'stone',color:0x777178})
    b.box(x,-18.108,z,1.178,.21,1.128,iron(0x97543f))
    b.box(x,-9.156,z,1.148,.345,1.154,web)
    b.box(x,-9.392,z,.942,.179,1.063,girder)
    b.beam([x,-11.97,z],[x,-8.938,z-side*2.465],.396,.317,web)
    if(!near) continue
    // Built-up columns, with a heavier wrap and a reflector on the
    // concrete crash block where each flange meets the street.
    for (const dx of sides) {
      b.box(x+dx*.346,-13.651,z,.115,8.851,.987,paint)
      b.box(x+dx*.222,-13.656,z,.081,8.763,.664,web)
      b.beam([x+dx*.3,-10.624,z],[x+dx*2.12,-8.282,z],.24,.192,girder)
      b.beam([x+dx*.3,-10.204,z],[x+dx*1.29,-8.261,z],.26,.141,dark)
      b.box(x+dx*.354,-13.661,z+.503*side,.17,8.785,.035,iron(0x59556b))
      b.box(x+dx*.368,-17.675,z+.518*side,.173,.646,.04,rust)
    }
    for (const y of [-9.585,-13.77,-17.225,-17.901]) {
      b.box(x,y,z,.926,.173,1.08,web)
      b.box(x,y+.087,z,.939,.048,1.114,iron(0x736678))
    }
    for(let i=0;i<12;i++) {
      const y=-17.144+i*.62
      b.quad([x-.313,y,z+.353*side],[x+.319,y+.431,z+.353*side],[x+.319,y+.543,z+.353*side],[x-.313,y+.105,z+.353*side],web)
      b.quad([x+.313,y,z+.373*side],[x-.319,y+.431,z+.373*side],[x-.319,y+.543,z+.373*side],[x+.313,y+.105,z+.373*side],iron(0x536170))
    }
    for (const y of [-9.191,-8.583]) {
      const d=side*(y===-9.191 ? .584 : .575)
      elevation(b,x-.476,x+.476,y-.117,y+.117,z+d,paint)
      for(let j=-2;j<=2;j++) {
        const k=x+j*.173
        elevation(b,k-.041,k+.041,y-.045,y+.046,z+d+.02*side,dark)
        elevation(b,k-.033,k+.033,y-.004,y+.046,z+d+.026*side,rim)
      }
    }
  }
}

function distant(b,p,atlas,start,end,columns) {
  const length=end-start, x=(start+end)*.5
  b.box(x,-6.327,0,length,1.305,12.33,web)
  // Continue the rhythm of the ties beyond the last full crossbeam.
  const tiles=p ? Math.round(length/36) : 0
  for(let i=0;i<tiles;i++) {
    const a=start+length*i/tiles, c=start+length*(i+1)/tiles
    for(const side of sides) {
      const z=side*2.25, y=-5.652
      p.quad([a,y,z-1.36],[a,y,z+1.36],[c,y,z+1.36],[c,y,z-1.36],
        {color:0xffffff,kind:'wood'},atlas.ties)
    }
  }
  const grates=p ? Math.round(length/4.32) : 0
  for(let i=0;i<grates;i++) {
    const a=start+length*i/grates, c=start+length*(i+1)/grates
    for(const z of [-5.095,0,5.095]) {
      const d=z===0 ? .672 : 1.056, y=-5.512
      p.quad([a,y,z+d],[c,y,z+d],[c,y,z-d],[a,y,z-d],print,atlas.grate[z===0?1:0])
    }
  }
  for (const side of sides) {
    const z=6.08*side
    b.box(x,-4.667,z,length,.185,.094,paint)
    b.box(x,-5.063,z,length,.1,.085,web)
    b.box(x,-8.169,z,length,.381,.382,web)
    for(const offset of [1.5,3])
      b.box(x,-5.59,offset*side,length,.183,.151,rim)
    const n=2*Math.round(length/5.72), span=length/n
    for(let i=0;i<n;i++) {
      const a=start+span*i, c=a+span
      const h=i%2===0?-8.159:-6.887, k=i%2===0?-6.887:-8.159
      b.quad([a,h-.15,z],[c,k-.15,z],[c,k+.15,z],[a,h+.15,z],web)
      elevation(b,a,a+.118,-5.73,-4.65,z,web)
    }
  }
  for (const a of columns) {
    if (a<start||a>=end) continue
    b.box(a,-7.593,0,.644,2.203,13,web)
    for (const side of sides) b.box(a,-13.75,6.1*side,.881,11.133,.933,web)
  }
}

const piers=[-44,-14,3,21,38]
export function structure(b,p,atlas,near,block=0) {
  for(let i=0;i<piers.length-1;i++) {
    const a=piers[i], c=piers[i+1]
    truss(b,p,atlas,a,c,near,block)
    if (b && c-a>20) for(const side of sides) arch(b,a,c,side,near)
    pier(b,p,atlas,a,near)
  }
}

// From high above the avenue one can see beyond the last open span.
// Folded shed roofs hide the ends of the two services in that view.
function carriageShed(b, end, direction) {
  b.push(end,0,0,direction>0 ? Math.PI : 0)
  b.box(24,-5.55,0,48,1.09,14,web)
  b.box(24,-.04,0,48,.68,13.88,iron(0x575767))
  b.box(.24,-2.66,0,.39,4.96,13.94,dark)
  b.box(47.75,-.59,0,.48,.86,14.1,iron(0x67444d))
  for (const side of sides) {
    const z = side*6.68
    b.box(23.37,-2.61,z,46.75,4.86,.39,iron(0x534964))
    b.box(24,-4.77,side*5.26,48,.66,2.45,paint)
    b.box(47.45,-2.81,z,.35,4.77,.45,girder)
    for (let j=0;j<6;j++) {
      const x = j*7.78+.35
      b.quad([x,.33,0],[x,.33,z],[x+7.68,.33,z],[x+7.68,.33,0],iron(j%3?0x526076:0x5f6779))
      elevation(b,x-.12,x+.12,-4.58,.24,z+side*.328,web)
      b.quad([x+.15,.51,0],[x+.15,.51,z],[x+.47,.51,z],[x+.47,.51,0],paint)
      b.quad([x+.58,.53,z*.21],[x+.58,.53,z*.43],[x+7.04,.53,z*.43],[x+7.04,.53,z*.21],iron(0x39384c))
      elevation(b,x+.55,x+7.05,-2.97,-2.05,z+side*.27,iron(0x36334a))
    }
    b.box(24,.5,z*.92,47.65,.19,.28,rim)
    for(const offset of [1.2,3.41,5.06]) {
      b.box(47.98,-.72,side*offset,.14,.2,1.07,{kind:'light',color:0xffbc73,glow:1.13})
    }
  }
  b.box(47.72,-2.82,0,.36,4.84,.36,paint)
  b.pop()
}

// The rail line can run two kilometres into the haze. Beyond the
// last readable plate, thin strips preserve the rails and the truss
// silhouette. A folded pier reads from across and along the avenue.
export function skyline(b) {
  const a=-44,c=38
  function strip(y,z,w,style) {
    b.quad([a,y,z+w],[c,y,z+w],[c,y,z-w],[a,y,z-w],style)
  }
  b.box(-3,-6.327,0,82,1.305,12.33,web)
  strip(-5.512,0,.68,iron(0x726676))
  for(const x of piers.slice(0,-1)) {
    b.quad([x,-8.8,-6.5],[x,-8.8,6.5],[x,-6.82,6.5],[x,-6.82,-6.5],web)
    stripPier(x)
  }
  function stripPier(x) {
    for(const d of sides) {
      const z=d*6.1
      elevation(b,x-.44,x+.44,-19.2,-7.817,z,girder)
      b.quad([x,-19.2,z-.476],[x,-19.2,z+.476],[x,-7.817,z+.476],[x,-7.817,z-.476],web)
    }
  }
  for(const d of sides) {
    const z=6.08*d
    strip(-5.647,2.25*d,1.5,iron(0x3e303f,.86))
    strip(-5.512,5.1*d,1.047,iron(0x726676))
    for(const rail of [1.5,3])strip(-5.5,rail*d,.087,rim)
    elevation(b,a,c,-4.769,-4.574,z,paint)
    elevation(b,a,c,-5.113,-5.006,z,web)
    elevation(b,a,c,-8.359,-7.981,z,web)
    strip(-8.363,z,.19,web)
    for(let i=0;i<28;i++) {
      const x=a+i*82/28, y=x+82/28
      const h=i%2===0?-8.159:-6.887, k=i%2===0?-6.887:-8.159
      b.quad([x,h-.15,z],[y,k-.15,z],[y,k+.15,z],[x,h+.15,z],web)
      if(i%2===0)elevation(b,x,x+.153,-5.73,-4.65,z,web)
    }
    arch(b,-44,-14,d,false)
  }
}

export function horizon(b,p,atlas,layout) {
  const {first,last,left,right}=layout
  const start=82*first-44, end=82*last+38
  const columns=[]
  for(let k=first-5;k<=last+5;k++)
    for(const x of piers.slice(0,-1)) columns.push(x+82*k)
  p.push(0,0,-42)
  distant(b,p,atlas,left-10,start,columns)
  distant(b,p,atlas,end,right+10,columns)
  p.pop()
  carriageShed(b,left-10,-1)
  carriageShed(b,right+10,1)
}

export function obstacles(ctx) {
  const {first,last}=route(ctx.borough)
  const solid={tag:'rail'}, wall={...solid,roof:false}
  // Keep the running surface continuous. Below it each flange has its own
  // contact so there is headroom, and a line of sight, between the beams.
  for(let k=first;k<=last;k+=4) {
    const span=82*Math.min(last-k+1,4), mid=82*k-44+span*.5
    ctx.solid(mid,-5.725,-42,span,.45,12.374,solid)
    for(const d of sides) {
      const z=-42+6.1*d
      ctx.solid(mid,-7.202,z,span,2.504,.49,wall)
      ctx.box(mid,-5.025,z,span,.951,.133)
      for (const r of [1.5,3]) ctx.solid(mid,-6.262,-42+d*r,span,.624,.49,wall)
    }
  }
  for(let k=first;k<=last;k++) {
    for(let i=0;i<piers.length-1;i++) {
      const x=82*k+piers[i], width=piers[i+1]-piers[i]
      const count=bays(width)
      for(let j=0;j<count;j++)
        ctx.solid(x+j*width/count,-6.7,-42,.45,.528,12.19,wall)
      ctx.solid(x,-8.677,-42,1.021,.7,13.32,wall)
      for(const d of sides) {
        const z=-42+6.1*d
        ctx.solid(x,-13.827,z,.877,10.746,1.08,wall)
        ctx.box(x,-18.654,z,1.34,1.14,1.28)
        ctx.box(x,-10.143,z-d*.951,.403,2.27,.922)
        ctx.box(x,-9.581,z-d*1.827,.403,1.16,.83)
        if(width<=20) continue
        // Follow both arch chords. The open spaces above the shoulders
        // have no solid curtain behind them.
        for(let j=0;j<20;j++) {
          const h=archY((j+.5)/10-1)
          ctx.box(x+(j+.5)*width/20,h-.31,z,width/20,1.03,.444)
          if(j%2===0 && j!==0 && (j<8||j>12)) {
            const foot=archY(j/10-1)
            ctx.box(x+j*width/20,(foot-8.38)*.5,z,.19,-8.34-foot,.22)
          }
        }
      }
    }
  }
}
