import {cornice} from './risers.js'

const zinc={color:0x8ea296,kind:'zinc'}
const iron={color:0x403b50,kind:'iron'}
const ink={color:0x272640,kind:'iron'}
const shell={color:0xe6b081,kind:'ceramic'}
const mint={color:0x578e7e,kind:'zinc'}
const gold={color:0xc77f47,kind:'zinc'}
const glow={color:0xffb170,glow:1.45}

// A broad attic. Each little arched dormer cuts through the lower slope.
function mansard({b,sash,ctx,atlas,elevations,medium},r){
  const {x,z,w,d,top:y}=r
  elevations(b,sash,x,z,w,d,(width,i,px,pz)=>{
    cornice(b,width,y+.16,[[.49,.33,iron],[.67,.33,zinc],[.78,.16,iron],
      [3.86,-1.22,mint],[4.06,-1.11,zinc],[4.57,-2.28,iron],[4.75,-2.28,mint]])
    for(const f of [-1,0,1]){
      const u=f*width*.3
      b.box(u,y+2.02,-.5,1.71,2.38,1.46,shell)
      const {style,uv}=atlas.pane('arch',(i+f)%3?'dark':'bright',r.seed+i*3+f,false)
      sash.quad([u-.66,y+1.05,.28],[u+.66,y+1.05,.28],[u+.66,y+3.05,.28],[u-.66,y+3.05,.28],style,uv)
      b.tri([u-.95,y+3.17,.26],[u+.95,y+3.17,.26],[u,y+4,.26],gold)
      for(const s of [-1,1]){
        const a=u+s*1.08
        b.beam([a,y+3.08,-.63],[u,y+4.03,-.63],.19,1.92,iron,[0,0,1])
      }
      b.box(u,y+1,.08,1.83,.16,.5,zinc)
    }
    medium.push(()=>{
      b.push(px,y,pz,i*Math.PI/2)
      for(let j=1;j<17;j++){
        const t=j/17-.5
        b.beam([t*width,.95,.18],[t*(width-2.45),4.01,-1.18],.052,.051,zinc)
      }
      b.pop()
    })
  })
  b.box(x,y+4.84,z,w-4.52,.14,d-4.52,iron)
  for(const [base,top,inset] of [[0,.97,0],[.97,2.1,.1],[2.1,3.13,.56],[3.13,4.22,1.11]]){
    ctx.solid(x,y+(base+top)/2,z,w-inset*2,top-base,d-inset*2)
  }
  // Walkable upper pitch. Its four planes meet at diagonal hips, so
  // shallow concentric courses fill the triangular corners below them.
  const eave=1.11, ridge=2.28, radius=.35
  const run=ridge-eave, rise=4.73-4.22, slope=rise/run
  for(let i=0;i<4;i++){
    const yaw=i*Math.PI/2, width=i%2?d:w
    const edge=(i%2?w:d)/2-eave-run/2
    ctx.solid(x+Math.sin(yaw)*edge,y+4.22,z+Math.cos(yaw)*edge,
      width-2*ridge,rise,run,{yaw,slope:-slope})
  }
  // Account for the foot radius along a diagonal at the hips and
  // straight on at the cap, leaving a .18m step up onto the deck.
  for(let j=1;j<=3;j++){
    const inset=eave+run*j/3+radius*Math.SQRT1_2
    ctx.solid(x,y+4.22+rise*(j-.5)/3,z,w-2*inset,rise/3,d-2*inset)
  }
  const trim=2*(ridge+radius)
  ctx.solid(x,y+4.82,z,w-trim,.18,d-trim)
  for(const side of [-1,1]){
    const cx=x+side*3.52
    b.box(cx,y+5.34,z+1.94,1.18,2.56,.93,{color:0x994c46,kind:'brick'})
    b.box(cx,y+6.62,z+1.94,1.44,.21,1.16,shell)
    ctx.box(cx,y+5.8,z+1.94,1.16,1.78,.93)
    for(const delta of [-.3,.3])b.rod([cx+delta,y+6.7,z+1.94],[cx+delta,y+7.04,z+1.94],.215,gold,7)
  }
}

// Ribbed barrel vault with clerestory lights on the long axis. Point order
// follows the top half of an ellipse, right to left on the end gable.
function winterGarden({b,ctx,medium},{x,z,top:y}){
  z+=1.7
  const a=3.93, h=3.24, length=5.72
  b.box(x,y+1.36,z,2*a,2.72,length*2,iron)
  ctx.solid(x,y+1.36,z,a*2,2.72,length*2)
  b.push(x,y+2.72,z)
  const arch=(n,v,pad=0)=>[(a+pad)*Math.cos(n*Math.PI/12),(h+pad)*Math.sin(n*Math.PI/12),v]
  for(let j=0;j<12;j++){
    const i=j+1
    b.quad(arch(j,length),arch(j,-length),arch(i,-length),arch(i,length),
      {color:j%3?0x518994:0x517581,kind:'glass'})
    for(const s of [-1,1]){
      const t=length*s
      b.tri([0,0,t],arch(s>0?j:i,t),arch(s>0?i:j,t),
        {color:j%2?0xffbf80:0xe78559,glow:.91,kind:'glass'})
    }
  }
  for(const s of [-1,1]){
    b.box(0,-.07,s*length,8.32,.19,.39,mint)
    b.box(s*a,-.07,0,.39,.17,length*2,mint)
    b.box(0,-1.38,s*length,6.98,2.1,.05,{color:0xfb9978,glow:.93})
    for(let j=-3;j<=3;j++)b.box(j*1.01,-1.32,s*length,.13,2.37,.22,iron)
    for(let j=-3;j<=3;j++){
      const v=j*1.59
      b.box(s*a,-1.37,v,.12,2.04,1.43,{color:0x8fbcc7,glow:.75,kind:'glass'})
    }
  }
  b.box(0,h+.17,0,.71,.29,2*length+.52,gold)
  b.pop()
  for(let j=0;j<5;j++){
    const half=a*Math.sqrt(1-((j+.5)/5)**2)
    ctx.solid(x,y+2.72+h*(j+.5)/5,z,half*2,h/5,length*2)
  }
  medium.push(()=>{
    b.push(x,y+2.72,z)
    for(let k=-3;k<=3;k++){
      const v=length*k/3
      for(let j=0;j<12;j++){
        const p=arch(j,v,.062), q=arch(j+1,v,.062)
        b.beam(p,q,.12,.14,k%3===0?gold:zinc,[0,0,1])
        if(Math.abs(k)===3&&j>0)b.beam([0,0,v],p,.087,.13,iron,[0,0,1])
      }
    }
    b.pop()
  })
}

// Tiled sunburst above the auditorium. A narrow flat section behind the
// scallops carries a maintenance walkway and leads to the projection house.
function fan({b,ctx},{x,z,top:y}){
  x-=4.39
  b.push(x,y,z,-Math.PI/2)
  b.box(0,1.04,0,8.48,1.96,1.72,ink)
  ctx.solid(x,y+1.04,z,1.72,1.96,8.48)
  const point=(i,rad,d)=>[Math.cos(i*Math.PI/16)*rad,1.87+Math.sin(i*Math.PI/16)*rad,d]
  for(let i=0;i<16;i++){
    const a=point(i,4.14,.78), c=point(i+1,4.14,.78)
    const p=point(i,4.14,-.78),q=point(i+1,4.14,-.78)
    b.tri([0,1.87,.8],a,c,i%2?mint:iron)
    b.tri([0,1.87,-.78],q,p,mint)
    b.quad(a,p,q,c,gold)
    b.beam([0,1.87,.87],point(i,4.14,.87),.105,.16,i%2?shell:glow,[0,0,1])
    b.beam(a,c,.23,1.86,iron,[0,0,1])
  }
  b.rod([0,1.87,.79],[0,1.87,1.01],1.02,gold,18)
  b.rod([0,1.87,1.02],[0,1.87,1.09],.81,glow,18)
  for(let j=0;j<4;j++){
    const half=Math.sqrt(4.14**2-(j+.5)**2)
    ctx.solid(x,y+2.52+j,z,1.65,1,2*half)
  }
  b.pop()
  b.box(x+6.2,y+1.39,z+1.83,3.03,2.78,3.16,{kind:'brick',color:0x96526a})
  b.box(x+6.2,y+2.82,z+1.83,3.34,.16,3.49,mint)
  ctx.solid(x+6.2,y+1.45,z+1.83,3.1,2.9,3.26)
  b.box(x+4.68,y+1.38,z+1.83,.16,1.27,2.55,ink)
  for(let j=-1;j<=1;j++)b.box(x+4.57,y+1.38,z+1.83+j*.8,.08,.98,.71,{color:0xf49877,glow:1.29})
}

export const crowns={'The canary':mansard,'The Lark':fan,Mantle:winterGarden}
