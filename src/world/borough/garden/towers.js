import { rng } from '../../batch.js'
import { bays } from '../fronts.js'
import { around, bone, brass, bronze, deep, glaze, lamp, panel, parcel, sides, terraces } from './parcel.js'
import { frieze, marquee, ribs } from './relief.js'
import { lane } from './yards.js'
import { hip, northlights } from './works.js'

export {dayflower} from './lantern.js'

const copper={kind:'zinc',color:0xb47850}
const patina={kind:'iron',color:0x437675}
const sand={kind:'ceramic',color:0xe8b585}
const muted={kind:'iron',color:0x565365}

// Fan-shaped fins in the colour of the clay body of a fired tile.
// The high points along the avenue are a continuation of its piers.
function fins(p,m,high) {
  const y=m.top
  p.draw(Infinity,b=>{
    around(b,m,f=>{
      if(f.width<7)return
      const span=f.width*.41,n=Math.max(1,Math.floor(span/1.9))
      for(let j=-n;j<=n;j++){
        const x=span*j/n
        const t=y+high*(1-.62*Math.abs(j/n))
        b.quad([x-.47,y-2,.25],[x+.47,y-2,.25],[x+.27,t,.25],[x-.27,t,.25],sand)
      }
    })
  })
  p.draw(125,b=>{
    around(b,m,f=>{
      if(f.width<7)return
      const span=f.width*.41,n=Math.max(1,Math.floor(span/1.9))
      for(let j=-n;j<=n;j++){
        const x=span*j/n
        const t=y+high*(1-.62*Math.abs(j/n))
        for (const s of sides){
          b.quad([x+s*.47,y-2,.25],[x+s*.47,y-2,-.21],[x+s*.27,t,-.21],[x+s*.27,t,.25],copper)
        }
        b.tri([x-.29,y-1.46,.339],[x+.29,y-1.46,.339],[x,t,.339],patina)
        b.box(x,t,.02,.62,.22,.65,brass)
        b.box(x,t-.23,.31,.12,.39,.11,lamp)
      }
    })
  })
}

export function clayHouse(p) {
  const tower=terraces(p,
    ['copper',0,0,37,54,29,{cut:3.5}],
    ['copper',1.5,3,35.5,51,74,{cut:3}],
    ['copper',3.5,6,33.5,43,136,{cut:3}],
    ['clay',6.5,10,30.5,39,159,{cut:2.8}],
    ['umber',10.5,14,26.5,35,171,{cut:2.5,roof:false}])
  ribs(p,tower,'flame')
  marquee(p,tower[0],-1,0,12,1.19,0x614858)
  fins(p,tower[3],4.1)
  hip(p,tower[4],9.2)
  parcel(p,'honey',42,0,56,20,26)
  parcel(p,'red',42,25,56,54,45)
  lane(p,39.5,25,24,5,'tables')
}

function tiltedRoof(p,m) {
  const y=m.top, {x,z,w,d,points}=m
  const grade=.77, height=u=>190+(x+w/2-u)*grade
  const roof={kind:'tar',color:0x3e424d}
  const frame={kind:'iron',color:0x57716e}
  // Run every strip from eave to eave on the same grade. Subdivide
  // the first rounded corner and mirror it to fit both ends of the roof.
  const top=height(x)+.12
  function strip(offset,width,run) {
    const thickness=top+grade*run*.5-y
    p.solid(x,top-thickness*.5,z+offset,width,thickness,run,{yaw:Math.PI*.5,slope:-grade})
  }
  strip(0,d-2*m.round,w)
  // The seven glazed roof lights share a raised frame.
  p.solid(x,height(x)+.128,z+1.78,5.42,.2,23.62,{yaw:Math.PI*.5,slope:-grade})
  for(let i=1;i<points.length/4;i++){
    const [a,c]=points[i-1], [b,e]=points[i]
    const n=Math.ceil((b-a)/.44)
    for(let j=0;j<n;j++){
      const t=(j+.5)/n, run=2*(a+(b-a)*t-x)
      for(const s of sides) strip(s*(c+(e-c)*t-z),(c-e)/n,run)
    }
  }
  // Carry the mullions and floor heights of the last tier above the
  // common spring line. A copper fascia follows the oblique roof.
  for(const f of m.faces){
    f.cols=f.arcWidth?6:Math.round(f.width/2.42)
    f.rake=[height(f.x-f.width*.5*f.nz),height(f.x+f.width*.5*f.nz)]
  }
  m.rows=12
  p.draw(Infinity,b=>{
    for(let i=0;i<points.length;i++){
      const [a,c]=points[i],[e,g]=points[(i+1)%points.length]
      b.tri([x,height(x),z],[a,height(a),c],[e,height(e),g],roof)
    }
    around(b,m,f=>{
      const span=f.width, l=-span*.5, r=span*.5
      const ht=u=>height(f.x+u*f.nz)
      const {w,x0,cols}=bays(f)
      const fromLeft=ht(l),fromRight=ht(r)
      b.quad([l,fromLeft-.96,.15],[r,fromRight-.96,.15],[r,fromRight+.13,.15],[l,fromLeft+.13,.15],copper)
      for(let j=0;j<cols;j+=3){
        const u=x0+(j-.5)*w
        if(u<l-.01||u>r-.01)continue
        const top=ht(u)-.82
        b.box(u,(m.base+top)*.5,.064,.34,top-m.base,.238,frame)
      }
    })
  })
  p.draw(240,b=>{
    around(b,m,f=>{
      const l=-f.width/2,r=-l
      const a=height(f.x+l*f.nz), c=height(f.x+r*f.nz)
      b.quad([l,a-.16,.24],[r,c-.16,.24],[r,c+.02,.24],[l,a+.02,.24],brass)
      const {w,cols,x0}=bays(f)
      for(let j=0;j<cols;j+=3) {
        const u=x0+(j-.5)*w
        if(u<l-.01||u>r-.01)continue
        const top=height(f.x+u*f.nz)-.86
        panel(b,u,(m.base+top)*.5,.273,.104,top-m.base,brass)
      }
    })
    const left=x-w/2+6,right=x+w/2-6
    for(let j=-9;j<=9;j++) {
      const point=(u,delta)=>[u,height(u)+.143,z+j*1.43+delta]
      b.quad(point(left,-.078),point(left,.078),point(right,.078),point(right,-.078),
        j%3===0?copper:muted)
    }
  })
  p.draw(125,b=>{
    const rand=rng(m.seed+17)
    around(b,m,f=>{
      const top=u=>height(f.x+u*f.nz)
      for(const a of [.14,1.05,1.46]) {
        b.beam([-f.width/2,top(-f.width/2)-a,.25],[f.width/2,top(f.width/2)-a,.25],.124,.126,copper)
      }
    })
    for(let j=-3;j<=3;j++){
      const u=x+3.4*j, v=z+1.78
      for(const side of sides) {
        b.beam([u-1.61,height(u-1.61)+.24,v+side*2.71],[u+1.61,height(u+1.61)+.24,v+side*2.71],
          .178,.198,deep)
      }
      b.quad([u-1.54,height(u-1.54)+.22,v-2.7],[u+1.54,height(u+1.54)+.22,v-2.7],
        [u+1.54,height(u+1.54)+.22,v+2.7],[u-1.54,height(u-1.54)+.22,v+2.7],{kind:'glass',color:0x304458})
      b.box(u-1.55,height(u-1.55)+.23,v,.132,.154,5.31,copper)
    }
    // Thin soot repairs amid the seams, pulled downhill with the rain.
    for(let j=0;j<55;j++){
      const a=x+(rand()-.5)*28,c=z+(rand()-.5)*21
      const len=.53+rand()*2.93,e=c+.14+rand()*.51
      b.quad([a,height(a)+.067,c],[a+len,height(a+len)+.067,c],
        [a+len,height(a+len)+.067,e],[a,height(a)+.067,e],
        {kind:'tar',color:rand()<.5?0x4e4c55:0x302f3f})
    }
  })
}

export function shadow(p) {
  const tower=terraces(p,
    ['pearl',0,0,56,51,18,{round:5}],
    ['bottle',3,2,53,49,78,{round:9}],
    ['lagoon',7,6,49,43,134,{round:9}],
    ['lagoon',10,9,46,37,179,{round:7,roof:false,ledge:false}])
  tower[3].trim=false
  ribs(p,tower.slice(0,3),'shade')
  marquee(p,tower[0],0,1,14,3.91,0x27586a,'office')
  tiltedRoof(p,tower[3])
}

export function shoulder(p) {
  // The circular reading room can still be picked out high above
  // the rectangular north-light roof of the old clay packing hall.
  const tower=terraces(p,
    ['malt',0,0,33,54,22],
    ['coral',2,4,31,50,73,{cut:3}],
    ['bronzed',3,9,30,46,124,{round:8}],
    ['coral',4.5,14,28.5,38,139,{round:12}],
    ['bronzed',8,17.5,25,34.5,152,{round:8.5,roof:false}])
  ribs(p,tower.slice(1),'rail')
  frieze(p,tower[0],-1,0,'iris')
  const x=16.5,z=26
  tower[3].rows=4
  tower[4].rows=3
  for(const f of tower[4].faces)f.cols=20
  p.solid(x,153.2,z,19.8,2.4,19.8,{r:9.9})
  p.solid(x,154.86,z,21,.92,21,{r:10.5})
  p.solid(x,156.42,z,12,2.2,12,{r:6})
  // Match the pitch of the sixteen copper panels. The apothems give
  // the horizontal run from each eave to the little flat at the peak.
  const angle=Math.PI/16, inner=1.17*Math.cos(angle), outer=6.29*Math.cos(angle)
  const pitch=2.92/(outer-inner)
  function panelSlope(yaw,low,high,width) {
    const reach=(low+high)*.5
    const top=160.5-(reach-inner)*pitch
    const h=160.5-(low-inner)*pitch-157.52
    p.solid(x+Math.sin(yaw)*reach,top-h*.5,z+Math.cos(yaw)*reach,width,h,high-low,{yaw,slope:-pitch})
  }
  for(let j=0;j<16;j++) {
    const yaw=(2*j+1)*angle
    panelSlope(yaw,inner,3.25,1)
    panelSlope(yaw,3.25,outer,2.12)
  }
  p.solid(x,159.01,z,1.8,2.98,1.8,{r:.9})
  p.solid(x,162.15,z,.74,3.4,.74,{r:.37})
  p.draw(Infinity,b=>{
    b.rod([x,152,z],[x,154.4,z],9.62,deep,20,10.09)
    b.rod([x,154.4,z],[x,155.32,z],10.67,{kind:'tar',color:0x484050},20,10.27)
    b.rod([x,155.32,z],[x,157.52,z],6,{kind:'glass',color:0xbd7d60,glow:-.68},16)
    b.rod([x,157.52,z],[x,160.44,z],6.29,patina,16,1.17)
    b.rod([x,160.44,z],[x,163.85,z],.43,brass,7,.108)
    for(let j=0;j<20;j++) {
      b.push(x,0,z,j*Math.PI/10)
      b.box(0,145.53,8.51,.213,13,.32,brass)
      b.beam([0,148.34,8.45],[0,154.47,10.68],.271,.32,bronze)
      b.pop()
    }
  })
  p.draw(240,b=>{
    b.rod([x,154.33,z],[x,154.72,z],10.74,copper,20,10.64,false)
    b.rod([x,157.31,z],[x,157.57,z],6.37,bronze,16,6.45,false)
    for(let j=0;j<16;j++) {
      b.push(x,0,z,j*Math.PI/8)
      panel(b,0,156.4,6.06,.32,2.1,deep)
      b.quad([-.07,157.56,6.38],[.07,157.56,6.38],[.06,160.49,1.19],[-.06,160.49,1.19],brass)
      b.pop()
    }
  })
  p.draw(125,b=>{
    for(let j=0;j<20;j++){
      const t=j*Math.PI/10
      b.push(x,0,z,t)
      b.box(0,153.33,9.92,.189,1.54,.413,lamp)
      b.beam([0,155.37,6.1],[0,155.37,10.26],.095,.13,copper)
      b.pop()
    }
    for(const h of [124,127.75,135.25,139]){
      b.rod([x,h,z],[x,h+.26,z],12.24,patina,28,12.24,false)
    }
    // The small brass weathervane turns toward the river.
    b.push(x,162.82,z,-.54)
    b.box(0,0,0,4.54,.075,.078,brass)
    b.tri([-2.61,0,0],[-1.6,.37,0],[-1.6,-.37,0],brass)
    for(const s of sides) b.quad([1.39,0,0],[2.28,0,0],[2.68,s*.49,0],[1.84,s*.49,0],copper)
    b.sphere(0,.73,0,.24,.29,.24,brass,7,4)
    b.pop()
  })
  const shed=parcel(p,'kiln',39,0,56,32,17,{roof:false})
  northlights(p,shed,3)
  parcel(p,'plum',39,37,56,54,33)
  lane(p,36,1,30,6,'freight')
}

function mast(p,x,y,z) {
  const end=y+41
  const oxide={kind:'iron',color:0x9a483e}
  for(let i=0;i<8;i++){
    const h=29*(i+.5)/8
    const side=Math.SQRT2*(4.18-h*.117)+.29
    p.solid(x,y+h,z,side,29/8,side)
  }
  p.solid(x,y+5.63,z,7.46,.64,7.46)
  p.solid(x,y+35,z,1.08,12,1.08,{r:.54})
  const point=(t,h)=>[x+Math.sin(t)*(4.18-h*.117),y+h,z+Math.cos(t)*(4.18-h*.117)]
  p.draw(Infinity,b=>{
    for(let j=0;j<4;j++) {
      const t=j*Math.PI/2+Math.PI/4
      b.beam(point(t,0),point(t,29),.39,.45,oxide)
      b.beam(point(t,13.7),point(t+Math.PI/2,13.7),.31,.35,deep)
    }
    b.rod([x,y+27.2,z],[x,end,z],.92,oxide,7,.146)
    b.rod([x,end,z],[x,end+.67,z],.274,{kind:'light',color:0xff412e,glow:-1.8},6,.16)
    b.box(x,y+5.63,z,7.46,.64,7.46,patina)
  })
  p.draw(125,b=>{
    for(let j=0;j<4;j++) {
      const t=j*Math.PI/2+Math.PI/4
      for(let k=0;k<8;k++){
        const a=k*3.6, c=(k+1)*3.6
        b.beam(point(t,a),point(t+Math.PI/2,c),.139,.131,oxide)
        b.beam(point(t,c),point(t+Math.PI/2,a),.133,.108,oxide)
        b.beam(point(t,c),point(t+Math.PI/2,c),.152,.153,muted)
        b.beam(point(t,c-1.8),point(t+Math.PI/2,c-1.8),.075,.093,muted)
      }
      b.push(x,y,z,j*Math.PI/2)
      b.box(0,11,2.44,.81,3.8,.264,bone)
      b.box(0,5.19,3.68,.27,.27,.21,lamp)
      b.pop()
    }
    for(const [h,r] of [[30,.87],[34,.66],[38,.43]]){
      b.rod([x,y+h,z],[x,y+h+1.76,z],r,bone,7,r-.09,false)
    }
  })
  p.draw(70,b=>{
    for(const s of sides)b.box(x+s*.294,y+12,z,.097,24,.087,deep)
    for(let j=0;j<62;j++)b.box(x,y+.38*j,z,.684,.057,.07,bronze)
    for(const s of sides){
      b.rod([x,y+6.5,z+s*3.24],[x,y+6.7,z+s*4.19],.48,muted,11,1.12)
      b.rod([x,y+6.72,z+s*4.18],[x,y+6.74,z+s*4.33],.36,bone,11,.14)
    }
  })
}

export function telegraph(p) {
  const tower=terraces(p,
    ['flint',0,0,56,32,31],
    ['umber',5,2,49,30,72,{cut:3}],
    ['umber',10,4,36,28,113,{cut:4}],
    ['ecru',13,7,33,25,128,{cut:3}],
    ['umber',16,10,30,22,134,{roof:false}])
  ribs(p,tower.slice(1),'flame')
  fins(p,tower[3],2.76)
  frieze(p,tower[0],0,-1,'iris')
  mast(p,23,134,16)
  parcel(p,'currant',0,38,14,54,21)
  parcel(p,'honey',14,38,27,54,18)
  parcel(p,'cork',27,38,42,54,31)
  parcel(p,'rose',42,38,56,54,24)
  lane(p,3,35,40,6,'wash',true)
}
