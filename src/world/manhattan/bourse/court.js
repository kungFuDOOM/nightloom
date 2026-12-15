import { title,picture } from './print.js'
import { rng } from '../../batch.js'
import { bays } from '../../borough/fronts.js'
import { brass,bronze,patina,oyster,slate,pearl,glint,signs,panel,mark } from './materials.js'

const granite={kind:'stone',color:0x504b5d}
const brick={kind:'ceramic',color:0x925e52}
const alabaster={kind:'stone',color:0xbf9e87}
const jade={kind:'stone',color:0x516a68}
const gilt={kind:'zinc',color:0xc69c64}
const pi=Math.PI
const labels=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII']

// Inlaid stone follows the short survey line through the counting houses.
// The longer ends of the needles point to the stairs of the Exchange.
function rose(b,z,r) {
  const at=(i,a,y)=>[a*Math.sin(i*pi/16),y,z+a*Math.cos(i*pi/16)]
  for(let i=0;i<32;i++){
    const v=i+1, steel=i%2?patina:jade
    b.quad(at(i,r,.001),at(v,r,.001),at(v,r*.943,.001),at(i,r*.943,.001),gilt)
    b.quad(at(i,r*.943,.001),at(v,r*.943,.001),at(v,r*.78,.001),at(i,r*.78,.001),i%4?slate:steel)
    b.tri(at(i,r*.78,.001),at(v,r*.78,.001),[0,.001,z],i%4?granite:jade)
    if(i%2)continue
    const spike=i%8?i%4?.41:.675:.925
    const a=at(i-1,r*.25,.011),d=at(i+1,r*.25,.011),c=at(i,r*spike,.011)
    b.tri(a,c,[0,.011,z],i%4?bronze:brick)
    b.tri([0,.011,z],c,d,i%4?gilt:oyster)
  }
}

// Stone strips are flush with the block paving, allowing long ground
// runs straight through the gallery without crossing a single step.
export function arcade(p,west,bank) {
  p.customCourt=true
  nameplate(p)
  show(p,west,1,[[3,5],[4,6],[5,5],[10,2],[11,7],[12,6],[13,2]])
  show(p,bank,-1,[[3,7],[4,3],[7,5],[8,3],[9,2]])
  p.draw(142,b=>{
    b.push(43.5,-19.033,0)
    for(const s of [-1,1]){
      b.push(s*4.63,0,36,s>0?0:pi)
      const strip=(l,r,c)=>b.quad([l,0,34],[r,0,34],[r,0,-34],[l,0,-34],c)
      strip(-.41,.1,granite)
      strip(.1,.235,brass)
      strip(-.52,-.41,alabaster)
      b.pop()
    }
    rose(b,53,3.9)
    rose(b,18,2.86)
    b.pop()
  })
  p.draw(73,b=>{
    const r=rng(0x982ba)
    b.push(43.5,-19.019,0)
    for(const s of [-1,1])for(let j=0;j<22;j++) {
      const z=3.45+j*3.1,x=4.474*s
      b.quad([x,0,z+.53],[x+.176,0,z],[x,0,z-.53],[x-.176,0,z],j%3?patina:alabaster)
      const u=s*(4.36+r()*.19)
      b.tri([u,0,z+.76],[u+.072,0,z+.58],[u-.018,0,z+1.09],j%2?bronze:slate)
    }
    for(const [z,radius] of [[18,2.86],[53,3.9]])for(let i=0;i<16;i++) {
      b.push(0,0,z,i*pi/8)
      const p=radius*.86
      b.quad([-.042,0,p+.148],[.042,0,p+.148],[.042,0,p-.15],[-.042,0,p-.15],i%2?gilt:pearl)
      b.pop()
    }
    b.pop()
  })
}

// This week's auction. The lots are numbered in order down one side of
// the passage and back up the other. Showcases fit within the existing
// lights of the two counting houses, clear of the later service doors.
function show(p,m,side,lots) {
  const f=m.faces.find(f=>f.nx===side)
  const g=bays(f)
  const w=g.w*.61
  const draw=(range,paint,layer)=>p.face(f,range,b=>{
    for(let j=0;j<lots.length;j++){
      const [i,object]=lots[j]
      const x=g.x0+i*g.w
      if(f.doors?.some(([a,r])=>x+w*.5>a&&x-w*.5<r))continue
      b.push(x,-18.29)
      paint(b,object,j+(side===1?0:7))
      b.pop()
    }
  },layer)
  const warm={kind:'glass',color:0xffe0c1,glow:-1.14}
  const cool={kind:'glass',color:0xb7caef,glow:-.83}
  const paper={kind:'paper',color:0xf4c68a}
  draw(109,(b,object,i)=>panel(b,0,1.25,.092,w-.047,2.47,i%3?warm:cool,picture(object)),'bourse')
  draw(81,b=>{
    panel(b,0,2.2,.112,w,.107,brass)
    panel(b,0,.39,.121,w,.057,bronze)
    for(const s of [-1,1]){
      panel(b,s*w*.45,1.22,.135,.066,2.46,brass)
      panel(b,s*w*.32,2.107,.138,.18,.071,glint)
    }
    b.box(0,.028,.117,w+.061,.119,.173,patina)
    b.box(0,2.496,.105,w+.057,.138,.172,bronze)
  })
  draw(36,(b,object,i)=>{
    const x=w*.23
    b.box(x,.17,.147,.43,.29,.076,brass)
    panel(b,x,.18,.193,.398,.23,paper)
    const text=labels[i]
    for(let j=0;j<text.length;j++) {
      const a=x+(j-.5*(text.length-1))*.072
      if(text[j]==='I')panel(b,a,.204,.205,.016,.088,bronze)
      else for(const s of [-1,1])mark(b,a+s*.026,.248,
        text[j]==='X'?a-s*.026:a,.16,.205,.014,bronze)
    }
    panel(b,x,.127,.205,.25,.017,bronze)
    for(const s of [-1,1]){
      mark(b,0,2.36,w*s*.21,2.21,.148,.039,gilt)
      panel(b,s*w*.36,2.326,.142,.038,.26,brass)
    }
    mark(b,-w*.46,.26,-w*.15,.71,.157,.031,pearl,.009)
  })
}

// The counting rooms were linked when both sides of the lane were let
// to one firm. Glazed trusses carry a small enamel street panel on the
// outer face. Keep a clear sightline to the Exchange through the centre.
function nameplate(p) {
  const faces=(b,fn)=>{
    for(const s of [-1,1]){
      b.push(43.5,-4,39+s*4,s===1?0:pi)
      fn(b)
      b.pop()
    }
  }
  p.draw(186,b=>faces(b,b=>{
    b.box(0,.45,.18,14.98,.89,.31,bronze)
    b.box(0,7.18,.17,14.98,.24,.36,brass)
    b.box(0,.46,.32,6.9,1.08,.17,gilt)
    for(const s of [-1,1]){
      b.box(s*6.75,3.82,.12,.35,7.63,.41,patina)
      b.box(s*5.01,3.74,.12,.2,7.46,.38,bronze)
    }
  }))
  p.draw(146,b=>faces(b,b=>{
    panel(b,0,.46,.429,6.70,.87,signs,title(18))
  }),'bourse')
  p.draw(85,b=>faces(b,b=>{
    for(const s of [-1,1]){
      for(let i=0;i<2;i++) {
        const x=4.38+i*.48
        b.box(x*s,.47,.341,.16,.56,.102,gilt)
      }
      for(const v of [2.9,4.21]){
        mark(b,s*6.72,.96,s*5.11,v,.39,.159,brass)
        mark(b,s*6.72,7.03,s*5.11,8-v,.39,.159,brass)
      }
      b.box(6.75*s,.34,.207,.64,.96,.51,slate)
      b.box(6.75*s,.34,.479,.16,.61,.15,glint)
    }
    b.box(0,.96,.14,14.97,.081,.38,brass)
    b.box(0,-.05,.08,14.97,.14,.46,patina)
  }))
}
