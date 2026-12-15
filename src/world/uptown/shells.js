import { portico } from './portico.js'
import { bays } from './cladding.js'

const trims={
  docks:[0x744553,0xb18a70,0x536b68,0x865156],
  opera:[0x436365,0xc59a81,0x67918a,0xcaaf90],
  parade:[0x884456,0xddad7a,0xba886c,0xb36c57],
  park:[0x4f7676,0x967e7d,0xceab8a,0x926456],
  exchange:[0x8c9298,0x496675,0xb08379,0x5c6177]
}
const slate=[0x61525e,0x58566c,0x716371,0x595565,0x725665,0x635e74]
export const dye=(color,gain=1)=>[
  Math.min(1,(color>>16)*gain/255),
  Math.min(1,((color>>8)&255)*gain/255),
  Math.min(1,(color&255)*gain/255)
]
export function paints(r) {
  const alloy=r.type==='glass'||r.type==='office'
  const trim=trims[r.district][(r.key>>>2)%4]
  const edge=alloy?'iron':'stone'
  const tint=alloy?trim:r.color
  return {
    coping:{kind:edge,color:dye(trim,1.16)},
    rail:{kind:edge,color:trim},
    lintel:{kind:'stone',color:dye(tint,1.12)},
    lip:{kind:'zinc',color:dye(trim,1.24)},
    shade:{kind:edge,color:dye(tint,.56),ao:.76},
    base:{kind:'stone',color:dye(tint,.81)},
    roof:{kind:alloy&&r.seed%3===1?'zinc':'tar',color:slate[r.seed%6]}
  }
}

// Dress around the four walls. Every edge mitres with the next, including
// the inside of the parapet the player can put a foot on.
function fold(b,w,y,steps) {
  for(let j=1;j<steps.length;j++){
    const [h,a]=steps[j-1], [i,c,p]=steps[j]
    b.quad([-w-a,y+h,a],[w+a,y+h,a],[w+c,y+i,c],[-w-c,y+i,c],p)
  }
}
function parapets(kit,r) {
  const {top,faces,palette:p,type}=r
  const home=type==='home', glass=type==='glass'||type==='office'
  const reach=home?.365:glass?.115:type==='deco'?.31:.196
  const y0=home?-.26:-.15
  kit.draw(Infinity,b=>{
    for(const f of faces) {
      b.push(f.x,0,f.z,f.yaw)
      fold(b,f.width*.5,top,[
        [y0,0],[.024,reach,p.shade],[.4,reach,glass?p.rail:p.lintel],
        [.4,-.28,p.coping],[-.018,-.28,p.shade]
      ])
      b.pop()
    }
  })
  kit.draw(127,b=>{
    for(const f of faces) {
      b.push(f.x,0,f.z,f.yaw)
      fold(b,f.width*.5,top,[
        [.235,reach],[.289,reach+.066,p.shade],[.384,reach+.066,p.coping],[.4,reach,p.lip]
      ])
      if(home||type==='deco')fold(b,f.width*.5,top,[
        [y0-.14,0],[y0-.112,.105,p.shade],[y0-.016,.105,p.rail],[y0+.073,.042,p.lintel]
      ])
      b.pop()
    }
  })
}

// Transmitted colour and silvering for the curtain walls. A building
// keeps its glass order right up through the mechanical levels, even as
// bay widths and floor heights change. Profiles are keyed by street block.
const glazing={
  '3/3':{coat:[1.36,.917,.979,.087],pitch:2.69,fill:[.89,.74]},
  '2/4':{coat:[.67,1.229,1.364,.139],pitch:2.264,fill:[.938,.947]},
  '3/4':{coat:[.665,1.363,1.071,.082],pitch:3.128,fill:[.832,.874]},
  '2/5':{coat:[.819,.878,1.191,-.096],pitch:3.672,fill:[.963,.629]},
  '1/6':{coat:[1.371,1.084,.755,.117],pitch:1.94,fill:[.794,.915]},
  '2/6':{coat:[.697,1.139,1.217,-.096],pitch:2.865,fill:[.94,.823]},
  '3/6':{coat:[1.24,.858,1.283,.067],pitch:2.511,fill:[.892,.708]}
}
export function shells(kit) {
  for(const r of kit.lots) {
    const {x,z,w,d,base,top,ground,type,color}=r
    const p=r.palette=paints(r)
    const hall=r.k===1&&r.n===4
    const glass=glazing[r.k+'/'+r.n]
    kit.draw(Infinity,b=>{
      const a=x-w*.5, c=x+w*.5,l=z-d*.5,h=z+d*.5
      b.quad([a,top,h],[c,top,h],[c,top,l],[a,top,l],p.roof)
    },'decks')
    for(const f of r.faces) {
      const foot=ground?-14.25:base
      const profile={...f,type,color,base:foot,top,key:r.key}
      const grid=bays({...profile,seed:r.key})
      if(glass&&(type==='glass'||type==='office')){
        profile.coat=glass.coat
        if(type==='glass'){
          grid.cols=Math.round(f.width/glass.pitch)
          grid.xFill=glass.fill[0]
          grid.yFill=glass.fill[1]
        }
      }
      const span=f.width*.5
      f.grid={...grid,base:foot,pitch:f.width/grid.cols,rise:(top-foot)/grid.rows}
      if(!hall)kit.wall({...profile,...grid})
      if (ground)kit.face(f,Infinity,b=>{
        b.quad([-span,base,0],[span,base,0],[span,foot,0],[-span,foot,0],p.base)
      })
    }
    if(hall)portico(kit,r)
    parapets(kit,r)
  }
}
