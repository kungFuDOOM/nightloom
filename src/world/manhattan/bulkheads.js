import {rim,service} from './roofing.js'
import {sides,ink,mix,panel,flat,casing,stroke,vent,black,steel,brass} from '../borough/attic/common.js'

const paint=[0x37746c,0x9b403c,0x405678,0x92513b,0x3b494c,0x8e7650]
const amber={kind:'glass',color:0xffac59,glow:-1.15}
const pane=ink(0x46557a,'glass')
const chalk=ink(0xf3cd87,'paint')

// Steel pairs at the mills, a warning on the motor room and a little
// light from the residential stair. Keep all the hardware in the reveal.
function hardware(b,type,n,hand,a,tin) {
  const pair=type==='mill'
  panel(b,0,.119,.014,2*a,.202,steel)
  for(const s of pair?sides:[hand]) {
    const k=(pair?.103:.439)*s
    panel(b,k,1.042,.017,.112,.365,black)
    panel(b,k,1.055,.039,.043,.238,brass)
  }
  if(pair) {
    panel(b,0,1.157,.015,.042,1.875,black)
    for(const s of sides) {
      panel(b,s*.441,1.639,.017,.719,.123,brass)
      stroke(b,[s*.182,1.572,.03],[s*.268,1.706,.03],.063,0,0,black)
    }
  } else if(type==='stack') {
    vent(b,0,.56,.017,.764,.421,3)
    b.tri([-.161,1.405,.017],[.161,1.405,.017],[0,1.72,.017],chalk)
    panel(b,0,1.553,.03,.036,.118,black)
    panel(b,0,1.451,.03,.036,.035,black)
  } else {
    const arc=type==='arc', width=arc?.858:.344
    panel(b,0,1.572,.015,width+.115,.751,black)
    panel(b,0,1.574,.028,width,.637,n&32?amber:pane)
    panel(b,0,1.472,.043,width,.049,tin)
    if(arc)panel(b,0,1.57,.056,.055,.627,tin)
  }
}

function intake(b,m,n,hand,w,tin) {
  const x=hand*w*.59, y=1.42+(n>>5&3)*.144
  const tall=n&64, width=m.type==='mill'?1.03:tall?.541:.825
  const h=tall?.752:.478
  vent(b,x,y,.013,width,h,tall?5:3)
  panel(b,x,y+h/2+.029,.025,width+.084,.079,tin)
  const stain=ink(mix(m.color,0x733a33,.42),'brick',.81)
  for(const s of sides) {
    const u=x+s*(width/2-.087), v=y-h/2
    const run=.076+.029*(n>>>(s>0?8:15)&7)
    b.tri([u-.044,v,.013],[u+.012,v-run,.013],[u+.038,v,.013],stain)
  }
  if(n&8) {
    // A repairman's uneven tally under the grille.
    for(let i=0;i<3;i++) {
      const u=x-.231+i*.081
      stroke(b,[u,.769,.027],[u+.057,.94-.014*i,.027],.028,0,0,chalk)
    }
    stroke(b,[x-.282,.791,.04],[x+.039,.899,.04],0,.029,0,chalk)
  }
}

// Build the bulkhead and both flues with the roof cap. The entrance
// faces the delivery street, recessed within the original brick shell.
export function bulkhead(p,m,side) {
  const {x,top:y,z,type,seed}=m
  const n=Math.imul(seed^seed>>>7,0x6d2b79f5)>>>0
  const turn=-side*Math.PI*.5, hand=n&1?1:-1
  const w=side?2.615:1.9, d=side?1.9:2.615
  const u=-hand*w*(.29+.04*(n>>1&3))
  const a=type==='mill'?.87:.57, door=d-.097
  const tin=ink(mix(m.accent,n&128?0x4b8479:0xbd7854,.73),'zinc')
  p.draw(315,b=>{
    rim(b,p,m,side)
    b.push(x,y,z)
    const enamel=ink(mix(0x345661,m.accent,.38),'zinc')
    for(const s of sides) casing(b,s*.63,2.57,0,.4,1.5,.55,enamel,tin)
    b.push(0,0,0,turn)
    const wall=ink(m.color,'brick')
    flat(b,0,2.6,0,w*2,d*2,ink(m.tar,'tar'))
    panel(b,0,1.3,-d,-2*w,2.6,wall)
    for(const s of sides) {
      b.push(w*s,0,0,s*Math.PI*.5)
      panel(b,0,1.3,0,2*d,2.6,wall)
      b.pop()
      const l=u+s*(a+.085), r=u+s*a
      panel(b,(w*s+l)/2,1.3,d,w-s*l,2.6,wall)
      const jamb=[[l,0,d],[r,0,door],[r,2.11,door],[l,2.2,d]]
      if(s>0)jamb.reverse()
      b.quad(...jamb,s<0?black:tin)
    }
    panel(b,u,2.4,d,2*a+.17,.4,wall)
    b.quad([u-a,2.11,door],[u+a,2.11,door],[u+a+.085,2.2,d],[u-a-.085,2.2,d],black)
    panel(b,u,1.055,door,2*a,2.11,ink(paint[(n>>>8)%paint.length],'paint',.86))
    b.pop().pop()
  })
  p.draw(119,b=>{
    b.push(x,y,z,turn)
    service(b,m,n,side,hand,w,d,u,tin)
    b.pop()
  })
  p.draw(92,b=>{
    b.push(x,y,z)
    for(const s of sides) {
      b.push(s*.63,0,0)
      flat(b,0,2.612,0,.814,.944,steel)
      for(const j of sides) {
        panel(b,0,3.885,j*.287,j*.326,.134,black)
        b.push(j*.212,0,0,j*Math.PI*.5)
        panel(b,0,3.885,0,.472,.134,black)
        b.pop()
      }
      b.pop()
    }
    b.push(0,0,0,turn)
    for(const s of sides) {
      panel(b,0,2.522,s*(d+.012),s*(w+.012)*2,.155,tin)
      b.push(s*(w+.012),0,0,s*Math.PI*.5)
      panel(b,0,2.522,0,(d+.012)*2,.155,tin)
      if(s===hand && !(n&8)) {
        const pipe=s*(d-.377)
        panel(b,pipe,1.23,0,.177,2.42,black)
        panel(b,pipe+.022,1.23,.013,.101,2.42,tin)
        for(const h of [.387,2.06]) panel(b,pipe,h,.026,.209,.075,steel)
      }
      b.pop()
    }
    // Bitumen apron, a worn doorstep and the folded rain hood.
    flat(b,0,.018,0,2*w+.165,2*d+.139,ink(mix(m.tar,m.cornice,.26),'tar',.82))
    flat(b,u,.031,d+.172,2*a+.167,.538,ink(m.cornice,'stone',.65))
    const t=a+.192
    b.quad([u-t,2.173,d+.044],[u+t,2.173,d+.044],
      [u+t,2.283,d+.012],[u-t,2.283,d+.012],tin)
    panel(b,u,2.158,d+.013,2*t,.048,black)
    b.push(u,0,door)
    hardware(b,type,n,hand,a,tin)
    b.pop()
    b.push(0,0,d)
    intake(b,m,n,hand,w,tin)
    b.pop().pop().pop()
  })
}
