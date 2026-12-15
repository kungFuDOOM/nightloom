import {bays} from '../../borough/fronts.js'
import {tile as engraving} from '../../borough/iron/atlas.js'
import {place,material,drum,tile,panel,rail,rib,iron,brass,bronze,ivory,gilt,shade,opal} from './setting.js'
import {landing} from './landing.js'

const zinc=material(0xbac8c8,'zinc')
const blush=material(0xbd816e,'zinc')
const brassEdge=material(0xffb460,'zinc',1,-.68)
const dusk=material(0x35415a,'iron')
const glass=material(0x476476,'glass')
const ink=material(0x2b2b3b,'iron',.79)
const red=material(0xff4430,'glass',1,1.98)

// Continue a tower's structural order across the window map. Use the
// actual spacing of each face, including the short bays at clipped ends.
export function mullions(p,m,mode='reeds') {
  const bow=mode==='bow', chevron=mode==='lace'
  for(const f of m.faces) {
    if(f.arcWidth || f.width<7.4) continue
    const {w,cols,y0,h,rows}=bays(f)
    const edge=f.width*.5, top=m.top-.17
    if(rows<3) continue
    const cut=mode==='blush'?blush:bow?zinc:brass
    const freq=Math.max(2,Math.round(cols/(bow?4:5)))
    const fill=chevron?ink:mode==='blush'?rib:iron
    f.art=true
    if(chevron && edge>9) {
      p.face(f,Infinity,b=>{
        const count=Math.ceil((top-y0)/(f.width*1.77))
        const x=edge-.38
        for(let i=0;i<count;i++) {
          const y=y0+(top-y0)*i/count, z=y0+(top-y0)*(i+1)/count
          const a=(i%2?1:-1)*x
          b.quad([a-.27,y,.32],[a+.27,y,.32],[-a+.27,z,.32],[-a-.27,z,.32],cut)
        }
        panel(b,-x,(top+y0)/2,.31,.61,top-y0,bronze)
        panel(b,x,(top+y0)/2,.31,.61,top-y0,bronze)
      })
    }
    p.face(f,190,b=>{
      for(let i=0;i<=cols;i++) {
        if(i!==cols && i%freq!==0) continue
        const x=i===cols?edge-.14:i===0?-edge+.14:i*w-edge
        const span=i===cols||i===0?.28:.168
        const yy=(top+y0)/2
        panel(b,x,yy,.22,span,top-y0,cut)
        b.quad([x+span*.5,y0,.22],[x+span*.5,y0,0],[x+span*.5,top,0],[x+span*.5,top,.22],fill)
        b.quad([x-span*.5,y0,0],[x-span*.5,y0,.22],[x-span*.5,top,.22],[x-span*.5,top,0],fill)
      }
      for(let i=rows; i>=1; i-=bow?4:10) {
        const y=Math.min(y0+h*i,top)-.14
        panel(b,0,y,.255,f.width,.25,fill)
        panel(b,0,y+.137,.27,f.width,.073,cut)
      }
    })
    p.face(f,70,b=>{
      for(let i=1;i<cols;i+=freq) {
        const x=i*w-edge
        panel(b,x,(top+y0)/2,.101,.058,top-y0,zinc)
        panel(b,x,top-.52,.12,.083,.64,gilt)
      }
      if(chevron && edge>9) {
        const count=Math.ceil((top-y0)/(f.width*1.77))
        for(let i=0;i<count;i++) {
          const y=y0+(top-y0)*i/count, z=y0+(top-y0)*(i+1)/count
          const a=(i%2?1:-1)*(edge-.38)
          b.quad([a-.08,y,.341],[a+.08,y,.341],[-a+.08,z,.341],[-a-.08,z,.341],iron)
        }
      }
    })
  }
}

// Open crossing between two podiums. Each approach is reserved from roof
// services and lands on the two stone aprons at exactly the same level.
export function crossing(p,a,c,along,d,across=false) {
  const start=across?a.z+a.d*.5:a.x+a.w*.5
  const end=across?c.z-c.d*.5:c.x-c.w*.5
  const x=across?along:(start+end)*.5, z=across?(start+end)*.5:along
  const yaw=across?-Math.PI*.5:0
  const w=end-start
  const s=place(p,a,x,z,w+9,d+2,yaw)
  c.keepClear??=[]
  c.keepClear.push(a.keepClear.at(-1))
  s.solid(0,-.83,0,w,1.66,d,true)
  s.draw(Infinity,b=>{
    drum(b,0,-1.66,0,w,1.66,d,dusk,zinc,ink)
    for(const sign of [-1,1]) panel(b,0,-.161,(d*.5+.09)*sign,w,.284,ivory)
  })
  s.draw(190,b=>{
    for(const t of [-1,1]) {
      tile(b,t*(w*.5+1.81),.026,0,3.62,d+.48,zinc)
      tile(b,t*(w*.5+1.81),.047,0,3.62,d-1.34,rib)
      const z=(d*.5+.026)*t
      panel(b,0,-.817,z,w,1.19,glass)
      panel(b,0,-1.464,z+t*.025,w,.125,bronze)
      panel(b,0,-.303,z+t*.03,w,.051,brassEdge)
      const n=Math.ceil(w/2.2)
      for(let i=0;i<n;i++) {
        const left=-w*.5+i*w/n, right=left+w/n
        const y=i%2?-.27:-1.423, v=i%2?-1.423:-.27
        const q=z+t*.062
        b.quad([left,y,q],[right,v,q],[right,v+.13,q],[left,y+.13,q],brass)
      }
    }
    tile(b,0,.029,0,w,d-1.34,rib)
    for(const sign of [-1,1]) tile(b,0,.049,sign*(d*.5-.73),w,.074,gilt)
  })
  s.draw(70,b=>{
    const n=Math.ceil(w/.52)
    for(let i=1;i<n;i++) {
      const x=-w*.5+i*w/n
      tile(b,x,.053,0,.025,d-.21,bronze)
      if(!(i%3)) tile(b,x,-1.685,0,.093,-(d-.04),bronze)
    }
    for(const t of [-1,1]) {
      const z=t*(d*.5-.42)
      for(let i=-1;i<=1;i++) {
        const x=i*w*.32
        b.box(x,.393,z,.215,.787,.215,iron)
        b.box(x,.694,z,.224,.142,.227,opal)
      }
      for(const sign of [-1,1]) {
        const x=sign*(w*.5+1.81)
        tile(b,x,.066,t*(d*.5-.73),3.62,.061,brass)
        tile(b,x,.067,t*(d*.5-.645),3.62,.033,brass)
        tile(b,x+sign*1.59,.067,t*(d*.25-.443),.046,d/2-.888,brass)
      }
      for(let i=1;i<7;i++) tile(b,t*(w*.5+i*.5),.065,0,.022,d-1.93,bronze)
    }
  })
  s.draw(36,b=>{
    for(const t of [-1,1]) {
      const u=t*(w*.5+1.788)
      b.quad([u-.69,.082,.69],[u+.69,.082,.69],[u+.69,.082,-.69],[u-.69,.082,-.69],brass,engraving('medallion'))
    }
  },'iron')
  for(const t of [-1,1]) {
    rail(s,0,t*(d*.5-.19),w)
    const u=t*(w*.5+3.62)
    landing(p,t<0?a:c,{x:x+u*Math.cos(yaw),z:z-u*Math.sin(yaw),w:d,d:0,yaw:yaw-t*Math.PI/2},'bridge')
  }
}

// Cooling plenum under the crown. Raked, open ribs carry the lighting,
// so an oblique view looks through the cap to the sky between them.
export function lantern(p,m,height,mode='fan') {
  const w=m.w*.68,d=m.d*.58
  const s=place(p,m,m.x,m.z,w+1.6,d+1.6,m.yaw)
  const pair=mode==='pair', ridge=mode==='ridge'
  const h=height*(pair?.47:ridge?.59:.54), n=pair?4:ridge?7:5
  const bright=pair?blush:ridge?zinc:brass
  s.solid(0,h*.5,0,w,h,d,true)
  const fins=[]
  for(let i=0;i<n;i++) {
    const u=i/(n-1)-.5
    const len=height-h
    const reach=pair?len*(.48+1.04*Math.abs(u)):ridge?len*(1.08-.95*Math.abs(u)):len*(.68+u*.64)
    const x=u*(w-.77)
    const long=pair?d*.45:d*.72
    const z=pair?d*.13:0
    s.solid(x,h+reach*.5,z,.42,reach,long,true)
    fins.push([x,z,reach,long])
  }
  s.draw(Infinity,b=>{
    drum(b,0,0,0,w,h,d,dusk,ink)
    for(const [x,z,r,l] of fins) {
      const y=h+r
      b.quad([x,h,z+l*.5],[x,h,z-l*.5],[x,y,z-l*.5],[x,y,z+l*.5],bright)
      panel(b,x,h+r*.5,z+l*.5,.41,r,bright)
    }
    for(const sign of [-1,1]) panel(b,0,h-.37,sign*(d*.5+.13),w,.6,gilt)
  })
  s.draw(190,b=>{
    for(const [x,z,r,l] of fins) {
      drum(b,x,h,z-.05,.37,r,l-.12,iron,bright)
      panel(b,x,h+r*.5,z-l*.5-.028,.41,r,bright)
      panel(b,x,h+r*.5,z+l*.5+.043,.096,r,gilt)
    }
    for(const sign of [-1,1]) {
      for(let i=1;i<Math.ceil(h/.61)-1;i++) panel(b,0,i*.61,sign*(d*.5+.063),w,.16,zinc)
      b.box(sign*w*.5,h*.5,0,.22,h,d+.16,bronze)
      tile(b,0,h+.037,sign*(d/2-.16),w,.32,bright)
    }
  })
  s.draw(70,b=>{
    for(const [x,z,r,l] of fins) for(const sign of [-1,1]) {
      for(let i=0;i<5;i++) {
        const u=x+sign*.21, v=z+(i-2)*l*.19
        b.quad([u,h,v-.063],[u,h,v+.063],[u,h+r,v+.063],[u,h+r,v-.063],blush)
      }
      tile(b,x+.114*sign,h+r+.017,z,.051,l-.76,rib)
      panel(b,x,h+r-.18,z+sign*(l*.5+.07),.25,.24,opal)
    }
    for(const t of [-1,1]) {
      for(let i=0;i<4;i++) b.box((i-1.5)*w*.246,h*.5,t*(d*.5+.12),.12,h,.207,rib)
      for(let i=1;i<Math.ceil(h/.65)-1;i++)
        b.box(t*(w*.5+.125),i*.65,0,.093,.23,d-.17,shade)
      tile(b,0,h+.075,t*(d/2-.56),w-.6,.041,brass)
    }
  })
  // Grilles are inset into the plenum deck, below the amber service strip.
  s.draw(125,b=>{
    for(let i=1;i<n;i++){
      const left=fins[i-1][0]+.5, right=fins[i][0]-.5
      const count=Math.max(1,Math.floor(d/(right-left)*.57))
      const depth=Math.min(d*.58/count,(right-left)*.84)
      for(let j=0;j<count;j++){
        const z=(j+.5-count*.5)*depth
        b.quad([left,h+.045,z+depth*.466],[right,h+.045,z+depth*.466],
          [right,h+.045,z-depth*.466],[left,h+.045,z-depth*.466],zinc,engraving('fan'))
      }
    }
  },'iron')
  s.draw(36,b=>{
    const x=fins[0][0]+.42, z=-d*.424
    tile(b,x+.75,h+.036,z,1.49,.86,bronze)
    tile(b,x+.75,h+.051,z,1.34,.718,dusk)
    b.box(x+.29,h+.093,z,.061,.079,.21,brass)
    for(const t of [-1,1]) for(let i=0;i<9;i++) {
      const u=w*(i-4)*.096,v=t*(d*.5-.895)
      tile(b,u,h+.068,v,.274,.094,shade)
      tile(b,u,h+.073,v,.13,.063,gilt)
    }
  })
}

// A light and a lightning rod at the farthest corner of a high terrace.
export function aerial(p,m,rise) {
  const x=m.w*.19,z=-m.d*.18
  const s=place(p,m,m.x+x*Math.cos(m.yaw)+z*Math.sin(m.yaw),
    m.z-x*Math.sin(m.yaw)+z*Math.cos(m.yaw),3.24,3.24,m.yaw)
  s.solid(0,.82,0,1.62,1.64,1.62,true)
  s.solid(0,(rise+1.64)*.5,0,.276,rise-1.64,.276,true,0,.138)
  s.draw(Infinity,b=>{
    drum(b,0,0,0,1.62,1.64,1.62,rib,bronze)
    b.rod([0,1.64,0],[0,rise,0],.22,iron,5,.071,false)
    b.rod([0,rise-.35,0],[0,rise+.04,0],.146,red,4,.108,false)
  })
  s.draw(190,b=>{
    for(let i=1;i<=4;i++) {
      const y=rise*.17*i+1.41
      b.box(0,y,0,.51,.22,.48,i===3?gilt:bronze)
    }
    for(const t of [-1,1]) b.beam([0,rise*.427,0],[.71*t,1.58,-.73*t],.053,.052,brass)
  })
}
