import {bays} from '../../borough/fronts.js'
import {place,material,rail,drum,panel,tile,iron,bronze,brass,ivory,opal,gilt,shade,rib} from './setting.js'
import {bed} from './planting.js'

// Some upper storeys open on a cantilevered strip of garden. A continuous
// dark apron hides the drainage line. The ends return to the outer wall.
export function gallery(p,m,side,count,tone) {
  const faces=m.faces.filter(f=>f.width>8 && !f.arcWidth)
  const look=m.yaw+side*Math.PI*.5
  const f=faces.find(f=>Math.cos(f.yaw-look)>.999)
  if(!f) return
  const {rows,cols,w,h,y0}=bays(f), baysWide=Math.min(cols-1,Math.round(14/w))
  const span=baysWide*w, d=3.28
  // Leave a climbable run over the front door between the planted ends.
  const margin=Math.round((cols-baysWide)*.22)
  for(let i=0;i<count;i++) {
    const row=Math.round(rows*(i+1)/(count+1))
    const j=i%2?margin:cols-baysWide-margin
    const offset=w*(j+(baysWide-cols)*.5)
    const x=f.x+offset*f.nz+d*.5*f.nx, z=f.z-offset*f.nx+d*.5*f.nz
    const y=y0+h*row
    const s=place(p,null,x,z,span,d,f.yaw,y)
    p.solid(x,y-.243,z,span,.486,d,{yaw:f.yaw,tag:'balcony'})
    s.draw(Infinity,b=>drum(b,0,-.486,0,span,.486,d,ivory,bronze,rib))
    s.draw(190,b=>{
      panel(b,0,-.29,d/2+.034,span,.063,gilt)
      panel(b,0,-.375,d/2+.052,span,.029,bronze)
      for(const t of [-1,1]) {
        const a=t*(span*.5-.34)
        b.tri([a,-1.46,-d/2],[a,-.48,-d/2],[a,-.48,d*.36],bronze)
        b.quad([a-.19,-1.46,-d/2],[a+.19,-1.46,-d/2],[a+.09,-.488,d*.36],[a-.09,-.488,d*.36],iron)
      }
    })
    s.draw(70,b=>{
      // One bay is a pair of sliding doors. The sill is flush with the deck.
      b.push(baysWide%2?0:(i%2?1:-1)*w*.5,0,-d*.5)
      panel(b,0,1.327,.09,2.23,2.66,rib)
      for(const sign of [-1,1]) {
        panel(b,sign*.536,1.327,.107,.986,2.56,night)
        panel(b,sign*.518,1.367,.125,.826,2.289,steel)
        panel(b,sign*.116,1.381,.161,.058,.584,brass)
      }
      tile(b,0,.046,.442,2.37,.884,shade)
      b.pop()
      for(let i=1;i<baysWide;i++) {
        const x=w*i-span*.5
        tile(b,x,.024,0,.038,d,shade)
        panel(b,x,-.19,d/2+.032,.026,.364,bronze)
      }
      tile(b,0,.032,d/2-.19,span,.082,brass)
    })
    for(const t of [-1,1]) rail(s,t*(span/2-.114),0,d,Math.PI/2)
    bed(s,0,d/2-.76,span-1.16,tone,0,d/2)
  }
}

const claret=material(0x772f3f,'cloth'), malachite=material(0x315c56,'ceramic')
const lacquer=material(0x422b3a,'paint'), night=material(0x363044,'glass')
const lobby=material(0x634955,'glass',1,-.52), wash=material(0xb87b61,'glass',1,-.67)
const light=material(0xffac73,'glass',1,-1.36)
const steel=material(0x657884,'iron')
const sheen=material(0xd7b199,'glass',1,-.49)

// The same rising fan is cast in the door transoms, etched into the glass
// canopy, and woven into the arrivals carpet.
function fan(b,x,y,z,r,pale=false) {
  const base=[x,y,z]
  for(let i=0;i<11;i++) {
    const a=(i/11-.5)*Math.PI, t=a+.248
    const p=u=>[x+Math.sin(u)*r,y+Math.cos(u)*r*.87,z]
    b.tri(base,p(t),p(a),pale?i%2?light:brass:i%2?bronze:iron)
  }
}

function doors(b,x,level,metal,wood,style) {
  b.push(x,0,0)
  if(level===125) {
    panel(b,0,1.39,.121,2.18,2.78,night)
    for(const t of [-1,1]) {
      panel(b,t*.514,1.53,.159,.92,2.17,lobby)
      panel(b,t*.494,1.75,.178,.68,1.43,wash)
      panel(b,t*.498,.253,.157,.934,.286,metal)
      panel(b,t*1.13,1.63,.164,.213,3.26,wood)
    }
  } else if(level===70) {
    if(style===0 || style===1) fan(b,0,2.721,.19,1.04,true)
    else {
      for(let j=-4;j<=4;j++) {
        const h=.89-.109*Math.abs(j)
        panel(b,j*.223,2.744+.5*h,.19,.177,h,j%2?light:brass)
      }
    }
    panel(b,0,2.712,.202,2.18,.087,metal)
    for(const t of [-1,1]) {
      b.box(t*1.092,1.38,.148,.103,2.76,.14,metal)
      b.box(t*.071,1.35,.166,.106,2.7,.125,metal)
      b.box(t*.231,1.312,.279,.045,1.13,.053,brass)
      for(const y of [.78,1.78]) b.box(t*.231,y,.227,.051,.034,.152,bronze)
      panel(b,t*.61,1.26,.198,.732,.077,wood)
      panel(b,t*.572,.47,.198,.832,.107,metal)
      const u=t*.514
      b.quad([u-.314,1.421,.191],[u-.213,1.421,.191],[u+.276,2.357,.191],[u+.175,2.357,.191],sheen)
      b.quad([u-.32,1.698,.194],[u-.283,1.698,.194],[u+.167,2.465,.194],[u+.127,2.465,.194],ivory)
      panel(b,u,2.214,.193,.689,.048,metal)
    }
  } else {
    for(const t of [-1,1]) for(let i=0;i<7;i++) {
      const a=t*(.212+i*.094)
      panel(b,a,1.21,.226,.021,.33-Math.abs(i-3)*.068,brass)
    }
    if(x<=0) {
      panel(b,.68,1.627,.207,.23,.217,ivory)
      for(let i=0;i<3;i++) panel(b,.68,1.669-i*.045,.214,i===1?.135:.19,.025,rib)
    }
  }
  b.pop()
}

export function arrival(p,m,side,offset,depth,style) {
  const f=m.faces.find(f=>Math.cos(f.yaw-side*Math.PI*.5)>.999)
  const w=style===1?14.46:12.68, n=style===1?3:2
  const metal=style===3?steel:bronze
  const wood=style===1?malachite:style===2?lacquer:iron
  const felt=style===1?malachite:claret
  const edge=w/2,h=3.94
  f.street=true
  f.shopBlocks=[[offset-edge,offset+edge]]
  f.alley=false
  const x=f.x+offset*f.nz, z=f.z-offset*f.nx
  const a=place(p,null,x,z,w,depth,f.yaw)
  const extended=depth>2.5
  a.solid(0,h,depth*.5,w,.438,depth,true)
  a.light(0,h-.77,depth*.65,6.3,0xffbc74,.71)
  if(extended) for(const t of [-1,1]) a.solid((edge-.69)*t,1.85,depth-.631,.418,3.7,.424)
  if(extended && p.parkLife)
    p.parkLife.push({x:p.x+x+f.nz*2.28+f.nx*1.5,y:-19.05,z:p.z+z-f.nx*2.28+f.nz*1.5,
      yaw:f.yaw+Math.PI,role:'line',count:2})
  a.draw(Infinity,b=>{
    drum(b,0,h-.219,depth*.5,w,.438,depth,wood,metal,rib)
  })
  a.draw(190,b=>{
    panel(b,0,h-.08,depth+.029,w,.101,gilt)
    panel(b,0,h+.165,depth+.024,w,.079,brass)
    panel(b,0,2.388,.038,w,4.776,wood)
    if(extended) for(const sign of [-1,1])
      drum(b,sign*(edge-.69),0,depth-.631,.418,3.752,.424,metal)
  })
  for(const band of [125,70,36]) a.draw(band,b=>{
    const sides=n===2?[-1.37,1.37]:[-2.67,0,2.67]
    for(const x of sides) doors(b,x,band,metal,wood,style)
    if(band===125) {
      const l=extended?depth+1.76:1.39
      tile(b,0,.039,l*.5,5.14,l,felt)
      for(const sign of [-1,1]) {
        tile(b,sign*2.39,.061,l*.5,.061,l,brass)
        const x=sign*(edge-1.51)
        panel(b,x,1.862,.1,2.12,3.25,night)
        panel(b,x,1.866,.114,1.71,2.97,lobby)
        b.box(sign*(edge-2.845),1.96,.097,.204,3.92,.211,metal)
        b.box(sign*(edge-2.845),2.16,.228,.163,1.29,.107,opal)
      }
      tile(b,0,h-.23,depth-.29,w,.138,opal)
    } else if(band===70) {
      const r=depth+.051
      for(let i=0;i<=14;i++) panel(b,(i/14-.5)*(w-.095),h+.03,r,.051,.374,brass)
      for(const sign of [-1,1]) {
        const x=sign*(edge-1.51)
        panel(b,x,1.41,.17,1.92,.073,bronze)
        fan(b,x,1.72,.183,.798)
        panel(b,x,.42,.186,2.11,.27,rib)
        for(let j=-3;j<=3;j++) {
          const h=.45-.024*Math.abs(j)
          panel(b,x+j*.201,2.995,.169,.168,h,sign>0?gilt:brass)
        }
        b.box(x,1.871,.11,.037,2.989,.064,metal)
        panel(b,x,.72,.17,1.63,.14,metal)
        panel(b,x,.72,.192,1.48,.028,gilt)
        if(extended) {
          const a=sign*(edge-.69)
          for(const y of [.218,3.547]) b.box(a,y,depth-.631,.58,.354,.58,wood)
          b.box(a,1.887,depth-.406,.154,2.763,.049,brass)
          b.box(a,2.238,depth-.356,.108,.723,.076,light)
        }
      }
      for(let i=-5;i<=5;i++) {
        tile(b,i*w/12,h-.245,depth*.5,.083,-depth,brass)
        tile(b,i*w/12,h+.242,depth*.5,.123,depth,brass)
      }
      for(let i=-5;i<=5;i++) {
        const x=i*(w-1.77)/11, a=.27
        const q=(u,y)=>[x+u,h+y,depth+.073]
        b.quad(q(-a,-.124),q(0,.082),q(a,-.124),q(0,-.198),style===1?bronze:brass)
      }
    } else {
      for(let i=0;i<23;i++) {
        const l=(i-11)*.198
        tile(b,l,.065,.518,.045,.72,metal)
        tile(b,l,.066,extended?depth+1.54:1.17,.073,.101,brass)
      }
      for(let i=-5;i<=5;i++) {
        const x=i*w/12
        b.rod([x,h-.286,depth*.58],[x,h-.221,depth*.58],.087,opal,6)
      }
    }
  })
}
