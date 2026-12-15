import { metalwork, slab, piers, place, panel, flute, parapet, mast, both,
  bone, copper, brass, ink, seal, honey, flame, coral } from './metal.js'
import { entrance } from './lobby.js'
import { walk, service } from './terrace.js'

const limestone={color:0xc88972,kind:'stone'}
const granite={color:0x79606b,kind:'stone'}
const brassLight={kind:'zinc',color:0xffb37e,glow:.82}
const flare={kind:'zinc',color:0xffbe86,glow:.62}
const whiteGold={kind:'zinc',color:0xffdda1,glow:1.48}

// The stepped corners have a different pitch from the main tower.
// Each long pier springs from the deck immediately beneath its shoulder.
function buttress(p,f,x,base,top,w,d) {
  place(p,f,x,(base+top)/2,d*.47,w,top-base,d*1.06)
  place(p,f,x,top+1.1,d*.38,w*.75,2.2,d*.81)
  metalwork(p,f,b=>{
    flute(b,x,base,top,-.06,w,d+.06,granite,limestone)
    b.box(x,top-.55,d*.5,w+.23,1.1,d+.24,top>=200?brassLight:bone)
    flute(b,x,top,top+2.2,-.025,w*.75,d*.8,granite,brass)
    panel(b,x,(top+base)*.5-.6,d+.16,w*.34,top-base-1.5,seal)
    if(top>180) for(const s of both) {
      panel(b,x+s*w*.241,(top+base)*.5-.6,d+.18,w*.093,top-base-1.5,s>0?flare:bone)
    }
  })
  p.face(f,184,b=>{
    panel(b,x,top-4.12,d+.24,w*.23,5.23,honey)
    for (const s of both) {
      flute(b,x+s*w*.242,base,top-1.16,d-.15,w*.095,.28,copper,brass)
      panel(b,x+s*w*.091,top-4.31,d+.27,.095,5.62,ink)
    }
    b.box(x,top+2.2,d*.4,w*.78,.14,d*.84,brass)
    b.box(x,top+.45,d*.81,w*.47,.15,.19,ink)
  })
}

// The last occupied bays are set back behind a colonnade. Like the
// lantern in the lobby, dark fins cross a strip of almost molten glass.
function gallery(p,m,n,bright) {
  const {base:y,top:t}=m
  for (const f of m.faces) {
    const count=f.width<6 ? 1 : n
    f.cols=count
    const a=f.width/count
    const h=t-y
    metalwork(p,f,b=>{
      for(let j=0;j<count;j++){
        const x=a*(j+.5-count/2)
        panel(b,x,y+.48*h,.076,a*.46,h*.78,ink)
        panel(b,x,y+.48*h,.131,a*.31,h*.69,(j+count)%4===2&&!bright?seal:bright?whiteGold:flame)
        if(j>0) flute(b,x-.5*a,y,t-.4,-.06,a*.35,.306,copper,flare)
      }
      panel(b,0,t-.52,.62,f.width,.63,bright?whiteGold:flame)
    })
    p.face(f,137,b=>{
      for(let j=0;j<count;j++){
        const x=a*(j+.5-count/2)
        panel(b,x,y+.48*h,.199,.12,h*.79,copper)
        for(let i=1;i<=4;i++) panel(b,x,y+h*(.08+.16*i),.166,a*.455,.1,ink)
        for(const s of both) flute(b,x+s*.229*a,y+.102*h,t-.132*h,.076,.145,.143,brass)
        b.box(x,y+h*.897,.24,a*.53,.19,.34,copper)
      }
      b.box(0,t-.48,.23,f.width+.05,.62,.72,brass)
      b.box(0,y+.19,.09,f.width,.38,.33,seal)
    })
    p.face(f,48,b=>{
      for(let j=1;j<count;j++){
        const x=a*(j-count/2)
        for(const s of both) panel(b,x+s*.046*a,y+.466*h,.259,.034*a,h*.82,brass)
        const corner=[x,y+h*.13,.271]
        b.tri([x-.09*a,y+.42*h,.271],corner,[x+.09*a,y+.42*h,.271],copper)
      }
    })
  }
}

function lantern(p) {
  const observation=slab(p,46,42,226,236,2.6,'arc',0xc18c76)
  observation.tar=0xa17c73
  piers(p,observation,limestone,bone,true,flare)
  const hall=slab(p,36,32,236,245,3,'blank',0x574757)
  gallery(p,hall,7,false)
  walk(p,observation,hall,0)
  const fascia=slab(p,33,30,245,249,3,'blank',0x694761)
  fascia.lip=0
  for(const f of fascia.faces){
    metalwork(p,f,b=>{
      b.box(0,248.44,.145,f.width,.66,.39,flare)
      panel(b,0,245.51,.22,f.width,.6,whiteGold)
    })
    p.face(f,168,b=>{
      const n=Math.max(1,Math.round(f.width/1.94))
      const s=f.width/n
      for(let j=0;j<n;j++){
        const x=s*(j+.5-n*.5)
        b.tri([x-s*.44,247.85,.12],[x,245.82,.12],[x+s*.44,247.85,.12],limestone)
        b.tri([x-s*.19,247.56,.16],[x,246.52,.16],[x+s*.19,247.56,.16],brass)
      }
    })
  }
  const attic=slab(p,30,28,249,255,3,'deco',0xc98373)
  piers(p,attic,copper,bone)
  const drum=slab(p,24,24,255,264,6,'deco',0xa07875)
  const collar=slab(p,19,19,264,269,5.45,'blank',0x604257)
  for(const m of [drum,collar]){
    for(const f of m.faces) {
      const n=m===drum?3:2
      f.cols=n
      const h=f.top-m.base
      const step=f.width/n
      metalwork(p,f,b=>{
        for(let i=0;i<n;i++){
          const x=step*(i+.5-n*.5)
          if(m===collar) panel(b,x,m.base+h*.49,.14,step*.58,h*.62,ink)
          flute(b,x+step*.4,m.base,f.top,-.07,step*.246,.43,copper,flare)
        }
      })
      p.face(f,140,b=>{
        if(m===collar) for(let i=0;i<n;i++){
          const x=step*(i+.5-n*.5)
          for(let j=0;j<7;j++) panel(b,x,m.base+1.31+.37*j,.186,step*.6,.12,seal)
        }
        b.box(0,m.top-.41,.32,f.width,.13,.27,honey)
      })
    }
  }
  for(const f of collar.faces.filter(f=>f.width>8)) parapet(p,f,0,269,f.width-.55,copper,.86)
  gallery(p,slab(p,12.6,12.6,269,284,3.56,'blank',0x866575),3,true)
  const hood=slab(p,12.5,12.5,284,286,3.55,'blank',0x815166)
  hood.lip=0
  for (const f of hood.faces) metalwork(p,f,b=>{
    b.box(0,285.31,.21,f.width,.71,.57,brassLight)
    panel(b,0,284.3,.41,f.width,.32,flame)
  })
  slab(p,9.6,9.6,286,287.7,2.6,'blank',0xd28e70)
  slab(p,6,6,287.7,289,1.7,'blank',0x965258)
  mast(p,47,36,[[289,2.07,flare],[300,1.5,copper],[311,.94,ink],[325,.6,copper],[334.86,.34]])
  for (const [i,y] of [294,301,307,315,321,328].entries()){
    const w=5.65-.085*(y-294)
    place(p,{x:47,z:36,nx:0,nz:1,yaw:0},0,y,0,w,.54,w*.46)
    metalwork(p,null,b=>{
      b.box(47,y,36,w,.54,w*.46,i%2?brass:seal)
      if(i===1||i===3) b.box(47,y+.52,36,w*.47,.54,w*.38,flame)
    })
    p.draw(125,b=>{
      for(const s of both){
        b.beam([47+s*w*.45,y-.17,36],[47+s*w*.205,y-1.26,36],.104,.124,copper)
        b.box(47+s*w*.46,y+.21,36,.18,.44,w*.37,coral)
      }
    })
  }
}

export function exchange(p) {
  p.paving=0x937d7a
  const lobby=slab(p,91,68,-19.25,-8.55,6,'blank',0xb49986)
  entrance(p,lobby,0)
  const levels=[
    [91,68,79,6,0xad8d82],[86,64,113,4,0xb18d83],[78,60,140,3,0xad857d],
    [70,56,159,3,0xad857d],[62,51,181,3,0x997677],[54,46,226,3,0x866572]
  ]
  let last=lobby
  for(const [i,[w,d,t,c,color]] of levels.entries()){
    const m=slab(p,w,d,last.top,t,c,'deco',color)
    piers(p,m,granite,i<4?limestone:bone,i===5,i===5?flare:null)
    if(i>=2) for(const f of m.faces) {
      const h=t-m.base
      if(f.width<6.5 && (f.nx>0 || f.nz>0)) metalwork(p,f,b=>{
        panel(b,0,t-h*.5,.235,f.width*.51,h-.65,f.nx>.5?brassLight:limestone)
        panel(b,0,t-h*.22,.36,.67,h*.39,f.nx>.5?whiteGold:brassLight)
      })
      if(i>=4 && f.width>9) metalwork(p,f,b=>{
        panel(b,0,t-.49,.485,f.width,.83,i===5?flame:flare)
      })
    }
    if(i===1||i===3||i===5) service(p,last,m,i)
    if(i>=3){
      const pair=i-3
      for(const f of m.faces){
        if(Math.abs(f.nx)>.9){
          for(const s of both) buttress(p,f,s*(14+pair*.15),m.base,[157,187,215][pair],9,3.68)
        } else if(Math.abs(f.nz)>.9 && i===5){
          for(const s of both) buttress(p,f,s*16.68,181,220,5.95,1.96)
        }
      }
    }
    last=m
  }
  lantern(p)
}
