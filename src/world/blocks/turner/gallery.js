import {rng} from '../../batch.js'
import {bracket} from './front.js'
import {mid,signs,floor,panel,pier,ink,patina,blue,brass,clay,ox,material,lamp} from './drawing.js'

const wood=material(0xa35f42,'wood')
const ochre=material(0xcf843e,'cloth'), linen=material(0xe5c598,'cloth'), dark=material(0x80414b,'cloth')
const soil=material(0x452b36,'sand'), bark=material(0x795344,'wood')
const leaves=[0x6d853f,0xb6a144,0xed9945,0xc36537,0x486748,0x65834c,0xdec259].map(c=>material(c,'leaf'))

// Long sliding double doors on the loading floors, side-hinged ones on the
// terraces. Small transoms restore the sill-to-lintel rhythm of the works.
export function door(s,x,y,height,service=false) {
  const {kit,b,tone:t}=s
  const w=service?1.974:1.581
  const cap=service?2.71:2.58
  panel(kit.art,x,y+.052,.214,w,cap,{glow:service?.32:.65},kit.storefronts.tiles.doors[service?6:1])
  for(const sign of signs)pier(b,x+sign*(w*.5+.056),y,.147,height,.282,t.sash)
  b.box(x,y+.051,.214,w+.349,.102,.428,t.trim)
  b.box(x,y+cap+.081,.19,w+.284,.115,.381,t.sash)
  const fanlight=height-cap-.137
  panel(b,x,y+cap+.137,.174,w,fanlight,service?blue:lamp)
  for(const k of [-1,0,1])panel(b,x+w*k*.23,y+cap+.135,.205,.067,fanlight,ink)
  b.box(x,y+height-.035,.215,w+.45,.134,.43,t.trim)
  b.box(x,y+height+.045,.367,w+.55,.076,.75,t.sash)
  s.contact(x,y,.25,1.21,.542,.482)
  s.detail(g=>{
    for(const sign of signs)g.box(x+.137*sign,y+1.11,.249,.043,.405,.072,brass)
    if(service){
      const u=x+w*.5+.291
      g.box(u,y+1.191,.116,.209,.273,.231,blue)
      panel(g,u,y+1.189,.24,.138,.099,lamp)
      g.box(u,y+.526,.082,.046,1.054,.128,patina)
    }
  })
}

function cluster(b,x,y,z,spread,random) {
  const leaf=leaves[Math.floor(random()*leaves.length)]
  const h=spread*(.973+random()*.531)
  const nx=x+(random()-.5)*spread, nz=z+(random()-.5)*spread
  const base=[x,y,z],tip=[nx,y+h,nz]
  const rim=[]
  for(let j=0;j<5;j++){
    const angle=j*2*Math.PI/5
    const w=spread*(random()*.36+.57)
    rim.push([x+w*Math.cos(angle),y+h*(.29+random()*.477),z+w*Math.sin(angle)])
  }
  for(let j=0;j<5;j++){
    const p=rim[j],q=rim[(j+1)%5]
    b.tri(p,tip,q,leaf)
    b.tri(q,base,p,leaves[4])
    // Warm, ragged outer leaves break up the low facets of the mass.
    if(j===0||j===3) {
      const o=[p[0]+(p[0]-x)*.46,p[1]+spread*(.47-random()*.67),p[2]+(p[2]-z)*.47]
      const c=[tip[0]*.62+p[0]*.38,tip[1]*.62+p[1]*.38,tip[2]*.62+p[2]*.38]
      const f=leaves[Math.floor(random()*leaves.length)]
      b.tri(c,o,q,f)
      b.tri(q,o,c,f)
    }
  }
}

export function greenery(b,x,y,z,w,seed,tree=false) {
  const random=rng(seed), d=tree?.681:.328
  const h=tree?.457:.256
  b.box(x,y+h*.5,z,w,h,d,tree?wood:clay)
  b.box(x,y+h-.038,z,w+.065,.096,d+.049,tree?bark:ox)
  b.quad([x-w*.47,y+h+.018,z+d*.425],[x+w*.47,y+h+.018,z+d*.425],
    [x+w*.47,y+h+.018,z-d*.425],[x-w*.47,y+h+.018,z-d*.425],soil)
  if(tree) {
    for(const k of signs)b.box(x+w*k*.366,y+.212,z,.079,.421,d+.037,ink)
    const u=x+w*.14,v=y+h+1.275
    b.rod([x,y+h,z],[u,v,z],.063,bark,5,.027,false)
    for(const k of [-1,0,1]){
      const end=[u+k*.35,v+random()*.637,z+random()*.388-.19]
      b.rod([mid(u,x),v-.552,z],end,.031,bark,4,.015,false)
      cluster(b,end[0],end[1]-.312,end[2],.461,random)
      cluster(b,end[0]-.105,end[1]-.161,end[2],.351,random)
    }
  }
  for(let j=0;j<7;j++){
    const u=x+w*(j/7-.434)
    const height=(.134+random()*.202)*(tree?1.58:1)
    cluster(b,u,y+h-.016,z+d*(random()-.5)*.91,height,random)
    if(j===1||j===5)cluster(b,u,y+h*.49,z+d*.525,height*.7,random)
  }
}

// Striped canvas runs down to a straight bar. The ribbon underneath is
// folded back along both ends, and a pair of stays reach the jambs.
export function canopy(s,x,y,w,d,color=dark) {
  const {b}=s
  const high=y+3.288,low=y+2.661
  const layers=[[-.5,color],[-.46,linen],[-.42,color],[-.39,linen],[-.381,color],[.381,linen],
    [.39,color],[.42,linen],[.46,color],[.5]]
  for(let j=1;j<layers.length;j++){
    const [u,m]=layers[j-1],v=layers[j][0]
    const l=x+u*w,r=x+v*w
    const a=[l,low,d],c=[r,low,d],e=[r,high,.134],g=[l,high,.134]
    b.quad(a,c,e,g,m)
    b.quad(g,e,c,a,m)
    panel(b,mid(l,r),low-.188,d,r-l,.188,m)
  }
  b.box(x,low-.18,d,w+.017,.047,.031,linen)
  b.box(x,high,.124,w+.183,.157,.239,patina)
  for(const sign of signs){
    const u=x+w*sign*.486
    b.beam([u,y+1.91,-.026],[u,low,d],.045,.055,blue)
    b.beam([u,high,.137],[u,low,d],.047,.054,patina)
  }
  s.box(x,low+.214,d*.5,w,.421,d)
}

function rail(s,x,y,w,d) {
  const {b,tone:t}=s
  const count=Math.ceil(w/1.68)
  for(const h of [.265,1.018]) {
    b.box(x,y+h,d,w+.088,.078,.08,h>1?t.trim:t.sash)
    for(const k of signs)b.box(x+k*w*.5,y+h,d*.5,.066,.068,d,t.sash)
  }
  for(let j=0;j<=count;j++){
    const u=x+w*(j/count-.5)
    b.rod([u,y,d],[u,y+1.052,d],.055,t.sash,4,.055,false)
  }
  s.box(x,y+.522,d,w,1.044,.082)
  s.detail(g=>{
    const strap=(u,v)=>{
      g.quad([u,y+.23,d],[u+.049,y+.23,d],[v+.049,y+1.022,d],[v,y+1.022,d],patina)
      g.quad([v,y+1.022,d],[v+.049,y+1.022,d],[u+.049,y+.23,d],[u,y+.23,d],patina)
    }
    const n=count*6
    for(let j=1;j<n;j++) {
      const u=x+w*(j/n-.5)-.024
      strap(u,u+(j%3-1)*.12)
    }
    for(const k of signs)for(let j=1;j<5;j++) {
      const u=x+k*w*.5,v=d*j/5
      g.rod([u,y+.269,v],[u,y+1.03,v],.027,patina,3,.027,false)
    }
  })
}

export function gallery(s,x,row,w,drop,shade=false) {
  const {b,tone:t}=s
  const y=floor(row)+.039,d=drop
  b.box(x,y-.126,d*.5,w,.244,d,t.sash)
  b.box(x,y-.12,d,w+.087,.27,.113,t.trim)
  panel(b,x,y-.128,d+.071,w-.064,.074,ink)
  const pitch=s.nx?s.r.d/4:s.r.w/(s.print?4:3)
  const supports=s.print&&w>5?[-1,0,1]:[-1,1]
  for(const k of supports) {
    const span=0.5*pitch*(supports.length-1)
    bracket(b,x+k*(w/2-.168),y-.222,d,1.24,t.sash,x+k*(span-.189))
  }
  s.solid(x,y-.119,d*.5,w,.244,d)
  rail(s,x,y,w-.149,d-.051)
  if(shade)canopy(s,x,y,w-.094,d-.098,row<6?ochre:dark)
  s.detail(g=>{
    for(const k of w>5?[-1,1]:[-1]){
      const u=x+k*(w/2-1.057)
      greenery(g,u,y+.778,d+.177,1.256,row*631+k)
      for(const sign of signs)g.box(u+sign*.467,y+.738,d+.113,.084,.07,.488,ink)
    }
  })
}
