import { word } from './type.js'
import { both, pi, mix, dark, ink, bronze, copper, pearl, gilding, light, panel, stroke, arch, ring, sidewalk } from './site.js'

export function door(b, x, y, z, width = 2.55, h = 3.33, paint = 0x613932) {
  b.push(x,y,z)
  const width2 = width / 2
  b.box(0,h/2,.057,width+.24,h+.19,.187,dark)
  for (const s of both) {
    const u = s*(width2*.5)
    b.box(u,h*.5,.143,width2-.035,h,.117,{color:paint,kind:'wood'})
    panel(b,u,h*.707,.23,width2-.29,h*.42,{color:s<0 ? 0xa77a65:0x6d6575,kind:'glass'})
    panel(b,u,h*.217,.23,width2-.31,h*.263,ink)
    panel(b,u,h*.209,.249,width2-.39,h*.21,paint)
    panel(b,u,h*.682,.257,width2-.28,.071,0x594142)
    const latch = Math.min(h*.373,1.22)
    panel(b,s*.12,latch,.247,.127,.594,bronze)
    b.box(s*.12,latch,.269,.072,.411,.108,gilding)
  }
  b.pop()
}

function laurels(b, x, z, color) {
  b.push(x,0,z)
  b.rod([0,0,0],[0,.24,0],.47,0x756259,6,.393)
  b.rod([0,.24,0],[0,.82,0],.25,0xba9a7e,6,.539)
  b.rod([0,.75,0],[0,.87,0],.56,pearl,6)
  for (let i = 0; i < 7; i++) {
    const a = i*2.399, h = .53 + .553*(1-i/7)
    const p = [Math.sin(a)*.48,.87+h,Math.cos(a)*.48]
    const leaf = {color:mix(color,0xbb8749,.19+i*.067),kind:'leaf'}
    b.beam([0,.78,0],p,.029,.021,0x60444a)
    b.tri([p[0]-.196,p[1]-.17,p[2]+.12],[p[0]+.17,p[1]-.13,p[2]-.081],
      [p[0]+.2,p[1]+.091,p[2]],leaf)
    b.tri([p[0]-.091,p[1]-.35,p[2]-.223],[p[0]-.116,p[1]-.014,p[2]+.13],
      [p[0]+.09,p[1]-.31,p[2]+.103],leaf)
  }
  b.pop()
}

// Brass bell pulls and residents' names. The bottom row has a vacancy.
function buzzer(b, x) {
  b.push(x,1.61,.146)
  b.box(0,0,0,.668,.946,.122,bronze)
  panel(b,0,.286,.079,.527,.201,dark)
  for (let j = 0; j < 3; j++) panel(b,0,.23+j*.06,.098,.408,.023,gilding)
  for (let i = 0; i < 6; i++) {
    const y = .106 - i*.091
    panel(b,-.074,y,.08,.362,.062,i===5?dark:pearl)
    if (i !== 5) panel(b,-.092,y,.088,.2+.055*(i%3),.023,dark)
    ring(b,.196,y,.09,.038,i===1 ? light : gilding,0,6)
  }
  b.pop()
}

function teardrop(b, x, color) {
  b.push(x,2.62,0)
  b.box(0,0,.102,.22,.36,.212,dark)
  b.box(0,.256,.179,.126,.1,.41,bronze)
  const shade = {color:0xffc37d,glow:-1.54}
  b.rod([0,-.34,.348],[0,.123,.348],.083,shade,6,.202)
  b.rod([0,.115,.348],[0,.28,.348],.217,color,6,.066)
  b.rod([0,-.458,.348],[0,-.329,.348],.046,bronze,6,.112)
  b.pop()
}

function portico(b, radius, color, residence) {
  b.box(0,.043,.24,3.21,.089,.552,bronze)
  b.box(0,.017,1.289,3.058,.039,1.622,{color:0x47424b,kind:'cloth'})
  const stripe = (z,w,d,paint) => b.quad([-w,.043,z-d],[w,.043,z-d],[w,.043,z+d],[-w,.043,z+d],paint)
  stripe(1.287,1.43,.724,0xbc9564)
  b.quad([-1.38,.048,.621],[1.38,.048,.621],[1.38,.048,1.958],[-1.38,.048,1.958],color)
  for (let i=-4; i<=4; i++) {
    const x = i*.296
    b.quad([x,.055,1.003],[x+.095,.055,1.287],[x,.055,1.547],[x-.095,.055,1.287],bronze)
  }
  for (const s of both) {
    const u = s*.71
    panel(b,u,.219,.312,1.19,.164,bronze)
    panel(b,u,2.399,.337,.051,1.469,bronze)
    for (let j = 0; j < 2; j++) {
      const y = 2.118 + .373*j
      stroke(b,u-.296,y,u,y+.391,.345,.033,gilding)
      stroke(b,u+.296,y,u,y+.391,.345,.033,gilding)
    }
    ring(b,s*.12,1.22,.343,.135,bronze,.024,10)
    teardrop(b,s*3.58,color)
    panel(b,s*1.516,1.982,.197,.085,3.19,bronze)
    const a = s*(radius-.28)
    for (const y of [.601,2.587,3.386]) b.rod([a,y,3.98],[a,y+.074,3.98],.196,gilding,8)
  }
  buzzer(b,-3.587)
  panel(b,3.583,1.64,.123,.746,.41,bronze)
  panel(b,3.583,1.64,.164,.661,.338,dark)
  word(b,residence,3.583,1.64,.181,.115,gilding,.72,.86)
}

// Sheltered court entry at the base of a U-shaped residence. The walls on
// either side face inwards, so the door and its awning are lit from below.
export function entry(q, x, z, w, stone, green, residence) {
  const radius = Math.min(w/2-1.45, 4.2)
  for (const s of both) {
    q.contact(x+s*(radius+.46),z-1.24,1.13,1.06)
    q.contact(x+s*(radius-.28),z-3.98,.617,.631)
    q.solid(x+s*(radius+.46),sidewalk+.7,z-1.24,1.18,1.4,1.19,{grip:false,roof:false})
    q.solid(x+s*(radius-.28),sidewalk+1.79,z-3.98,.35,3.62,.35,{grip:false,roof:false})
  }
  q.contact(x,z-1.44,radius*1.55,3.976,.31)
  if (residence==='CEDAR' || residence==='HELEN') q.lamp(x,sidewalk+3.32,z-2.14,6.71,0xffb66e,.857)
  q.solid(x,sidewalk+3.91,z-2.16,radius*2+.57,.48,4.33)
  q.draw(138,b => {
    b.push(x,sidewalk,z,pi)
    const paint = {color:green,kind:'iron'}
    b.box(0,3.935,2.15,radius*2+.55,.4,4.31,paint)
    b.box(0,4.124,2.2,radius*2+.88,.12,4.42,stone)
    b.box(0,3.738,4.239,radius*2+.53,.22,.21,dark)
    b.box(0,3.579,4.246,radius*2+.46,.07,.219,gilding)
    for (const s of both) {
      const u = (radius-.28)*s
      b.rod([u,0,3.98],[u,3.77,3.98],.177,paint,7,.127)
      b.box(u,.289,3.98,.496,.578,.5,dark)
      b.box(u,3.541,3.98,.513,.35,.514,dark)
      panel(b,s*2.37,1.91,.126,1.36,2.68,ink)
      panel(b,s*2.37,1.96,.172,1.22,2.37,{color:0x99644f,glow:-.93})
      for (let i = 0; i < 4; i++) panel(b,s*2.37,1.06+.53*i,.219,1.23,.068,green)
      panel(b,s*2.37,1.91,.238,.092,2.47,green)
    }
    door(b,0,0,.04,2.84,3.38)
    b.pop()
  })
  q.draw(65,b => {
    b.push(x,sidewalk,z,pi)
    for (const s of both) {
      laurels(b,s*(radius+.46),1.24,0x496655)
      b.beam([s*(radius-.29),2.638,3.98],[s*(radius-1.54),3.676,3.98],.119,.13,green)
      b.beam([s*(radius-.28),2.638,3.98],[s*(radius-.28),3.66,2.44],.088,.106,green)
      b.box(s*1.23,3.732,1.95,.61,.103,1.3,light)
    }
    portico(b,radius,green,residence)
    panel(b,0,3.925,4.37,2.824,.338,dark)
    word(b,'THE '+residence,0,3.924,4.396,.194,pearl,.68,1.17)
    for (let i = -8; i <= 8; i++) {
      if (Math.abs(i)<4) continue
      const u = i*.42
      panel(b,u,3.92,4.365,.192,.135,stone)
      panel(b,u,3.921,4.379,.13,.089,dark)
    }
    b.pop()
  })
}

function blossomBox(b,u,w,seed,paint) {
  b.box(u,1.494,.291,w,.318,.397,paint)
  b.box(u,1.676,.291,w+.074,.096,.434,bronze)
  for (let j=0; j<22; j++) {
    const a = 2.3999*(j+seed)
    const x = u+w*.442*((j%11)/5-1)
    const y = 1.734 + .13*Math.sin(a)
    const z = .335 + .113*Math.cos(a)
    const color = j%3 ? (j%2?0x616539:0x876543) : (seed%2 ? 0x972f3d:0xe58d43)
    const leaf = { color,kind:'leaf' }
    b.tri([x,1.62,.27],[x-.118,y,z+.094],[x+.104,y+.11,z],leaf)
    b.tri([x,1.636,.27],[x+.093,y-.045,z+.14],[x+.086,y+.127,z-.14],leaf)
  }
}

// An elevated stone loggia between apartment wings. Its openings leave
// views of the next street framed by the arch and the two bearing walls.
export function loggia(q, a, c, z, base, body, accent, planted = false) {
  const width = c-a, x = (a+c)/2, bays = width > 15 ? 5 : 3, pitch = width/bays
  const h = Math.min(5.3,pitch*1.55)
  const stone = {color:body,kind:'stone'}, rail = {color:accent,kind:'iron'}
  const cap = {color:mix(body,0xf8ca96,.438),kind:'stone'}
  q.solid(x,base+.386,z,width,.772,4.22)
  q.solid(x,base+h+.77,z,width,1.42,4.46)
  for (let i = 1; i < bays; i++) {
    const u = a+i*pitch
    for (const s of both) q.solid(u,base+h*.5,z+s*1.68,.56,h,.56)
  }
  q.draw(Infinity,b => {
    b.box(x,base+.36,z,width,.72,4.24,stone)
    b.box(x,base+h+.69,z,width,1.38,4.44,stone)
    for (let i = 1; i < bays; i++) {
      const u = a+i*pitch
      for (const s of both) b.box(u,base+h*.5,z+s*1.68,.54,h,.54,stone)
    }
  })
  q.draw(143,b => {
    for (const s of both) {
      b.push(x,base,z+s*1.68,s===1 ? 0 : pi)
      b.box(0,.65,.36,width,.32,.43,rail)
      b.box(0,h+.98,.49,width,.34,.42,rail)
      const ray = (u,a,z) => [u + Math.cos(a)*(pitch*.5-.237), h-1.26 + Math.sin(a)*1.37, z]
      b.box(0,h+1.298,.473,width,.236,.519,cap)
      b.box(0,.129,.429,width,.218,.291,cap)
      for (let i = 1; i < bays; i++) {
        const u = (i-bays/2)*pitch
        b.box(u,h-1.301,0,.809,.34,.881,cap)
        b.box(u,.957,0,.741,.414,.741,cap)
      }
      for (let i = 0; i < bays; i++) {
        const u = (i+.5-bays/2)*pitch
        for (let j = 0; j < 8; j++) {
          const a = pi*j/8, c = pi*(j+1)/8
          const r = ray(u,a,.279), t = ray(u,c,.279)
          b.quad(r,t,[t[0],h+.54,.279],[r[0],h+.54,.279],stone)
          const rear = ray(u,a,-.27), next = ray(u,c,-.27)
          b.quad(rear,next,t,r,stone)
          b.quad(next,rear,[rear[0],h+.54,-.27],[next[0],h+.54,-.27],stone)
          stroke(b,r[0],r[1],t[0],t[1],.363,.186,cap)
        }
        for (let j = -3; j <= 3; j++) panel(b,u+.104*j*pitch,1.23,.083,.059,1.08,rail)
      }
      b.box(0,1.71,0,width,.12,.142,rail)
      b.pop()
    }
  })
  q.draw(67,b=>{
    b.push(x,base,z)
    for (let i=0; i<bays; i++) {
      const u = (i+.5-bays/2)*pitch
      b.box(u,h-.097,0,.512,.189,.77,dark)
      b.box(u,h-.211,0,.371,.105,.644,light)
      for (const s of both) {
        b.push(u,0,s*1.68,s===1?0:pi)
        panel(b,0,h+.47,.586,.576,.503,cap)
        panel(b,0,h+.47,.633,.403,.318,rail)
        for (let j=-2; j<=2; j++) panel(b,.071*j,h+.47,.658,.023,.278,bronze)
        for (let j=-3; j<=3; ++j) {
          const v = j*pitch*.104
          panel(b,v,1.314,.099,.13,.122,rail)
        }
        if (planted && i%2===0) blossomBox(b,0,pitch*.616,q.p.seed+i*37,rail)
        b.pop()
      }
    }
    b.pop()
  })
}

// Street-facing bow of a converted concert hall. Three linked glazed fans
// grow out of the arcade below and retain the original green roof.
export function barrel(q, m, a, c, near, far, rise) {
  m.roof = false
  const x = (a+c)/2, z = (near+far)/2, y = m.top
  const radius = (c-a)/2, d = far-near
  const curve = (i,v) => [x+radius*Math.cos(pi*i/10),y+rise*Math.sin(pi*i/10),v]
  const sheet = {color:0x4e756e,kind:'zinc'}
  q.draw(Infinity,b => {
    for (let i = 0; i < 10; i++) {
      b.quad(curve(i,near), curve(i+1,near), curve(i+1,far), curve(i,far), sheet)
      b.tri([x,y,near],curve(i+1,near),curve(i,near),dark)
      b.tri([x,y,far],curve(i,far),curve(i+1,far),dark)
    }
  })
  // Use the same ten chords on the walkable surface and on the zinc.
  // Sink the bottom of each prism just far enough to meet the hall.
  for (let i = 0; i < 10; i++) {
    const [u,h] = curve(i,z), [v,k] = curve(i+1,z)
    const depth = Math.max(h,k)-y
    q.solid((u+v)/2,(h+k-depth)/2,z,d,depth,u-v,{slope:(h-k)/(u-v),yaw:pi/2})
  }
  q.draw(135,b => {
    const n = Math.ceil(d/6.4)
    // Repaired glazing at the crest follows each of the two shallow facets.
    for (const side of both) {
      const a = curve(5+side,near), ridge = curve(5,near)
      const point = (t,v) => [ridge[0]+(a[0]-ridge[0])*t,ridge[1]+(a[1]-ridge[1])*t+.061,v]
      for (let j = 0; j<n; j++) {
        const v = near+(j+.5)*d/n
        const low = v-d/n*.372, high = v+d/n*.372
        const glass = {color:(m.seed+j*17)%5 ? 0x526574 : 0x65777a,kind:'glass'}
        b.quad(point(.127,low),point(.824,low),point(.824,high),point(.127,high),dark)
        for (let i=0; i<3; i++) {
          const u=low+(i+.5)*(high-low)/3
          const pane=(t,z)=> {
            const p = point(t,z)
            return [p[0],p[1]+.063,p[2]]
          }
          const h=(high-low)/6-.08
          b.quad(pane(.17,u-h),pane(.78,u-h),pane(.78,u+h),pane(.17,u+h),glass)
        }
      }
    }
    for (let j = 0; j <= n; j++) {
      const u = near+j*d/n
      for (let i = 0; i < 10; i++) b.beam(curve(i,u),curve(i+1,u),.232,.207,j===0||j===n ? copper:dark)
    }
    for (const s of both) {
      b.push(x,y,z+s*d/2,s===1?0:pi)
      for (let i = -1; i <= 1; i++) {
        const u = i * radius * .548
        const r = i ? rise*.54 : rise*.747
        arch(b,u,.23,.129,r,0,0xcd9770)
        arch(b,u,.23,.203,r*.83,0,i === 0 ? {color:0xffac74,glow:-.96}:0x758393)
        for (let j = 0; j < 8; j++) {
          stroke(b,u,.23,u+r*.82*Math.cos(j*pi/7),.23+r*.82*Math.sin(j*pi/7),.26,.123,dark)
        }
        arch(b,u,.23,.31,r*.43,0,dark,.13)
        arch(b,u,.23,.334,r*.939,0,dark,.068)
        for (let k=0; k<7; k++) {
          const angle = pi*(k+.5)/7
          const at = (a,t) => [u+r*Math.cos(a)*t,.23+r*Math.sin(a)*t,.278]
          const color = i ? 0x436274 : 0xbe835d
          b.quad(at(angle-.157,.443),at(angle-.145,.769),at(angle+.178,.769),at(angle+.144,.443),color)
        }
      }
      b.box(0,.221,.18,radius*2,.48,.438,dark)
      b.pop()
    }
  })
}
