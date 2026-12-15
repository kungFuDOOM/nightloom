import {rng} from '../../batch.js'
import {band, brass, cream, iron, lamp, ochre, panel, rust, strip, tar, teal, ties, zinc} from './iron.js'

// Taper the flue all the way from its foot to a smoke-stained coping.
// The exposed ladder runs down the river face on the oldest chimneys.
export function flue(p, m, x,z, top, r=2.18, cap=cream, angle=2.6){
  const foot=m.top, height=top-foot, R=r*1.44, n=14
  const shank={color:m.color,kind:'brick'}, rune={color:m.accent,kind:'iron'}
  const skirt=height*.16
  const radius=y=>R+(r-R)*(y-foot)/height
  const plinth=2*R+.72
  p.solid(x,foot+.79,z,plinth,1.58,plinth)
  for(let i=0;i<3;i++){
    const w=radius(foot+height*(i+.42)/3)
    p.solid(x,foot+height*(i+.5)/3,z,2*w,height/3,2*w,{r:w})
  }
  p.draw(Infinity,b=>{
    b.box(x,foot+.76,z,plinth,1.56,plinth,shank)
    b.rod([x,foot-.06,z],[x,top-.5,z],R,shank,n,r,false)
    b.rod([x,top-.62,z],[x,top,z],r+.28,rune,n)
  })
  p.draw(240,b=>{
    band(b,x,top-1.16,z,r+.09,.8,cap,n)
    band(b,x,top-4.28,z,radius(top-4.28)+.09,.63,cap,n)
    band(b,x,foot+skirt,z,radius(foot+skirt)+.12,.63,rune,n)
    b.rod([x,top-1,z+r],[x,top+2.2,z+r],.093,rust,5)
    b.box(x,top+2.34,z+r,.27,.32,.27,{color:0xff4f25,glow:1.9})
  })
  p.draw(125,b=>{
    b.box(x,foot+.23,z,plinth+.33,.46,plinth+.33,iron)
    b.box(x,foot+1.55,z,plinth+.25,.19,plinth+.25,rune)
    b.box(x,foot+1.36,z,plinth+.1,.13,plinth+.1,cream)
    b.push(x,0,z,angle)
    b.rod([0,top+.035,0],[0,top+.1,0],r*.91,tar,n)
    for(let i=0;i<n;i++){
      b.push(0,0,0,i*Math.PI*2/n-angle+Math.PI/n)
      b.box(0,top-1.66,r-.04,.25,.79,.32,shank)
      const start=radius(top-4.8)*Math.cos(Math.PI/n)
      const a=start+.04, w=2*(a+.44)*Math.tan(Math.PI/n)
      b.quad([-w*.5,top-5.02,a+.37],[w*.5,top-5.02,a+.37],[w*.5,top-5.02,a-.08],[-w*.5,top-5.02,a-.08],iron)
      panel(b,-w*.5,top-5.14,w*.5,top-5.02,a+.37,iron)
      panel(b,-w*.5,top-4.29,w*.5,top-4.22,a+.37,cap)
      panel(b,-.04,top-5.05,.04,top-4.24,a+.37,iron)
      if(i%2===0) b.box(0,foot+1.69,R-.29,.42,1.56,.73,shank)
      b.pop()
    }
    for(let y=foot+3.8;y<top-5.5;y+=4.55) band(b,0,y,0,radius(y)+.072,.145,iron,n)
    for(const s of [-1,1]){
      b.beam([s*.34,foot,R+.25],[s*.34,top+.8,r+.29],.078,.065,iron)
    }
    b.box(0,foot+1.54,R+.37,1.39,.19,1.38,rune)
    b.pop()
  })
  p.draw(70,b=>{
    b.push(x,0,z,angle)
    for(let y=foot+1.97,i=0;y<top+.6;y+=.37,i++){
      const z0=radius(y)+.27
      panel(b,-.345,y-.026,.345,y+.026,z0,i%11?iron:rust)
      if(!(i%8)) {
        b.box(0,y-.04,z0-.16,.84,.095,.25,iron)
        panel(b,-.4,y-.01,.4,y+.021,z0+.038,zinc)
      }
    }
    const random=rng((x*100+z*5+top)|0)
    for(let j=0;j<38;j++){
      const y=foot+height*random()
      const u=(j%n+.5)*Math.PI*2/n
      b.push(0,0,0,u-angle)
      const a=radius(y)*Math.cos(Math.PI/n)+.028
      const t=.2+random()*2.6
      const q=(random()-.5)*r*.27
      b.tri([q-.16,y,a],[q+.07,y,a],[q,y-t,a+t*(R-r)/height],j%3?0x745154:0xbc7a61)
      b.pop()
    }
    b.pop()
  })
}

// The steam main is still carried by the two stacks. The manometer faces
// the service platform. A warm red hand wheel breaks up the blue steel.
export function steamMain(p,m,x,z,x2,z2,paint=teal){
  const len=Math.hypot(x2-x,z2-z), yaw=Math.atan2(z-z2,x2-x)
  const cx=(x+x2)*.5, cz=(z+z2)*.5, h=m.top
  const span=len-4, a=span*.5
  const ticks=Math.ceil(span/3.2)
  const point=(u,v)=>[cx+Math.cos(yaw)*u+Math.sin(yaw)*v,cz-Math.sin(yaw)*u+Math.cos(yaw)*v]
  p.solid(cx,h+5,cz,span,1.58,1.47,{yaw})
  const [sx,sz]=point(0,-1.21)
  p.solid(sx,h+4.17,sz,span,.24,1.48,{yaw})
  const ladder=2.58-a, [lx,lz]=point(ladder,-2.12)
  p.solid(lx,h+2.13,lz,.868,4.27,.163,{yaw})
  const posts=span>14?[-a*.61,0,a*.61]:[0]
  for(const u of posts){
    const [px,pz]=point(u,-.42)
    p.solid(px,h+2.14,pz,.42,4.28,1.19,{yaw})
  }
  p.draw(Infinity,b=>{
    b.push(cx,h,cz,yaw)
    b.rod([-a,5,0],[a,5,0],.764,paint,9)
    b.box(0,4.13,-1.21,span,.29,1.47,iron)
    b.pop()
  })
  p.draw(125,b=>{
    b.push(cx,h,cz,yaw)
    for(const u of posts){
      b.box(u,2.13,-.42,.42,4.26,1.18,iron)
      b.box(u,.15,-.42,1.25,.3,1.97,cream)
      b.box(u,4,-.71,.74,.39,2.69,rust)
      for(const d of [-1,1]) b.beam([u,2,-.42],[u,4,-.65+d*1.24],.156,.192,iron)
    }
    for(let i=0;i<=ticks;i++){
      const u=-a+i*span/ticks
      b.rod([u-.09,5,0],[u+.09,5,0],.84,i%2?zinc:iron,9,.84,false)
    }
    ties(b,-a,ladder-.5,4.31,-1.94,ochre)
    ties(b,ladder+.5,a,4.31,-1.94,ochre)
    for(const d of [-1,1]){
      const u=ladder+d*.405
      b.box(u,2.625,-2.12,.084,5.238,.126,iron)
      b.box(u,4.817,-2.121,.092,1.089,.132,ochre)
      b.beam([u,5.26,-2.123],[ladder+d*.5,5.371,-1.934],.11,.112,ochre)
      b.box(u,4.14,-2.036,.144,.184,.442,rust)
    }
    for(let j=1;j<=13;j++)panel(b,ladder-.41,j*.318,ladder+.41,j*.318+.057,-2.138,j%3?zinc:ochre)
    b.rod([0,5,0],[0,6.35,0],.35,brass,8)
    b.rod([0,6.18,.25],[0,6.18,-.41],.46,iron,10)
    b.rod([0,6.18,-.39],[0,6.18,-.44],.38,cream,10)
    b.rod([1.4,4.88,0],[1.4,4.88,-1.12],.11,rust,8)
    for(const d of [-1,1]){
      b.rod([-a,4.6,d*.54],[a,4.6,d*.54],.092,brass,5)
      b.box(d*(a-.4),4.68,-1.75,.134,.73,.41,iron)
    }
    b.pop()
  })
  p.draw(70,b=>{
    b.push(cx,h,cz,yaw)
    strip(b,.11,6.06,-.489,-.19,6.39,.037,iron)
    for(let j=0;j<12;j++){
      const t=Math.PI*j/6, u=Math.PI*(j+1)/6
      const x=Math.sin(t), y=Math.cos(t)
      strip(b,1.4+x*.34,4.88+y*.34,-1.14,1.4+Math.sin(u)*.34,4.88+Math.cos(u)*.34,.071,0xe43a22)
      if(j%3===0) strip(b,1.4,4.88,-1.15,1.4+x*.34,4.88+y*.34,.052,0xcd4824)
      strip(b,x*.26,6.18+y*.26,-.475,x*.33,6.18+y*.33,.027,j>7?rust:iron)
    }
    for(let j=0;j<ticks;j++){
      const u=-a+j*span/ticks
      for(let k=0;k<7;k++) b.box(u+k*.36,4.293,-1.21,.061,.046,1.43,zinc)
      b.box(u,4.03,-1.93,.42,.38,.19,iron)
    }
    b.pop()
  })
}

// Steep panes admit soft north light. Every roof has a flat strip at the
// eaves to land on. The two slope colliders meet exactly at the ridge.
export function lights(p, m, count, turn=false, vaulted=false, steel=teal){
  const {x,z,top} = m, yaw=m.yaw+(turn?Math.PI*.5:0)
  const span=(turn?m.d:m.w)-4.4, a=(turn?m.w:m.d)*.5-2.25
  const pitch=span/count, rise=Math.min(vaulted?5.6:3.9,pitch*(vaulted?.25:.345))
  const mid=vaulted?.5:.825, roof={kind:'zinc',color:0x6b7179}
  const glazing={kind:'glass',color:vaulted?0x678586:0x657184}
  const bays=Math.max(3,Math.round(2*a/2.41))
  const beamStep=2*a/bays
  const cross=b=>b.push(x,top,z,yaw)
  for(let i=0;i<count;i++){
    const ridge=(i+mid)*pitch-span*.5
    for(const run of [-mid*pitch,(1-mid)*pitch]){
      const u=ridge+run*.5
      p.solid(x+Math.cos(yaw)*u,top,z-Math.sin(yaw)*u,2*a,rise,Math.abs(run),
        {yaw:yaw+Math.PI*.5,slope:-rise/run,tag:'skylight'})
    }
  }
  p.draw(Infinity,b=>{
    cross(b)
    for(let i=0;i<count;i++){
      const l=i*pitch-span*.5, r=l+pitch, v=l+pitch*mid
      b.quad([l,0,a],[v,rise,a],[v,rise,-a],[l,0,-a],vaulted?glazing:roof)
      b.quad([v,rise,a],[r,0,a],[r,0,-a],[v,rise,-a],glazing)
      b.tri([l,0,a],[r,0,a],[v,rise,a],steel)
      b.tri([r,0,-a],[l,0,-a],[v,rise,-a],steel)
    }
    b.pop()
  })
  p.draw(240,b=>{
    cross(b)
    for(let i=0;i<count;i++){
      const v=(i+mid)*pitch-span*.5
      b.box(v,rise,0,.26,.23,2*a+.32,steel)
    }
    b.pop()
  })
  p.draw(125,b=>{
    cross(b)
    const random=rng(m.seed)
    for(let i=0;i<count;i++){
      const l=i*pitch-span*.5, r=l+pitch, v=l+pitch*mid
      for(const side of [-1,1]){
        const u=side>0?r:l
        const pane=(t,z0)=>[u+(v-u)*t,rise*t+.049,z0]
        const glass=vaulted||side>0
        if(glass){
          for(let j=0;j<bays;j++){
            const end=-a+j*beamStep
            if(random()<.39){
              const shade=random()<.32?0xdf996c:0x948589
              b.quad(pane(.03,end+.03),pane(.97,end+.03),pane(.97,end+beamStep-.03),pane(.03,end+beamStep-.03),
                {color:shade,kind:'glass',glow:shade===0xdf996c?-1.24:0})
            }
          }
          for(const t of [.32,.68]){
            const [cx,cy]=pane(t,0)
            b.box(cx,cy,0,.105,.12,a*2+.08,steel)
          }
        }
        for(let j=0;j<=bays;j++){
          const v0=-a+j*beamStep
          if(vaulted||side>0||j===0||j===bays) b.beam(pane(0,v0),pane(1,v0),.117,.166,steel)
          else b.quad(pane(0,v0),pane(1,v0),pane(1,v0+.068),pane(0,v0+.068),iron)
        }
      }
      for(const sign of [-1,1]){
        const d=(a+.12)*sign
        strip(b,l,.02,d,r,.02,.24,iron)
        strip(b,l,.02,d,v,rise,.2,iron)
        strip(b,v,rise,d,r,.02,.2,iron)
        strip(b,v,.04,d,v,rise-.08,.2,brass)
        if(vaulted){
          for(let k=0;k<4;k++){
            const e=l+pitch*(.2+k*.2)
            strip(b,e,.12,d,e,rise*(1-Math.abs(e-v)/pitch*2),.105,iron)
          }
        }
      }
      b.box(r,.08,0,.33,.16,2*a+.19,iron)
    }
    b.pop()
  })
  p.draw(70,b=>{
    cross(b)
    const random=rng(m.seed*3)
    for(let i=0;i<count;i++){
      const l=i*pitch-span*.5, v=l+pitch*mid
      b.box(v,rise+.135,0,.22,.064,2*a+.43,zinc)
      for(let j=0;j<3;j++){
        const u=l+pitch*(.16+random()*.22)
        const w=.59+random()
        const start=(random()-.5)*a, end=start+a*(.04+.27*random())
        const y=t=>(t-l)/(pitch*mid)*rise+.023
        b.quad([u,y(u),start],[u+w,y(u+w),start],[u+w,y(u+w),end],[u,y(u),end],j===1?0x855b49:0x646170)
      }
      for(let j=0;j<bays;j+=2){
        const u=-a+(j+.35)*beamStep
        b.box(v,rise+.18,u,.38,.082,.18,steel)
        if(!vaulted&&random()<.25){
          b.rod([l+.78,.05,u],[l+.78,1.27,u],.16,iron,6)
          b.rod([l+.78,1.29,u],[l+.78,1.53,u],.29,rust,6,.112)
        }
      }
    }
    b.pop()
  })
}

// Follow the twenty facets of the old mortar without crossing the surface
// between them. Work in unrolled coordinates, then fold the paint back.
const arc=Math.PI/10, chord=10*Math.sin(arc*.5)
function stencil(b,polygon,d,paint){
  const clip=(source,x,sign)=>{
    const q=[]
    let [u,v]=source.at(-1)
    for(const [a,c] of source){
      if((u-x)*(a-x)<0) q.push([x,v+(c-v)*(x-u)/(a-u)])
      if(sign*(a-x)>=0) q.push([a,c])
      u=a;v=c
    }
    return q
  }
  for(let i=-4;i<4;i++){
    const a=i*chord
    let q=clip(polygon,a,1)
    if(!q.length)break
    q=clip(q,a+chord,-1)
    if(q.length<3)continue
    const t=(i+.5)*arc, cos=Math.cos(t), sin=Math.sin(t)
    const depth=5*Math.cos(arc*.5)+d
    const points=q.map(([x,y])=>[sin*depth+cos*(x-a-chord*.5),y,cos*depth-sin*(x-a-chord*.5)])
    for(let j=1;j<points.length-1;j++) b.tri(points[0],points[j],points[j+1],paint)
  }
}
function grain(b,i){
  const faded={color:0x536c68,kind:'sand'}
  const red={color:0x924d38,kind:'sand'}, wash={color:0xd6b48a,kind:'sand'}
  const tone=i%2?red:faded
  const rect=(x,y,w,h,style=tone,offset=.094)=>stencil(b,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],offset,style)
  rect(-4.8,31.25,9.6,8.65,tone,.056)
  rect(-4.8,30.65,9.6,.34,tone,.056)
  // Individual gaps in the stencilled numerals survive repainting.
  const digit=(u,v,id)=>{
    const seg=[0x77,0x24,0x5d,0x6d,0x2e,0x6b,0x7b][id]
    for(let j=0;j<3;j++) if(seg&1<<(j*3)) rect(u+.26,v+5.42-j*2.7,1.77,.67,wash)
    for(let j=0;j<4;j++) if(seg&1<<(1+(j%2)+3*(j>>1))) rect(u+(j%2)*1.71,v+3.02-2.69*(j>>1),.61,2.29,wash)
  }
  digit(-2.61,32.58,0)
  digit(.28,32.58,i+1)
  if(i%3===1) {
    rect(-.09,13.42,.18,13.21)
    for(let j=0;j<4;j++)for(const d of [-1,1]){
      const u=j*2.44+15.6, w=(2.64-j*.29)*d
      stencil(b,[[d*.19,u],[w*.92,u+1.58],[w,u+3.53],[d*.29,u+2.06]],.076,tone)
      stencil(b,[[d*.39,u+.68],[w*.71,u+1.96],[w*.84,u+2.85]],.115,wash)
    }
    stencil(b,[[0,25.21],[.59,27.43],[0,29.71],[-.59,27.43]],.082,tone)
  }
  const random=rng(71*i+4)
  for(let j=0;j<21;j++){
    const u=random()*8.21-4.12, v=31.55+random()*7.83
    stencil(b,[[u,v],[u+.19+random()*.32,v],[u+.063,v-.063-random()*.24]],.139,j%3?tone:wash)
  }
}

// A row of interlocked concrete bins. There is a cheaper interstitial
// block through the middle so an explorer can't get stuck between them.
export function elevators(p){
  const shell={trim:false,shop:false,mural:false,roof:false,ledge:false}
  const bins=[]
  for(let i=0;i<3;i++) for(let j=0;j<2;j++){
    const m=p.mass(13+10*i,19+10*j,23+10*i,29+10*j,45,'blank',
      [0xb7987e,0xb19687,0xa88777,0xb79983,0xb48e70,0xb08e7a][i*2+j],{...shell,round:5})
    bins.push(m)
  }
  p.mass(13,24,38,34,44.86,'blank',0x695158,shell)
  const head=p.mass(0,17,13,41,65,'mill',0xa15a40,{trim:false,mural:false,accent:0x457575})
  p.mass(13.5,25.5,42,32.5,50.75,'mill',0x61767a,{...shell,kind:'iron',base:45,ledge:true})
  p.solid(13.25,47.9,29,.64,5.94,7.34)
  p.draw(Infinity,b=>b.box(13.25,47.9,29,.64,5.94,7.34,teal))
  const front=p.mass(0,0,34,13,9,'mill',0xad684a,{roof:false})
  lights(p,front,3)
  p.mass(34,0,56,13,15,'arc',0x85483a,{kind:'brick'})
  p.mass(0,45,24,55,13,'home',0xa77252)
  p.mass(24,45,41,55,6,'mill',0x7b4644)
  p.mass(47,19,56,44,4,'mill',0x806662,{kind:'iron'})
  for(const m of bins) for(const f of m.faces) f.shop=false
  p.draw(240,b=>{
    b.box(27.5,45.3,29,29.4,.64,8.24,teal)
    b.box(6.5,62.86,29,13.5,.62,24.5,teal)
    for(let i=0;i<bins.length;i++) {
      const {x,z}=bins[i]
      // Dark cap belts continue across the seams.
      band(b,x,43.84,z,5.08,1.45,rust,20)
      b.push(x,0,z,z<29?Math.PI:0)
      grain(b,i%2?(i-1)/2+3:i/2)
      b.pop()
    }
  })
  p.draw(125,b=>{
    for(let i=0;i<bins.length;i++){
      const m=bins[i]
      for(const y of [-13.1,-8,6,26.5,40.6]) band(b,m.x,y,m.z,5.08,y===-8?1.23:.25,y===-8?teal:iron,20)
      const side=m.z<29?1:-1
      b.push(m.x,0,m.z,side>0?Math.PI:0)
      b.push(0,0,0,.96)
      b.box(0,12.1,5.09,.54,62.1,.32,{color:0x99816d,kind:'stone'})
      b.box(-.18,12,5.25,.13,62,.2,iron)
      b.box(0,42.05,5.32,1.19,.58,.36,zinc)
      b.box(.18,41.66,5.45,.51,.32,.24,lamp)
      b.pop()
      b.pop()
    }
    for(const z of [24.92,33.08]) ties(b,13.1,42,45.53,z,ochre)
    for(const x of [13.5,18,22.5,27.5,32.5,37.5,41.8]) b.box(x,48,29,.18,5.1,7.42,teal)
    for(const z of [21.5,36.5]) {
      b.box(13.24,54.52,z,.48,20.84,.63,iron)
      b.box(13.49,54.52,z,.13,20.84,.18,ochre)
    }
    b.box(6.5,63.86,29,13.36,.22,24.34,cream)
  })
  p.draw(70,b=>{
    const random=rng(head.seed)
    for(const m of bins){
      for(const f of m.faces){
        if(f.nx<-.35 || f.nz*(m.z<29?-1:1)<.25) continue
        b.push(f.x,0,f.z,f.yaw)
        for(let j=0;j<4;j++){
          const x0=(random()-.5)*f.width*.64, j0=43-random()*1.4
          b.tri([x0,j0,.032],[x0+.13+random()*.22,j0,.032],[x0-.17,j0-1-random()*13,.032],
            random()>.6?0x906851:0xc5a087)
        }
        panel(b,-f.width*.5,-18.6,f.width*.5,-17.6,.055,iron)
        b.pop()
      }
      b.push(m.x,0,m.z,(m.z<29?Math.PI:0)+.96)
      for(let i=0;i<2;i++){
        const u=i?.35:-.35, v=5.28
        b.box(u,12.5,v,.08,63,.083,rust)
        for(let j=0;j<16;j++) b.box(u,-18+j*4,v,.23,.102,.16,iron)
      }
      b.pop()
    }
  })
}
