import {deck,edge,flare,frame,gold,iron,lettersOn,line,paint,salt,sides,soda,steel,tar} from './shop.js'
import {bitt,quay,slip,stripe} from './quay.js'
import {ring,rope} from './working.js'

const brick={kind:'brick',color:0x874c44}, sandstone={kind:'stone',color:0xbb876b}
const timber={kind:'wood',color:0x6b4847}, dockboard={kind:'wood',color:0x876659}
const verdigris=iron(0x50817b), beam=paint(0x396368), coral=paint(0xc2533a)
const pane={kind:'glass',color:0x568698}, dusk={kind:'glass',color:0xffaf66,glow:-.94}
const sign=paint(0x294c5c)
const cord=iron(0x514351)
const brass=iron(0xeba951)

// Seamed copper roof and long ridge lantern. A matching pair of sloped
// solids makes both pitches continuous for landings and running.
function ridge(ctx,b,n) {
  const x=-657,z=-161,eave=deck+10.69,peak=eave+4.12
  ctx.solid(x,deck+5.2,z,20,10.4,34,{tag:'pier'})
  b.box(0,deck+5.2,0,20,10.4,34,brick)
  b.box(0,deck+.62,0,20.23,1.24,34.27,timber)
  for(const s of sides) {
    const q=10.44*s
    const far=[q,eave,-17.47],near=[q,eave,17.47]
    b.quad(far,near,[0,peak,17.47],[0,peak,-17.47],verdigris)
    b.box(q,eave-.22,0,.23,.46,35.02,beam)
    const pitch=(peak-eave)/10.44
    const slope={tag:'pier',yaw:Math.PI/2,slope:-s*pitch}
    ctx.solid(x+5*s,peak-5*pitch-2.47,z,34,4.24,10,slope)
    ctx.solid(x+q*.5,(peak+eave)*.5-.2,z,34.94,.4,10.44,slope)
    for(let p=-16.82;p<17.19;p+=1.84) {
      n.beam([q,eave+.02,p],[0,peak+.02,p],.072,.071,beam)
    }
    for(const f of sides) {
      const v=f*17
      b.beam([q,eave-.21,v*1.027],[0,peak-.21,v*1.027],.16,.44,sandstone)
    }
    b.tri([-10.14,eave-.48,17*s],[10.14,eave-.48,17*s],[0,peak-.03,17*s],brick)
  }
  b.box(0,peak+.02,0,2.88,1.14,27.8,beam)
  b.box(0,peak+.71,0,3.41,.29,28.51,steel)
  ctx.solid(x,peak+.236,z,3.28,1.24,28.45,{tag:'pier'})
  for(let j=0;j<17;++j) {
    const at=-12.8+j*1.6
    n.box(0,peak+.11,at,2.96,.68,1.44,j%5===3 ? dusk : pane)
  }
  for(const u of [-6.71,5.24]) {
    const y=peak-4.12*Math.abs(u/10.44)
    b.box(u,y+.74,-11.34,1.12,2.33,1.3,brick)
    n.box(u,y+1.88,-11.34,1.45,.3,1.67,sandstone)
    ctx.solid(x+u,y+.85,z-11.34,1.17,2.3,1.38,{tag:'pier'})
    n.box(u,y+2.07,-11.34,.82,.12,.92,tar)
  }
  // The roofers' bridge clears the ridge lantern without asking for a jump.
  const high=peak+.97,low=peak-7.72*4.12/10.44+.105
  b.box(0,high-.055,0,3.34,.11,2.21,steel)
  ctx.solid(x,high-.055,z,3.34,.11,2.21,{tag:'pier'})
  for(const s of sides) {
    const d=7.72-1.66
    b.beam([s*7.72,low-.081,0],[s*1.66,high-.081,0],2.21,.136,steel)
    ctx.solid(x+s*(7.72+1.66)*.5,(low+high)*.5-.081,z,2.21,.162,d,
      {tag:'pier',yaw:Math.PI/2,slope:-s*(high-low)/d})
    for(let i=0;i<17;++i) {
      const t=i/17
      stripe(n,s*(7.72-d*t),0,.09,2.14,edge,low+t*(high-low)+.04)
    }
    for(const q of sides) {
      n.beam([s*7.72,low,q*1.08],[s*1.66,high,q*1.08],.095,.24,timber)
      n.box(s*3.86,peak-1.05,q*.99,.17,1.13,.17,timber)
    }
  }
}

function doors(b,n,front) {
  const tint=front ? beam : coral
  const y=deck
  // Arched fanlight over the two heavy sliding leaves.
  const arch=(i,r)=>[Math.cos(i*Math.PI/12)*r,y+8.21+Math.sin(i*Math.PI/12)*r*.59,17.19]
  for(let j=0;j<12;++j) {
    const a=arch(j,4.19),c=arch(j+1,4.19)
    n.tri([0,y+8.21,17.19],a,c,j%4===1 ? pane : dusk)
    n.beam(a,c,.31,.21,sandstone,[0,0,1])
    if(j%2===0) line(n,[0,y+8.21,17.24],[a[0],a[1],17.24],.061,tar)
  }
  b.box(0,y+4.14,17.12,8.82,8.27,.32,tar)
  for (const s of sides) {
    n.box(2.14*s,y+3.89,17.32,4.13,7.65,.18,tint)
    n.box(2.14*s,y+4.45,17.43,4.13,.23,.104,timber)
    n.box(2.14*s,y+.36,17.43,4.13,.36,.12,timber)
    n.box(2.14*s,y+7.34,17.43,4.13,.23,.12,timber)
    n.beam([s*.32,y+.55,17.47],[s*4,y+4.39,17.47],.15,.11,sandstone,[0,0,1])
    n.box(.46*s,y+1.24,17.51,.33,.71,.11,tar)
    n.box(.45*s,y+1.17,17.59,.09,.38,.07,edge)
    for(let i=0;i<5;++i) {
      const u=(.44+i*.837)*s
      n.box(u,y+5.91,17.44,.76,1.93,.13,!front && i===1 ? dusk : pane)
      n.quad([u-.4,y+5.83,17.54],[u+.4,y+5.83,17.54],[u+.4,y+5.91,17.54],[u-.4,y+5.91,17.54],timber)
    }
    // Full-height piers framing the doors and front office.
    for(const u of [4.6,9.79]) {
      b.box(u*s,y+5.21,17.18,.71,10.4,.61,brick)
      n.box(u*s,y+.72,17.21,.91,1.44,.67,sandstone)
      n.box(u*s,y+9.81,17.21,.91,.32,.69,sandstone)
    }
    n.box(7.24*s,y+5.24,17.19,3.68,8.32,.18,timber)
    for(let j=0;j<3;++j) {
      const v=y+2.56+j*2.79
      const a=7.24*s
      n.quad([a-1.63,v-1.105,17.38],[a+1.63,v-1.105,17.38],[a+1.63,v+1.105,17.38],[a-1.63,v+1.105,17.38],
        j===0||j+s===3 ? dusk : pane)
      if(j===0) {
        // A sail hung against a lit pane and a rack of canvas rolls.
        if (s===1) {
          n.tri([a-.81,v+1.05,17.39],[a-1.58,v-1.06,17.39],[a+1.41,v-1.06,17.39],0xbb7451)
          n.tri([a-.79,v+1.05,17.4],[a+.47,v-.18,17.4],[a+.93,v+.91,17.4],0xe89e64)
        } else {
          for(let p=0;p<8;++p) {
            const u=a-1.57+p*.39,t=v-.44+Math.sin(p*2.86)*.33
            n.quad([u,v-1.11,17.4],[u+.31,v-1.11,17.4],[u+.46,t,17.4],[u+.15,t,17.4],
              p%2 ? 0x875349 : 0xa9634b)
          }
          n.quad([a-1.65,v-.72,17.42],[a+1.63,v-.72,17.42],[a+1.63,v-.6,17.42],[a-1.65,v-.6,17.42],timber)
        }
      }
      n.box(7.24*s,v,17.41,.14,2.34,.1,tar)
      n.box(7.24*s,v+.37,17.42,3.37,.11,.1,tar)
      n.box(7.24*s,v-1.21,17.41,3.88,.19,.39,sandstone)
    }
    n.beam([s*4.94,y+10.43,17.17],[s*4.94,y+10.96,17.71],.105,.164,steel)
  }
  n.box(0,y+7.98,17.42,10.04,.24,.42,tar)
  n.box(0,y+7.89,17.48,9.95,.091,.47,edge)
  for(const s of sides) {
    for(let i=0;i<7;++i) {
      const a=(.32+i*.61)*s
      n.quad([a,y+.5,17.429],[a+.039,y+.5,17.429],[a+.039,y+4.32,17.429],[a,y+4.32,17.429],timber)
    }
    n.box(s*3.91,y+2.14,17.5,.21,.34,.13,brass)
    n.box(s*4.47,y+3.21,17.51,.31,.61,.15,steel)
    n.box(s*4.47,y+3.19,17.64,.21,.43,.18,soda)
  }
  b.box(0,y+11.34,17.47,10.52,1.64,.32,sign)
  lettersOn(n,'SAIL LOFT',0,y+11.39,17.68,1.04,salt)
  n.box(0,y+12.21,17.44,10.83,.16,.73,coral)
  for(const u of [-3.81,0,3.81]) {
    line(n,[u,y+12.11,17.31],[u,y+12.38,18.22],.064,tar)
    n.box(u,y+12.33,18.21,.65,.22,.49,tar)
    n.box(u,y+12.19,18.21,.56,.1,.38,soda)
  }
  n.box(0,y+6.53,17.63,.91,.31,.15,tar)
  n.box(0,y+6.51,17.72,.75,.16,.061,soda)
}

function workshop(ctx,b,n) {
  const rig=frame(ctx,-657,-161,0,'pier')
  b.push(-657,0,-161)
  n.push(-657,0,-161)
  ridge(ctx,b,n)
  for(const s of sides) {
    const angle=s===1?0:Math.PI
    b.push(0,0,0,angle)
    n.push(0,0,0,angle)
    doors(b,n,s===1)
    n.pop()
    b.pop()
    rig.solid(0,deck+4.12,s*17.17,8.82,8.24,.34)
    for(const u of [-9.79,-4.6,4.6,9.79]) rig.solid(u,deck+5.21,s*17.19,.71,10.41,.61)
    n.box(s*10.08,deck+10.32,0,.58,.74,34.46,sandstone)
    n.box(s*10.07,deck+4.69,0,.35,.29,34.31,timber)
    for(let j=0;j<7;++j) {
      const z=(j-3)*4.8
      n.box(10.08*s,deck+5.1,z, .18,7.83,3.81,tar)
      for(const h of [2.91,7.14]) {
        const x=10.24*s,y=deck+h,u=10.32*s
        n.quad([x,y-1.29,z-1.78],[x,y+1.29,z-1.78],[x,y+1.29,z+1.78],[x,y-1.29,z+1.78],
          (j+s+(h>4?1:0))%3===0 ? dusk : pane)
        n.quad([u,y-1.31,z-.05],[u,y+1.31,z-.05],[u,y+1.31,z+.05],[u,y-1.31,z+.05],tar)
        n.quad([u,y+.35,z-1.85],[u,y+.45,z-1.85],[u,y+.45,z+1.85],[u,y+.35,z+1.85],tar)
        n.box(10.23*s,deck+h-1.37,z,.67,.24,3.87,sandstone)
      }
    }
    for(const q of sides) {
      line(n,[10.3*s,deck+.24,16.71*q],[10.3*s,deck+10.45,16.71*q],.138,steel)
      n.box(10.3*s,deck+.36,16.71*q,.42,.42,.41,tar)
    }
    rig.contact(0,deck,s*16.71,14.21,2.82,.38)
    rig.contact(s*9.8,deck,0,2.91,22.46,.38)
  }
  n.pop()
  b.pop()
}

// Narrow varnished dinghies drawn upside-down on trestles for the winter.
export function skiff(b,n,color,ctx,x,z,lift) {
  const cut=(i,s)=>{
    const t=i/7
    return [s*(.52+.46*Math.sin(t*Math.PI)-.49*t*t),.13+.11*t*t,-3.53+t*7.06]
  }
  const keel=i=>[0,.93-.38*((i-3.3)/4)**2,-3.53+i*7.06/7]
  const options={tag:'pier',grip:false}
  for(let j=0;j<7;++j) {
    for(const s of sides) {
      const a=cut(j,s),c=cut(j+1,s)
      b.quad(a,c,keel(j+1),keel(j),color)
      line(n,a,c,.054,salt)
    }
    b.quad(cut(j,-1),cut(j+1,-1),cut(j+1,1),cut(j,1),timber)
    line(n,keel(j),keel(j+1),.043,timber)
    const [u,h,v]=keel(j+.5)
    const r=cut(j+.5,1)[0]
    ctx.solid(x+u,deck+lift+.29,z+v,r*1.8,.43,7.06/7,options)
    ctx.solid(x+u,deck+lift+(h+.49)*.5,z+v,r*.92,h-.49,7.06/7,options)
  }
  b.tri(cut(0,-1),cut(0,1),keel(0),timber)
  for(const s of sides) {
    n.box(0,.05,s*1.98,2.21,.24,.22,timber)
    line(n,[-.96,.18,s*1.98],[0,.94,s*1.98],.044,gold)
    line(n,[0,.94,s*1.98],[.96,.18,s*1.98],.044,gold)
  }
}

function yard(ctx,b,n) {
  for(let j=0;j<3;++j) {
    const x=-643.4,z=-169.9+j*8.04
    b.push(x,deck+.49,z)
    n.push(x,deck+.49,z)
    skiff(b,n,[coral,beam,salt][j],ctx,x,z,.49)
    for(const s of sides) {
      n.box(0,-.25,s*1.97,1.46,.5,.28,timber)
    }
    ctx.contact(x,deck,z,1.99,5,.47)
    n.pop()
    b.pop()
  }
  // A second mast is being stepped. Three deep stays and a hoisting line
  // disappear up into the masthead, outboard of the tall workshop doors.
  const x=-669.48,z=-186.7
  b.rod([x,deck,z],[x,10.37,z],.31,timber,9,.16)
  ctx.solid(x,(deck+10.37)*.5,z,.49,10.37-deck,.49,{tag:'pier',r:.245})
  b.box(x,4.34,z,6.18,.24,.33,beam)
  ctx.solid(x,4.34,z,6.18,.24,.33,{tag:'pier'})
  for(const s of sides) {
    n.box(x+s*2.99,4.54,z,.18,.23,.18,soda)
    line(b,[x,10.21,z],[x+s*2.98,4.36,z],.056,tar)
    line(n,[x+s*2.98,4.36,z],[x+s*4.92,deck+.31,z],.044,cord)
    bitt(ctx,n,x+s*4.92,z)
  }
  line(b,[x,10.18,z],[x,deck+.36,-193.61],.053,cord)
  line(n,[x,10.18,z],[x,deck+.36,-178.66],.043,cord)
  n.box(x,10.45,z,.26,.31,.27,flare)
  bitt(ctx,n,x,-193.61)
  bitt(ctx,n,x,-178.66)
  for(const q of sides) {
    const x=-657+q*16.7
    n.box(x,deck+1,-193.27,.44,2,.4,timber)
    ring(n,x,deck+1.29,-193.02,.32,true)
    bitt(ctx,n,x,-189)
    bitt(ctx,n,x,-138.5)
  }
  rope(n,[-667,deck+9.65,-177.88],[-669.48,4.27,z],1.54,.041,tar,7)
  for(let i=0;i<72;++i) stripe(n,-657,-194.06+i*.8,36.5,.032,0x684f50)
}

export function loft(ctx,b,n,edge=quay) {
  edge(ctx,b,n,-676,-638,-195,'19',dockboard)
  slip(ctx,b,n,-650.05,-195)
  workshop(ctx,b,n)
  yard(ctx,b,n)
}
