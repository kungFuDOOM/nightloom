const iron={kind:'iron',color:0x3c3448}
const patina={kind:'iron',color:0x674753}
const metal={kind:'zinc',color:0x87788a}
const lamp={kind:'light',color:0xffdfb2,glow:-1.87}

export function print(b,uv,w,h,z,style) {
  const x=w/2,y=h/2
  b.quad([-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z],style,uv)
}

export function obstacle(ctx,f,x,y,z,w,h,d,stand) {
  const X=f.x+f.nz*x+f.nx*z, Z=f.z+f.nz*z-f.nx*x
  if (stand) ctx.solid(X,y,Z,f.nx?d:w,h,f.nx?w:d,{tag:'sign'})
  else ctx.box(X,y,Z,f.nx?d:w,h,f.nx?w:d)
}

function flood(b,x,y,z) {
  b.beam([x,y-.08,z-.34],[x,y+.2,z],.065,.064,iron)
  b.beam([x,y+.15,z],[x,y+.49,z+.12],.51,.19,patina)
  b.beam([x,y+.17,z-.097],[x,y+.47,z+.009],.45,.04,lamp)
  b.box(x,y+.482,z+.097,.56,.043,.271,metal)
  b.box(x,y+.198,z+.021,.58,.098,.119,iron)
}

// Connections to the lamp circuit. Each hung span falls to its own depth.
function swags(b,w,y,z,lights) {
  const step=w/lights
  for(let j=0;j<lights-1;j++) {
    const x=step*((1-lights)*.5+j)
    const low=y-.28-.11*(j%2)
    const cord=[[x,y,z],[x+step*.27,low,z-.02],[x+step*.66,low-.04,z],[x+step,y,z]]
    for(let i=0;i<3;i++) b.rod(cord[i],cord[i+1],.022,iron,4,.022,false)
  }
}

function service(b,h,x,panel) {
  for(const edge of [-1,1]) {
    const v=x+edge*.255
    b.box(v,h*.5,-.67,.064,h+.08,.086,iron)
    for(const y of [2.11,h-.54]) b.box(v,y,-.435,.09,.144,.41,patina)
    b.beam([v,h-.024,-.67],[v,h+.38,-.59],.056,.07,metal)
    b.beam([v,h+.38,-.59],[v,h+.113,-.26],.056,.065,iron)
    b.box(v,.038,-.67,.196,.069,.18,patina)
  }
  const steps=Math.floor(h/.39)
  for(let j=1;j<steps;j++) b.box(x,j*h/steps,-.69,.51,.04,.072,metal)
  b.box(panel,2.27,-.434,.68,1.19,.38,iron)
  b.box(panel,2.27,-.631,.63,1.08,.065,metal)
  b.box(panel+.2,2.19,-.693,.064,.32,.1,patina)
  b.box(panel,2.9,-.49,.84,.081,.54,patina)
  b.box(panel,.88,-.42,.065,1.69,.068,iron)
  b.box(panel,2.56,-.669,.396,.135,.026,{kind:'paint',color:0xc28851})
  b.box(panel,.102,-.42,.23,.21,.2,metal)
  for(let j=0;j<3;j++) b.box(panel-.072,2.02-.069*j,-.673,.268,.03,.026,iron)
}

export function billboard(kit,f,uv,i) {
  const w=Math.min(f.width-1.9,[17.4,18.6,20.1,15.5][i])
  const h=.371*w, deck=1.08, base=deck+.55, head=base+h
  const y=f.r.top, z=-1.65
  const step=w*.28, side=i%2?1:-1, ladder=side*(w*.5-.69)
  const plane=base+h*.5
  const alloy={kind:'iron',color:[0x513549,0x3d5258,0x603947,0x47545a][i]}
  const lip={kind:'zinc',color:[0x92707a,0x9f9c77,0xb87c6c,0x859796][i]}
  function frame(range,fn) {
    kit.face(f,range,b=>{
      b.push(0,y,z)
      fn(b)
      b.pop()
    })
  }
  frame(Infinity,b=>{
    b.box(0,plane,-.12,w,h,.24,{kind:'zinc',color:0x776672})
    b.box(0,deck-.107,.445,w+.24,.18,1.34,iron)
    for(const a of [-1,1]) {
      b.box(0,plane+a*h*.5,-.083,w+.23,.149,.41,alloy)
      b.box(a*w*.5,plane,-.076,.093,h+.19,.364,alloy)
      b.box(0,plane+a*h*.39,-.324,w,.145,.17,iron)
      b.beam([a*1.5*step,.33,-.477],[a*.5*step,head-.56,-.477],.119,.076,patina,[0,0,1])
    }
    for(let j=-1.5;j<2;j++) {
      const x=j*step
      b.box(x,head*.5,-.372,.206,head,.196,iron)
      b.beam([x,.15,-1.96],[x,head-.67,-.392],.193,.184,iron)
    }
  })
  frame(154,b=>{
    for(let j=-1.5;j<2;j++) {
      const x=j*step
      b.box(x,deck-.27,-.49,.166,.16,3.04,patina)
      b.beam([x,.12,-.36],[x,deck-.29,1.01],.114,.109,iron)
      for(const foot of [-.38,-1.96]) b.box(x,.126,foot,.57,.252,.6,metal)
      b.box(x,head-.66,-.466,.304,.392,.102,patina)
      flood(b,j*w/4,deck,1.263)
    }
    b.box(0,deck-.098,1.12,w+.26,.17,.07,lip)
    b.box(0,head+.105,-.064,w+.26,.061,.478,lip)
    b.box(0,plane,-.29,w,.096,.11,iron)
    for(let j=-5;j<=5;j++) b.box(j*w/12,plane,-.256,.059,h,.08,patina)
  })
  frame(79,b=>{
    for(let j=-2;j<=2;j++) {
      b.box(0,deck-.012,.45+.26*j,w+.26,.034,.24,j%2?patina:iron)
    }
    for(let j=-1.5;j<2;j++) {
      const x=j*w/4
      b.box(x,deck+.014,.93,.191,.067,.251,alloy)
      b.box(x,deck-.211,.82,.142,.115,.174,iron)
    }
    swags(b,w,deck-.22,.82,4)
    service(b,head,ladder,-side*(w*.5-.81))
  })
  kit.face(f,Infinity,b=>{
    b.push(0,y+plane,z)
    print(b,uv,w-.064,h-.094,.058,{kind:'paper',glow:-.73})
    b.pop()
  },'posters')
  obstacle(kit.ctx,f,0,y+deck*.5,z+.445,w+.22,deck,1.34,true)
  obstacle(kit.ctx,f,0,y+(head+deck+.14)*.5,z-.19,w+.17,head-deck+.14,.55,true)
  obstacle(kit.ctx,f,ladder,y+(head+.38)*.5,z-.67,.574,head+.38,.112)
  // Leave room at head height between the rungs and the sloping braces.
  for(let j=-1.5;j<2;j++) for(let k=0;k<4;k++) {
    const rise=(head-.82)/4, run=1.568/4
    obstacle(kit.ctx,f,j*step,y+.15+rise*(k+.5),z-1.96+run*(k+.5),.22,rise+.1,run+.21)
  }
}

export function playbill(kit,f,uv,i) {
  const color=i?0x934056:0x415368, gilt=i?0xd27f53:0xba965f
  const edge={kind:'paint',color}
  const gilding={kind:'zinc',color:gilt}
  const tube={kind:'paint',color:i?0xff7687:0xffd478,glow:-1.7}
  const w=f.width*.758,h=w*2.005
  const base=-7+(i?7:0), head=base+h, y=(head+base)*.5
  kit.face(f,Infinity,b=>{
    b.box(0,y,.179,w+.4,h+.38,.407,iron)
    for(const side of [-1,1]) {
      b.box(side*(w*.5+.22),y,.322,.58,h+.84,.358,edge)
      b.box(0,y+side*(h*.5+.24),.223,w+1.4,.42,.602,gilding)
      b.box(0,y+side*(h*.5+.06),.36,w+.37,.144,.322,edge)
      b.box(side*(w*.5+.333),y,.51,.083,h+.32,.061,tube)
      if (i) {
        for(let j=0;j<3;j++) {
          const h1=3-j*.74
          const x=side*(w*.5+.66-.36*j)
          b.box(x,head+.42+h1/2,.24,.317,h1,.343,edge)
          b.box(x,head+.42+h1/2,.43,.132,h1-.12,.09,tube)
        }
      }
    }
    b.box(0,base-.82,.504,w+1.49,.227,1.051,iron)
  })
  kit.face(f,150,b=>{
    for(const side of [-1,1]) {
      const x=side*(w*.5+.66)
      b.box(x,y,.261,.393,h-1.1,.292,gilding)
      b.box(x-.03*side,y,.417,.147,h-1.54,.08,edge)
      for(let j=0;j<4;j++) {
        const d=(j+1)*.086
        b.box(x-side*(.33+d),y,.51,.042,h-.8,.07,gilding)
      }
    }
    b.box(0,base-.891,1.02,w+1.52,.208,.089,metal)
    for(let j=-1;j<=1;j++) {
      flood(b,w*j/3,base-.71,1.013)
      b.beam([w*j/2,base-1.62,.068],[w*j/2,base-.92,.97],.117,.12,iron)
    }
    b.box(0,head+.49,.207,w+1.6,.113,.71,metal)
  })
  kit.face(f,76,b=>{
    swags(b,w,base-.898,.91,3)
    for(let j=-2;j<=2;j++) b.box(0,base-.71,.519+j*.2,w+1.5,.039,.18,j%2?patina:iron)
  })
  kit.face(f,Infinity,b=>{
    b.push(0,y,0)
    print(b,uv,w,h,.441,{kind:'paper',glow:i?-.91:-.63})
    b.pop()
  },'posters')
  obstacle(kit.ctx,f,0,y,.254,w+1.48,h+.93,.5)
  obstacle(kit.ctx,f,0,base-.835,.504,w+1.52,.254,1.04,true)
}
