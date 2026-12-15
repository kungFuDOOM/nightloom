// The old recital hall. A green standing-seam mansard and a little
// weather-lyre above the lantern distinguish it from the other spires.
const sandstone={kind:'stone',color:0xc7946c}
const base={kind:'stone',color:0x805953}
const ochre={kind:'ceramic',color:0xaa6d4d}
const shadow={kind:'iron',color:0x433244}
const green={kind:'iron',color:0x476961}
const leaf={kind:'zinc',color:0x94a183}
const brass={kind:'zinc',color:0xdca66e}
const candle={kind:'glass',color:0xffc189,glow:1.17}

function eachSide(b,g,width,draw) {
  for(let i=0;i<4;i++) {
    const a=i*Math.PI/2
    const x=Math.sin(a)*width/2,z=Math.cos(a)*width/2
    b.push(x,0,z,a)
    g.push(x,0,z,a)
    draw(i)
    g.pop()
    b.pop()
  }
}

function segment(b,x,y,w,h,p) {
  const rad=w*.5
  const point=(j,d,z)=>[x+(rad+d)*Math.cos(j*Math.PI/10),y+(h+d)*Math.sin(j*Math.PI/10),z]
  for(let j=0;j<10;j++) {
    const a=point(j,0,.38),d=point(j+1,0,.38)
    b.quad(a,point(j,.29,.4),point(j+1,.29,.4),d,j===4||j===5?sandstone:p)
    b.quad(a,d,point(j+1,0,0),point(j,0,0),shadow)
    b.tri([x,y,.115],point(j,0,.116),point(j+1,0,.116),shadow)
  }
  b.box(x,y+h+.11,.375,.248,.53,.181,brass)
}

function dormer(b,x,y,z,w,h) {
  b.box(x,y+h/2,z,w,h,1.08,green)
  b.box(x,y+h/2,z+.565,w-.25,h-.36,.1,shadow)
  b.box(x,y+h/2,z+.626,w-.52,h-.51,.057,candle)
  b.box(x,y+h/2,z+.655,.09,h-.29,.144,green)
  b.box(x,y+h*.56,z+.647,w-.27,.087,.117,green)
  b.box(x,y-.02,z+.037,w+.31,.145,1.34,leaf)
  const corner=y+h-.061
  for(const side of [-1,1]) {
    const end=x+side*(w*.5+.21)
    b.beam([x,corner+.64,z+.17],[end,corner,z+.17],1.37,.22,leaf)
    const a=[x,corner+.64,z+.65],d=[end,corner,z+.65],mid=[x,corner,z+.65]
    if (side>0) b.tri(mid,d,a,green)
    else b.tri(mid,a,d,green)
  }
}

function pitch(b,lo,hi,bottom,top,n) {
  const a=lo*.5,d=hi*.5,h=a-d
  b.quad([-a,bottom,0],[a,bottom,0],[d,top,-h],[-d,top,-h],green)
  for(let j=0;j<n;j++) {
    const t=2*j/n-1
    b.beam([a*t,bottom,.024],[d*t,top,.024-h],.085,.124,j%2===0?leaf:green)
  }
}

function fanlight(b,x,y) {
  b.box(x,y,.16,1.45,5.13,.15,candle)
  b.box(x,y,.262,.17,5.16,.18,brass)
  b.box(x,y+.64,.263,1.5,.128,.14,brass)
  b.box(x,y-1.59,.263,1.5,.128,.14,brass)
  segment(b,x,y+2.54,1.42,.66,ochre)
}

export function highnote(ctx,r,b,g,atlas) {
  const solid=(height,from,width,d=width)=>{
    ctx.solid(r.x,(height+from)*.5,r.z,width,height-from,d)
  }
  const level=(base,top,w,body)=>{
    b.box(0,(top+base)/2,0,w,top-base,w,body)
    solid(top,base,w)
  }
  const ledge=(y,w)=>{
    b.box(0,y-.52,0,w+.38,.54,w+.38,base)
    b.box(0,y-.67,0,w+.76,.17,w+.76,ochre)
    b.box(0,y-.226,0,w+.83,.382,w+.83,sandstone)
    b.box(0,y,0,w+.94,.099,w+.94,brass)
  }
  level(r.top,55.6,21.4,base)
  ledge(55.6,21.4)
  // Paired smoked panes behind a ring of louvres at the setback.
  eachSide(b,g,21.4,i=>{
    for(let j=-3;j<=3;j++) {
      const x=j*2.809
      b.box(x,52.9,.078,2.25,2.91,.22,ochre)
      b.box(x,52.9,.184,1.96,2.68,.18,shadow)
      const {style,uv}=atlas.pane('steel',j===i?'soft':'dark',i*389+j+47,false)
      g.quad([x-.89,51.71,.32],[x+.89,51.71,.32],[x+.89,54.1,.32],[x-.89,54.1,.32],style,uv)
      for(let h=53.67;h<54.17;h+=.18) b.box(x,h,.365,2.01,.071,.13,green)
      b.box(x,51.54,.199,2.14,.235,.46,sandstone)
    }
  })
  level(55.6,72.05,18.6,{kind:'brick',color:0x9a574d})
  ledge(72.05,18.65)
  eachSide(b,g,18.6,i=>{
    for(let k=-3;k<=3;k++) {
      const x=k*2.49
      for(let j=0;j<4;j++) {
        const y=56.33+3.74*j
        const {uv,style}=atlas.pane('home',(k+j+i)%3?'dark':'soft',i*213+k+j*7+11,i<2)
        g.quad([x-.66,y,.083],[x+.66,y,.083],[x+.66,y+2.4,.083],[x-.66,y+2.4,.083],style,uv)
        b.box(x,y-.11,.165,1.52,.201,.346,sandstone)
      }
      segment(b,x,70,1.58,.8,ochre)
    }
    for(let k=-3.5;k<4;k++) {
      b.box(k*2.49,63.4,.139,.414,16.4,.36,ochre)
      b.box(k*2.49,63.6,.34,.173,15.48,.164,sandstone)
    }
  })

  // The stone wind gallery is open to a player moving through the arcade.
  level(72.05,80.19,10.6,shadow)
  level(79.23,80.22,16.23,sandstone)
  ledge(80.22,16.3)
  eachSide(b,g,15.1,i=>{
    for(let k=-2.5;k<=2.5;k++) {
      const x=k*2.81
      b.rod([x,72,0],[x,79.32,0],.454,sandstone,8,.345)
      b.box(x,72.45,0,1.013,.78,1.1,base)
      b.box(x,78.989,0,1.043,.65,1.14,ochre)
      b.box(x,78.68,0,1.15,.161,1.23,sandstone)
      const a=i*Math.PI*.5
      ctx.disc(r.x+x*Math.cos(a)+7.55*Math.sin(a),75.68,r.z-x*Math.sin(a)+7.55*Math.cos(a),.43,7.24)
    }
  })
  eachSide(b,g,10.6,()=>{
    for(let k=-1;k<=1;k++) fanlight(b,k*2.92,75.36)
  })

  eachSide(b,g,16.2,()=>{
    pitch(b,16.2,9.2,80.25,89.16,14)
    for(const x of [-3.74,0,3.74]) dormer(b,x,81.18,-.53,1.75,2.54)
  })
  for(let i=0;i<6;i++) solid(81.75+1.5*i,80.25+1.5*i,15.82-i*1.17)
  level(89.08,89.63,9.63,green)
  ledge(89.89,9.6)
  level(89.63,95.14,5.13,shadow)
  eachSide(b,g,5.14,()=>{
    for(let j=-1;j<=1;j+=2) {
      b.box(j*2.21,92.32,0,.5,5.60,.61,leaf)
      b.box(j*.87,92.37,.036,1.42,4.35,.1,candle)
      b.box(j*.87,92.92,.182,1.58,.135,.254,brass)
    }
  })
  level(95.04,95.55,5.84,green)
  eachSide(b,g,5.86,()=>pitch(b,5.86,1.2,95.55,98.74,6))
  solid(97.03,95.55,4.72)
  solid(98.18,97.03,2.89)
  b.box(0,98.75,0,1.44,.145,1.44,brass)
  solid(98.82,98.18,1.44)
  b.rod([0,98.67,0],[0,102.4,0],.153,brass,8,.076)
  b.sphere(0,98.87,0,.383,.398,.389,brass,8,5)
  b.sphere(0,102.46,0,.15,.22,.15,{kind:'light',color:0xff5341,glow:2.35},8,5)
  for(const s of [-1,1]) {
    b.beam([0,99.4,0],[s*1.51,101.67,0],.087,.114,brass)
    b.box(s*1.13,101.2,0,1.19,.102,.137,brass)
    for(let j=1;j<=3;j++) {
      const y=99.53+j*.47
      b.box(s*.305*j,(101.2+y)*.5,0,.046,101.2-y,.083,brass)
    }
  }
}
