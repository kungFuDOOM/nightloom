import {bays} from '../../borough/fronts.js'
import {place,material,drum,tile,panel,brass,bronze,iron,rib,opal,gilt,ivory,shade} from './setting.js'

const glass=material(0x364d60,'glass')
const mat=material(0x643842,'cloth')
const lit=material(0xffb568,'glass',1,-1.08)
const bronzeGlass=material(0x876859,'glass',.84,-.38)

// Land at a real bay, even with the top floors turned across the original
// street grid. The nearest unobstructed bay may be off the patio axis.
function findDoor(p,roof,site,shift) {
  const c=Math.cos(site.yaw), s=Math.sin(site.yaw)
  const x=site.x+c*shift-s*site.d/2,z=site.z-s*shift-c*site.d/2
  let best=null,score=Infinity
  for(const m of p.masses) {
    if(m.base!==roof.top) continue
    for(const f of m.faces) {
      const inward=f.nx*s+f.nz*c
      if(inward<.85 || f.width<5 || f.arcWidth) continue
      const d=((x-f.x)*f.nx+(z-f.z)*f.nz)/inward
      if(d<.75 || d>17) continue
      const {x0,w,cols}=bays(f)
      for(let i=0;i<cols;i++) {
        const u=x0+i*w
        if(Math.abs(u)+1.53>f.width/2) continue
        const a=f.x+u*f.nz,b=f.z-u*f.nx
        const length=(x-a)*s+(z-b)*c, delta=Math.abs((x-a)*c-(z-b)*s)
        if(length<.85 || delta>site.w*.32 || length+delta*2>=score) continue
        best={x:a,z:b,yaw:f.yaw,length,f}
        score=length+delta*2
      }
    }
  }
  return best
}

function entrance(t) {
  t.solid(0,2.876,.645,3.16,.152,1.29,true)
  t.light(0,2.12,.85,4.15,0xffc68e,.56)
  t.draw(125,b=>{
    drum(b,0,.03,.101,2.36,2.72,.243,iron)
    b.box(0,2.876,.645,3.16,.152,1.29,bronze)
    for(const s of [-1,1]) panel(b,s*.53,1.323,.242,.953,2.436,glass)
    panel(b,0,2.637,.247,2.15,.201,lit)
    tile(b,0,.09,.941,2.21,1.35,mat)
  })
  t.draw(70,b=>{
    b.box(0,2.799,1.184,3.15,.029,.093,gilt)
    for(const s of [-1,1]) {
      b.box(s*1.091,1.388,.239,.123,2.726,.107,brass)
      b.box(s*.046,1.316,.236,.044,2.492,.061,bronze)
      b.box(s*.196,1.299,.331,.041,.816,.048,brass)
      for(const y of [.967,1.65]) b.box(s*.196,y,.292,.04,.044,.143,brass)
      b.box(s*.533,.188,.248,.96,.248,.031,bronze)
      panel(b,s*.543,1.312,.251,.87,.064,ivory)
      panel(b,s*.543,1.176,.252,.87,.018,brass)
      tile(b,s*1.02,.102,.954,.03,1.21,brass)
      b.beam([1.49*s,2.218,.018],[1.49*s,2.807,1.15],.072,.074,rib)
      b.box(s*1.382,1.71,.082,.132,.735,.185,bronze)
      b.box(s*1.382,1.71,.196,.116,.59,.077,opal)
    }
  })
  t.draw(36,b=>{
    for(let i=0;i<7;i++) tile(b,0,.104,.382+i*.049,2.1,.02,rib)
    for(let i=0;i<12;i++) tile(b,0,2.961,.14+i*.088,3.08,.024,rib)
    tile(b,0,.104,1.481,2.06,.037,brass)
    // One card beside the latch and a strip of old gold leaf in the glass.
    panel(b,-.42,1.537,.272,.258,.173,ivory)
    for(let i=0;i<3;i++) panel(b,-.42,1.49+i*.054,.278,.16-.029*i,.014,iron)
    for(const s of [-1,1]) for(let j=0;j<4;j++)
      panel(b,s*(.43+j*.065),1.829,.256,.028,.26-Math.abs(1.5-j)*.114,gilt)
  })
}

function headhouse(p,m,site,shift) {
  const c=Math.cos(site.yaw), s=Math.sin(site.yaw)
  const x=site.x+c*shift-s*(site.d/2+5.24), z=site.z-s*shift-c*(site.d/2+5.24)
  const extent=f=>Math.abs(c*f.nx-s*f.nz)*3.88+Math.abs(s*f.nx+c*f.nz)*2.84
  const inside=f=>(x-f.x)*f.nx+(z-f.z)*f.nz+extent(f)<-.57
  const outside=f=>(x-f.x)*f.nx+(z-f.z)*f.nz-extent(f)>.74
  if(!m.faces.every(inside))return
  if(p.masses.some(a=>a.top>m.top && a.base<m.top+4 && !a.faces.some(outside))) return
  const t=place(p,m,x,z,7.76,5.68,site.yaw)
  t.solid(0,1.76,0,7.12,3.52,5.08,true)
  t.draw(Infinity,b=>drum(b,0,0,0,7.12,3.52,5.08,bronzeGlass,bronze))
  t.draw(125,b=>{
    drum(b,0,3.35,0,7.55,.28,5.46,iron,bronze,shade)
    for(const side of [-1,1]) {
      b.box(side*3.5,1.684,0,.218,3.37,5.22,rib)
      b.box(side*2.41,1.676,2.552,.118,3.352,.14,brass)
      b.box(side*1.601,1.676,2.552,.118,3.352,.14,brass)
      panel(b,side*2.489,1.218,2.569,1.68,.057,opal)
    }
    for(let i=0;i<4;i++) panel(b,0,1.18+i*.389,-2.556,7.05,.257,bronze)
    panel(b,0,3.31,2.59,7.13,.075,gilt)
  })
  return {x:x+s*2.54,z:z+c*2.54,length:2.7,yaw:site.yaw}
}

export function landing(p,m,s,theme) {
  const shift=theme==='tea'?s.w*.285:theme==='cascade'?-s.w*.21:0
  const door=findDoor(p,m,s,shift)??(theme!=='bridge' && headhouse(p,m,s,shift))
  if(!door) return
  if(door.f) door.f.art=true
  const u=Math.sin(s.yaw), v=Math.cos(s.yaw), d=door.length
  const entry=place(p,m,door.x+u*d*.5,door.z+v*d*.5,4.52,d+1.21,s.yaw)
  entrance(place(p,m,door.x,door.z,3.16,1,door.yaw))
  entry.draw(125,b=>{
    tile(b,0,.022,0,3.84,d,iron)
    tile(b,0,.046,0,3.58,d,material(0x958686))
  })
  entry.draw(70,b=>{
    for(const sign of [-1,1]) tile(b,sign*1.74,.064,0,.033,d,brass)
    const n=Math.ceil(d/.77)
    for(let i=1;i<n;i++) tile(b,0,.062,(i/n-.5)*d,3.46,.02,shade)
  })
}
