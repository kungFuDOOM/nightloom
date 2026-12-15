import {brick,stone,metal,tube,both,iron,edge,coal,copper,brass,panel,pier,sill,terrace,returns,exit,condenser,guard,bed} from './shop.js'

const clay=brick(0x974844), plum=brick(0x743948), salt=stone(0xc88a6d)
const frame=metal(0x48626a), linen={kind:'cloth',color:0xe7bf9b}

// An old cutting room with a line for freshly dyed lengths. Tie the cloth
// to a cable with a little sag, and expose the lighter selvedges.
function bolt(b,x,y) {
  for(const k of both) {
    b.box(x+2.63*k,y+.242,.064,.151,.472,.147,frame)
    b.beam([x+2.63*k,y+.427,.095],[x+2.63*k,y,.88],.067,.063,iron)
    b.beam([x+2.63*k,y,.052],[x+2.63*k,y,.94],.064,.065,iron)
  }
  const at=u=>[x+u,y-.21*(1-(u/2.63)**2),.807]
  for(let k=-2;k<2;k++)b.beam(at(k*1.315),at((k+1)*1.315),.023,.023,iron)
  for(const [a,w,h,color] of [[-2.35,1.15,1.92,0xbf4441],[-1,.83,1.21,0xffce85],
    [-.04,1.13,1.76,0x5e968d],[1.21,1.15,2.19,0xca5f47]]) {
    const bolt={kind:'cloth',color}
    function cloth(t,s) {
      const [u,v,z]=at(a+w*t)
      return [u+h*s*.126,v-h*s+.082*t*s,z+s*(.147+.111*Math.sin(9*t))+.073*Math.sin(11*t)*Math.min(1,s*3)]
    }
    for(let j=0;j<5;j++) {
      const low=j*.2,high=low+.2
      let p=cloth(low,0),s=cloth(high,0)
      for(const band of [.849,.915,1]) {
        const q=cloth(low,band),r=cloth(high,band)
        const dye=band===.915?linen:bolt
        b.quad(p,q,r,s,j===2?{...dye,ao:.71}:dye)
        b.quad(s,r,q,p,dye)
        p=q
        s=r
      }
    }
    for(const t of [.09,.92])b.box(...cloth(t,0),.046,.139,.073,brass)
  }
}

function weave(f,base,top,n,rows,open,ad,shared,landing) {
  const {width,b,room,near,dice}=f
  const pitch=(width-1.42)/n, height=(top-base)/rows
  const low=shared?Math.ceil((shared-base)/height):0
  const cove=shared||base
  f.wall(base,top,plum,1)
  for(let j=0;j<=n;j++) {
    const u=pitch*(j-n/2), middle=ad && j===2
    const y=middle?base+height*5-.11:cove
    const end=j===0||j===n
    const stop=open?top+.84:top
    pier(b,u,y,stop,end?.88:.72,.32,clay)
    panel(b,u,y+.12,.347,end?.36:.2,stop-y-.12,brick(0xb95d47))
    if(open) {
      b.box(u,top+.74,.043,.94,.28,.72,salt)
      b.box(u,top+.96,.041,.7,.19,.68,frame)
      b.box(u,top+1.09,.035,.53,.101,.54,edge)
      panel(b,u,top-1.68,.367,.44,1.41,frame)
      for(const p of both)panel(b,u+p*.092,top-1.57,.389,.086,1.29,brass)
    }
    if(!low && !middle) {
      pier(b,u,y,y+1.12,.92,.39,salt)
      sill(b,u,y+1.21,.99,.44,.11,edge)
    }
    if(j===n)continue
    const x=u+pitch/2
    if(!ad || j===0 || j===3)panel(b,x,cove,.031,pitch-.72,top-cove,brick(j%2?0x7f3d44:0x703644))
    for(let k=low;k<rows;k++) {
      if(ad && k<5 && (j===1||j===2))continue
      const y=base+k*height
      if(landing && j===0 && k===0) {
        exit(f,x,base,frame)
        continue
      }
      if(ad&&j===2&&k===12) {
        exit(f,x-.815,y+.285,frame)
        room(x+.803,y+.62,1.425,height-1.18,'home','bright')
        continue
      }
      const w=pitch-.85
      const on=(k===rows-1 || k===6) && j%3!==1
      room(x,y+.62,w,height-1.18,'steel',on?(dice()<.48?'soft':'bright'):undefined,.093)
      if(dice()<.056)near(b=>condenser(b,x-.57,y+.62))
    }
  }
  for(let k=low;k<rows;k++) {
    const y=base+k*height
    const short=ad&&(k<5||k===12)||landing&&k===0
    const stripe=(x,w)=>{
      sill(b,x,y+.62,w,.217,.155,k%5===0?salt:frame)
      panel(b,x,y+.31,.088,w,.16,coal)
    }
    if(short) {
      for(let j=0;j<n;j++)if((!ad||j===0||j===3||j===1&&k===12)&&(!landing||j>0))stripe((j+.5-n/2)*pitch,pitch)
    } else stripe(0,width-1.37)
  }
  if(open)terrace(f,top,salt,frame)
  else {
    sill(b,0,top,width-1.38,.217,.15,frame)
    returns(f,top,pitch,salt,frame)
  }
  if(ad) {
    for(const y of [-14.25,4.04]) {
      b.box(0,y,.177,7.93,.254,.439,salt)
      b.box(0,y+.151,.2,8.16,.053,.48,edge)
    }
    const x=1.62,y=base+height*12+.19
    b.box(x,y,.609,6.28,.19,1.256,iron)
    b.box(x,y+.048,1.224,6.384,.155,.117,frame)
    f.ledge(x,y,.609,6.28,.19,1.256,{tag:'balcony'})
    for(const p of [-1,0,1])b.beam([x+2.68*p,y-.874,.143],[x+2.68*p,y-.113,1.12],.101,.117,iron)
    near(b=>{
      bolt(b,x,y+3.061)
      guard(b,x,y+.067,1.238,6.17,frame)
      for(const p of both) {
        b.box(x+p*3.067,y+.512,.683,.05,.971,.068,iron)
        b.box(x+p*3.067,y+.416,.671,.052,.051,1.056,iron)
      }
    })
  }
}

function stair(t,y) {
  const {b,sides,mass,detail}=t
  const x=-1.76,z=-5.41
  mass(4.39,3.614,y,y+3.39,x,z,7)
  sides(4.39,3.614,f=>{
    f.wall(y,y+3.39,clay,2)
    if(f.side==='+z') {
      exit(f,-.833,y,frame)
      f.room(.89,y+.845,1.1,1.513,'home','soft')
    } else if(f.side==='+x') {
      for(const p of both)f.room(p*.987,y+1.095,.791,1.531,'home','dark')
    } else {
      f.room(0,y+1.095,f.width-1.42,1.65,'steel',f.side==='-z'?'bright':'dark')
      sill(b,0,y+1.088,f.width-1.302,.242,.13,salt)
    }
  },x,z)
  b.box(x,y+3.219,z,4.71,.203,3.93,frame)
  b.box(x,y+3.378,z,4.801,.074,4.01,salt)
  for(const p of both) {
    const h=p<0?1.43:1.06
    b.rod([x+p*.371,y+3.39,z],[x+p*.371,y+3.39+h,z],.183,frame,7)
    b.rod([x+p*.371,y+3.28+h,z],[x+p*.371,y+3.48+h,z],.329,iron,7,.115)
    t.solid(x+p*.371,y+3.39+h/2,z,.371,h,.371,{grip:false})
  }
  detail(b=>{
    for(const p of both)b.box(x+2.419,y+1.81,z+p*.271,.069,3.603,.067,frame)
    for(let i=0;i<11;i++)b.box(x+2.44,y+.277+i*.307,z,.046,.054,.548,iron)
    for(const p of both)for(const h of [.211,2.923])b.box(x+2.304,y+h,z+p*.271,.274,.084,.084,iron)
    b.box(x+2.194,y+.704,z+.983,.349,1.013,.694,iron)
    b.box(x+2.381,y+.763,z+.983,.049,.837,.627,frame)
  })
}

// Four heavy shoes, a working walk, the standing tank and hoop iron.
// House the standpipe inside the diagonally braced tower.
function tank({b,solid,detail},y) {
  const z=1.67
  function ring(a,h,r,t,style,cap=false) {
    b.rod([0,y+a,z],[0,y+h,z],r,style,18,t,cap)
  }
  for(const p of both)for(const q of both) {
    b.box(1.9*p,y+.19,z+q*1.9,.79,.38,.73,coal)
    b.box(1.9*p,y+1.76,z+q*1.9,.245,3.42,.245,iron)
    b.beam([p*1.9,y+.32,z+q*1.9],[-p*1.9,y+3.1,z+q*1.9],.104,.123,iron)
    b.beam([p*1.9,y+.32,z+q*1.9],[p*1.9,y+3.1,z-q*1.9],.105,.12,iron)
    solid(p*1.9,y+1.64,z+q*1.9,.38,3.28,.38)
  }
  ring(0,3.33,.39,.39,frame)
  solid(0,y+1.64,z,.75,3.28,.75)
  b.box(0,y+3.18,z,5.88,.3,5.94,iron)
  b.box(0,y+3.4,z,5.94,.14,6.11,frame)
  solid(0,y+3.29,z,5.94,.36,6.11)
  const point=(i,h,r)=>[r*Math.sin(i*Math.PI/9),y+h,z+r*Math.cos(i*Math.PI/9)]
  for(let i=0;i<18;i++) {
    const staves=[0xa66343,0x815046,0x975c42,0x84423d,0xa06349]
    const t={kind:'wood',color:staves[i%5]}
    b.quad(point(i,3.47,2.48),point(i+1,3.47,2.48),point(i+1,8.46,2.48),point(i,8.46,2.48),t)
  }
  for(const h of [3.58,3.84,4.26,4.87,5.77,7.05,8.18])ring(h,h+.079,2.52,2.52,iron)
  ring(8.37,8.55,2.76,2.76,iron,true)
  ring(8.55,10.24,2.79,.22,copper)
  ring(10.23,10.4,.257,.245,brass,true)
  solid(0,y+5.986,z,4.98,5.032,4.98,{r:2.49})
  solid(0,y+8.935,z,3.8,.87,3.8,{r:1.9})
  solid(0,y+9.885,z,1.6,1.03,1.6,{r:.8})
  detail(b=>{
    for(const a of both)b.box(a*.264,y+4.48,z-3.09,.062,8.96,.074,frame)
    for(let i=1;i<26;i++)b.box(0,y+i*.334,z-3.12,.546,.051,.057,iron)
    for(const h of [3.2,5.79,8.18])b.box(0,y+h,z-2.784,.08,.064,.65,frame)
    for(let k=0;k<18;k+=2)b.beam(point(k,8.59,2.74),point(k,10.24,.195),.064,.059,frame)
    for(let i=-2;i<=2;i++)b.box(i*1.39,y+3.26,z-2.999,.13,.221,.13,edge)
    for(const s of both) {
      b.box(s*.26,y+.095,z-3.09,.22,.183,.183,iron)
      b.box(s*.26,y+8.174,z-2.797,.062,.08,.691,iron)
    }
  })
}

export function needle(t) {
  const {w,d,mass,sides,b,cut,solid}=t
  // The long flank is one elevation. Its middle four piers run straight
  // through the cutting-room terrace to the sample loft above.
  const a=-14.65,h=52.85,k=75.35,m=86.6
  const mid=1.42+(d-1.42)*4/6, head=1.42+(w-1.42)/2
  mass(w,d,-19.05,h)
  mass(w,mid,h,k)
  mass(head,mid,k,m)
  sides(w,d,f=>{
    const side=f.side.endsWith('x')
    const shared=f.side==='+x'?14.5:0
    weave(f,a,h,side?6:4,18,!side,f.side==='-z',shared,false)
  })
  cut()
  sides(w,mid,f=>{
    const side=f.side.endsWith('x')
    weave(f,h,k,4,6,side,false,0,!side)
  })
  sides(head,mid,f=>{
    const side=f.side.endsWith('x')
    weave(f,k,m,side?4:2,3,true,false,0,side)
  })
  for(const p of both) {
    // Roof monitors over the original cutting floor.
    const z=p*(mid/2+1.81)
    b.box(2,h+.242,z,6.06,.472,1.71,iron)
    solid(2,h+.425,z,6.06,.85,1.71)
    for(let i=0;i<6;i++) {
      const x=-1+i
      for(const s of both) {
        const c=[x,h+.47,z+s*.839],q=[x+.94,h+.47,z+s*.839]
        const e=[x+.94,h+.945,z],v=[x,h+.945,z]
        const glass=i===4?tube(0xffb075,-.83):{kind:'glass',color:0x698492}
        if(s===1)b.quad(c,q,e,v,glass)
        else b.quad(q,c,v,e,glass)
        b.beam(c,v,.07,.081,frame)
      }
    }
    b.box(2,h+.951,z,6.09,.091,.113,frame)
    for(const q of both) {
      const x=2+q*2.988
      b.tri([x,h+.45,z+q*.852],[x,h+.45,z-q*.852],[x,h+.961,z],frame)
    }
    b.beam([4.96,h+.465,z-.835],[4.96,h+.945,z],.086,.101,frame)
    b.beam([4.96,h+.465,z+.835],[4.96,h+.945,z],.086,.101,frame)
  }
  cut()
  tank(t,m)
  stair(t,m)
  bed(t,6.974,k,-5.79,Math.PI/2,3.44,true)
  bed(t,-6.732,k,3.863,Math.PI/2,2.813)
}
