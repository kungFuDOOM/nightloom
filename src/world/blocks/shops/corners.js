import { rng } from '../../batch.js'

// Enamel, pinstripe, painted metal roof and the tint of a corrugated door.
const colors=[
  [0x346775,0xf2af4b,0x628b91,[.82,1.29,1.38]],
  [0xa54836,0xf7bb68,0x7d4945,[1.67,1.03,.91]],
  [0xe29630,0x6a382f,0xb56133,[1.87,1.43,.82]],
  [0x327768,0xe7cd9b,0x559a80,[.83,1.61,1.18]],
  [0x723049,0xd39851,0x96454e,[1.5,.88,.96]],
  [0xd8b37d,0x8b5840,0xb58e68,[1.55,1.43,1.19]],
  [0x353e51,0xc88a5d,0x655c5b,[1.01,1.05,1.08]]
].map(([base,accent,roof,tint])=>({
  enamel:{color:base,kind:'paint'},edge:{color:accent,kind:'paint'},
  roof:{color:roof,kind:'zinc'},tint
}))
const local={
  'Blue hoist':0,'Electric wire':2,'The dye works':3,'Ice works':0,
  'Clock cafe':1,Turner:3,Baths:0,Shortwave:1,'Grove hotel':4,
  Alhambra:4,Upstairs:0,January:3,'Night owl':0,'Machine parts':2
}
const shadow={color:0x3b3142,kind:'iron',ao:.78}
const light={color:0xffc475,glow:1.19}
const sides=['+z','+x','-z','-x']

// Each edge meets the adjoining street at a mitre or a curved return.
// Only the right elevation draws the shared sweep around a corner.
function canopy({b,f},profile,left,right,round){
  const half=f.width*.5
  const l=z=>-half-(!round&&left?z:0),r=z=>half+(!round&&right?z:0)
  for(let i=1;i<profile.length;i++){
    const [y,z]=profile[i-1],[h,t,style]=profile[i]
    b.quad([l(z),y,z],[r(z),y,z],[r(t),h,t],[l(t),h,t],style)
    if(h!==y){
      if(!left)b.quad([-half,y,0],[-half,y,z],[-half,h,t],[-half,h,0],style)
      if(!right)b.quad([half,y,z],[half,y,0],[half,h,0],[half,h,t],style)
    }
    if(!round||!right)continue
    const at=(y,z,k)=>[half+z*Math.sin(k*Math.PI/10),y,z*Math.cos(k*Math.PI/10)]
    for(let k=0;k<5;k++){
      const a=at(y,z,k),c=at(h,t,k+1)
      if(z!==0)b.tri(a,at(y,z,k+1),c,style)
      if(t!==0)b.tri(a,c,at(h,t,k),style)
    }
  }
}

export function streetTrim(d){
  const {b,f}=d, {r}=f
  const num=sides.indexOf(f.dir)
  function exposed(j){
    const dir=sides[(num+j+4)%4]
    return num>=0&&(r.street?.[dir]||r.court===dir||r.dock===dir||r.stoop===dir||r.retail===dir)
  }
  const left=exposed(-1),right=exposed(1)
  const factory=r.use==='mill'||r.use==='yard',deco=r.use==='deco'
  const random=rng(r.seed+10568)
  const index=local[r.id]??Math.floor(random()*colors.length)
  const {enamel,edge,roof,tint}=colors[index]
  const cinema=r.awning===2
  const industrial=factory&&r.awning===undefined
  const arcade=deco&&r.awning===undefined&&random()<.56
  const freight=industrial&&random()<.52
  if(cinema){
    if(f.store!=='retail')d.ledge(0,f.width,3.48,3.96,1.26)
    canopy(d,[[3.48,0],[3.48,1.19,shadow],[3.56,1.26,edge],[3.61,1.26,light],
      [3.87,1.26,enamel],[3.94,1.26,edge],[3.96,.11,roof],[3.96,0,roof]],left,right,true)
  }else if(freight){
    const z=index%2?1.274:.969
    d.ledge(right?z*.5:0,f.width+(right?z:0),3.59,3.964,z)
    canopy(d,[[3.59,0],[3.59,z-.16,shadow],[3.68,z,roof],[3.844,z,enamel],
      [3.908,z,edge],[4,.085,roof],[4,0,roof]],left,right,false)
  }else if(arcade||r.awning===9||r.awning===6){
    d.ledge(0,f.width,3.812,4.016,1.04)
    canopy(d,[[3.812,0],[3.812,.94,shadow],[3.879,1.082,edge],
      [3.963,1.082,enamel],[4.016,.982,edge],[4.016,0,roof]],left,right,true)
  }else if(industrial||deco||r.retail||random()<.34){
    d.cover(0,f.width,3.841,3.999,.329)
    canopy(d,[[3.841,0],[3.841,.215,shadow],[3.923,.329,enamel],
      [3.999,.329,edge],[3.999,0,roof]],left,right,false)
  }

  // A two-sided painted iron column at the corner on the busier streets.
  if(f.dir&&right&&(freight||deco||r.retail)){
    const x=f.width*.5
    const post=(bottom,top,w,z,style)=>{
      const a=x-w
      b.quad([a,bottom,z],[x+z,bottom,z],[x+z,top,z],[a,top,z],style)
      b.quad([x+z,bottom,z],[x+z,bottom,-w],[x+z,top,-w],[x+z,top,z],style)
      b.quad([a,bottom,0],[a,bottom,z],[a,top,z],[a,top,0],style)
      b.quad([x+z,bottom,-w],[x,bottom,-w],[x,top,-w],[x+z,top,-w],style)
      b.quad([a,top,z],[x+z,top,z],[x+z,top,-w],[a,top,-w],style)
    }
    const h=cinema?3.48:freight?3.59:arcade||r.awning===9||r.awning===6?3.812:3.841
    post(0,h,.199,.152,enamel)
    post(.022,.433,.246,.226,shadow)
    post(.434,.508,.252,.216,edge)
    post(h-.154,h,.277,.247,edge)
  }
  const wing=r.retail&&num>=0?(sides[(num+1)%4]===r.retail?1:sides[(num+3)%4]===r.retail?-1:0):0
  return {enamel,edge,roof,tint,index,arcade,freight,left,right,wing}
}
