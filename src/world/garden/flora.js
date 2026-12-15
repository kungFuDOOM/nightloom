import { Batch, rng } from '../batch.js'
import { floraPrints, print } from './prints.js'

const {sin,cos,PI} = Math
const lime = [0xb5bc55,0xc3be61,0x8d9d46,0x8da450,0xc5c26a]
const sage = [0x94b877,0x5d9677,0x81ab8a,0x628964,0x698b73]
const basil = [0x829347,0x699450,0xa1b753,0x779949,0x57784e]
const green = {color:0x75924a,kind:'leaf',glow:.1}
const brass = {color:0xe9bd6b,kind:'leaf',glow:.17}

const uv = Object.values(print).map(i => {
  const u = i%4/4, v = .75 - Math.floor(i/4)/4
  return [[u,v],[u+.25,v],[u+.25,v+.25],[u,v+.25],
          [u,v+.125],[u+.25,v+.125],[u+.125,v+.125]]
})

export function planting() {
  const r = rng(3059), pick = a => a[Math.floor(r()*a.length)]
  const leaves = new Batch().push(0,-2.55,0), stems = new Batch().push(0,-2.55,0)
  function blade(root, angle, len, w, slope, curl, id, color, glow=.12) {
    // A curved blade, its midrib arching up over the neighbouring growth.
    const [x,y,z] = root, dx = sin(angle), dz = cos(angle)
    const run = len*cos(slope), rise = len*sin(slope)
    const u = uv[id], style = {kind:'leaf',color,glow}
    const p = (a,b,h) => [x+dx*run*a+dz*w*b, y+a*rise+h, z+dz*run*a-dx*w*b]
    if (id===print.heart || id===print.ivy) {
      stems.rod(root,p(.19,0,curl*.596),.0042,green,3,.0033,false)
    }
    const a = p(0,-.5,0), b = p(0,.5,0), c = p(1,.5,0), d = p(1,-.5,0)
    if (!curl) {
      leaves.quad(a,b,c,d,style,u)
      return
    }
    const tilt = (r()-.5)*w*.52
    if (id === print.chard || id === print.canna || id === print.heart || len > .49) {
      // Fold at the rib and twist towards the tip. Round the long edges
      // gently enough to hold a sliver of light in silhouette.
      const n = id === print.heart || len > .68 ? 5 : 3
      let line, coords
      for (let i = 0; i <= n; i++) {
        const t = i/n, edge = .116*w*Math.sin(PI*t)
        const arc = curl*t*(1-t)*4, twist = tilt*(t*1.8-.4)
        const points = [p(t,-.5,arc-edge-twist),p(t,0,arc),p(t,.5,arc-edge+twist)]
        const v = u[0][1]+t*.25
        const tex = [[u[0][0],v],[u[6][0],v],[u[1][0],v]]
        if (i) for (let j=0; j<2; j++) {
          leaves.quad(line[j],line[j+1],points[j+1],points[j],style,[coords[j],coords[j+1],tex[j+1],tex[j]])
        }
        line = points
        coords = tex
      }
    } else {
      const l = p(.5,-.5,curl+tilt), m = p(.5,.5,curl-tilt)
      leaves.quad(a,b,m,l,style,[u[0],u[1],u[5],u[4]])
      leaves.quad(l,m,c,d,style,[u[4],u[5],u[2],u[3]])
    }
  }

  function tuft(x,y,z,size,type='basil',count=12) {
    const base = [x,y-size*.073,z], rotation = r()*6.28
    for (let i = 0; i < count; i++) {
      const t = i/count, a = i*2.4 + rotation, len = size*(.78+r()*.48-t*.24)
      const slope = .05+r()*.36+t*1.22
      if (type === 'chard') blade(base,a,len,len*.66,slope,len*.23,print.chard,pick(sage),.22)
      else if (type === 'iris') blade(base,a,len,len*.41,.52+r()*.96,len*.13,print.blade,pick(lime),.17)
      else if (type === 'rosemary' || type === 'grass') {
        blade(base,a,len,len*.65,.4+r(),0,print[type],pick(type === 'grass' ? lime : sage))
      } else if (type === 'mint') blade(base,a,len,len*.61,slope+.12,0,print.mint,pick(basil))
      else if (type === 'canna') blade(base,a,len,len*.41,slope,len*.18,print.canna,pick(sage))
      else blade(base,a,len,len*.53,slope,len*.18,print.basil,pick(basil))
    }
  }

  function sprig(x,y,z,size,type='fennel',color=0xffefcc,n=4) {
    for (let j = 0; j < n; j++) {
      const len = size*(.71+r()*.46)
      blade([x,y,z],j*2.4+r()*.6,len,len*.58,.65+r(),0,print[type],color,.26)
    }
  }

  function bloom(root, yaw, pitch, radius, id, color) {
    const [x,y,z] = root, dx = sin(yaw), dz = cos(yaw), cp = cos(pitch), sp = sin(pitch)
    const p = (a,b,h) => [x + radius*(dz*a + dx*(cp*h-sp*b)), y+radius*(cp*b+sp*h), z+radius*(-dx*a + dz*(cp*h-sp*b))]
    const u = uv[id], sunflower = id === print.sun
    const style = {kind:'leaf', color, glow:sunflower ? .32 : .28}
    const corners = [p(-1,-1,.35), p(1,-1,.22), p(1,1,.32), p(-1,1,.41)]
    for (let j = 0; j < 4; j++) {
      const k = (j+1)%4
      leaves.tri(root,corners[j],corners[k],style,[u[6],u[j],u[k]])
    }
    if (!sunflower) return
    // The ray florets sit free of the disc. Some turn back into shadow.
    for (let j = 0; j < 16; j++) {
      const a = j*PI/8, t = .98+.18*sin(7*a)
      const petal = (k,rise,width) => p(k*cos(a)-width*sin(a),k*sin(a)+width*cos(a),rise)
      const heart = petal(.31,.022,0), tip = petal(t,.02+.22*sin(5*a),.03)
      const l = petal(.673,.142,-.126), m = petal(.659,.233,.064)
      const s = {kind:'leaf',color:j%3 ? color : 0xff961b, glow:.31}
      stems.tri(heart,l,m,s)
      stems.tri(tip,l,m,s)
      stems.tri(petal(.31,-.04,-.113),petal(.31,-.04,.131),petal(.57,-.18+sin(a*4)*.11,0),green)
    }
    stems.rod(p(0,0,-.27),p(0,0,.04),radius*.12,green,8,radius*.37)
    stems.rod(p(0,0,.04),p(0,0,.097),radius*.38,{kind:'leaf',color:0x7e4837},10,radius*.29)
    for (let j = 0; j < 26; j++) {
      const t = j*2.4, rr = .056*Math.sqrt(j)
      const k = cos(t)*rr, l = sin(t)*rr
      stems.tri(p(k,l,.1),p(k+.066,l,.1),p(k,l+.06,.139),j%3 === 2 ? brass : 0x4a2832)
    }
  }

  function sunflower(x,y,z,height,yaw=.3) {
    const skew = .16*(r()-.33)
    let last = [x,y,z]
    for (let i = 1; i <= 9; i++) {
      const t = i/9
      const p = [x+height*(skew*t+.078*t*t*t*sin(yaw)), y+height*t, z+height*(.04*sin(t*5)+.14*t*t*t*cos(yaw))]
      stems.rod(last,p,(.013-.005*t)*height,green,5,(.0125-.005*t)*height,false)
      if (i < 9) {
        const angle = i*2.35 + yaw
        const size = height*(.29-.175*t+r()*.064)
        const joint = [p[0]+sin(angle)*size*.21,p[1]+size*.09,p[2]+cos(angle)*size*.21]
        stems.rod(p,joint,.006,green,4,.004,false)
        blade(joint,angle,size,size*.76,r()*.93-.65,.218*size,print.heart,pick(basil),.2)
        if (i < 6) blade(p,angle+2.5,size*.93,size*.46,r()*.76-.32,.25*size,print.heart,pick(sage))
      }
      last = p
    }
    bloom(last,yaw,.54-r()*.69,height*(.084+r()*.035),print.sun,pick([0xffcf42,0xffad25,0xffdc57]))
  }

  function patch(x,y,z,size,tint=0xff6754,count=18,kind='cosmos') {
    for (let j = 0; j < count; j++) {
      const a = j*2.399, k = size*Math.sqrt(r())*.65
      const b = [x+sin(a)*k*.48,y,z+cos(a)*k*.48]
      const top = [x+sin(a)*k, y+size*(.6+r()*.58), z+cos(a)*k]
      const bend = [b[0]*.68+top[0]*.32,b[1]*.53+top[1]*.47,b[2]*.68+top[2]*.32]
      stems.rod(b,bend,.004,green,3,.0036,false)
      stems.rod(bend,top,.0036,green,3,.002,false)
      blade(bend,a,.38*size,.24*size,r()+.2,0,print.rosemary,pick(sage))
      bloom(top,r()*6.28,.32+r()*1.3,size*(.068+r()*.054),print[kind],r() < .13 ? 0xffc9a6 : tint)
    }
    tuft(x,y,z,size*.63,'mint')
  }

  function vine(path,scale,kind='ivy',flowers=false) {
    for (let j = 1; j < path.length; j++) {
      const a = path[j-1], b = path[j]
      stems.rod(a,b,.007,green,3,.006,false)
      const n = Math.ceil(Math.hypot(...b.map((x,i) => x-a[i])) / (.6*scale))
      for (let i = 0; i < n; i++) {
        const p = a.map((x,k) => x+(b[k]-x)*i/n)
        const phi = j*3.14+i*2.399+r()*.5, len = scale*(.64+r()*.65)
        blade(p,phi,len,len*.83,r()*1.65-.94,.19*len,print[kind],pick(basil))
        blade(p,phi+2.81,len*.89,len*.71,r()*1.32-.81,.16*len,print[kind],pick(lime))
        if (flowers && r() < .28) {
          bloom(p,phi,.2+r(),scale*.34,print.poppy,0xf45e80)
        }
      }
    }
  }

  function build(ctx) {
    // The low, slow component carries the whole stem. The small ripples
    // catch individual petals but never detach them from the stalks.
    const bend = `
      float leafH = clamp(wp.y + 2.14, 0., 1.6);
      float wave = sin(wp.x*1.74 + wp.z*.79 - 2.67*time)
                 + .51*sin(wp.x*2.8 + wp.z*1.58 - 4.43*time);
      float flutter = sin(dot(wp, vec3(9.,8.,4.)) - 7.6*time);
      float sway = wave*wind*.017*leafH;
      wp += vec3(sway, .005*wind*flutter*leafH, .43*sway);
      norm = normalize(norm + vec3(.0, .044*flutter*wind, .0));`
    return {
      stems:stems.pop().build(ctx, {name:'Green stems',bend}),
      leaves:leaves.pop().build(ctx, {name:'Flower beds', map:floraPrints(),alphaTest:.29,bend})
    }
  }
  return {tuft, sprig, sunflower, patch, vine, build}
}
