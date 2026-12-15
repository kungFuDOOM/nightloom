import {stone,metal,tube,both,iron,brass,panel,pier,sill,mold,terrace,returns,exit,condenser,bed,guard} from './shop.js'

const rose=stone(0xb67965),tan=stone(0xd49f7d),cream=stone(0xe6be94)
const copper=metal(0x4d887e),jade=metal(0x285661),wine=metal(0x783644)
const rise=3.55

function fan(f,x,y,w,h) {
  const {b,room}=f
  const r=(w+.22)/2
  const spring=y+h-r-.38
  const point=(i,a,z)=>[x+a*Math.cos(i*Math.PI/8),spring+a*Math.sin(i*Math.PI/8),z]
  room(x,y,w-.09,spring-y,'steel',f.dice()<.739?'bright':'soft',.123)
  const glass=tube(0xffab6c,-.984)
  for(let i=0;i<8;i++) {
    b.tri([x,spring,.133],point(i,r-.12,.133),point(i+1,r-.12,.133),i%2?glass:jade)
    b.quad(point(i,r-.12,.163),point(i,r+.014,.163),point(i+1,r+.014,.163),point(i+1,r-.12,.163),cream)
  }
  for(const p of both)panel(b,x+p*(r-.054),y,.164,.132,spring-y,cream)
  panel(b,x,spring-.119,.193,w+.23,.148,jade)
  sill(b,x,y,w+.23,.219,.152,tan)
  b.quad([x-.103,spring+r-.21,.195],[x+.103,spring+r-.21,.195],
    [x+.16,spring+r+.18,.195],[x-.16,spring+r+.18,.195],cream)
}

function lights(f,x,start,rows,bay,outer,banquet,lobby) {
  const {b,room,near,dice}=f
  const pair=!outer&&Math.abs(x)<.05
  for(let i=0;i<rows;i++) {
    const dance=banquet&&i===rows-2
    const y=start+i*rise
    if(dance) {
      fan(f,x,y+.377,bay-1.01,rise*2-.53)
      if(!outer)near(b=>guard(b,x,y+.338,.437,bay-.907,brass))
      break
    }
    if(lobby&&i===0) {
      exit(f,x,y,wine)
      continue
    }
    const bright=(i===rows-3 && banquet)||(i===4&&lobby)
    if(pair) {
      for(const p of both)room(x+p*.613,y+.52,1.052,2.69,'home',bright?'bright':undefined,.11)
    } else {
      const arch=i===rows-1||i===0||i===1&&start<0
      const w=bay-(outer?1.501:1.32)
      room(x,y+.64,w,2.342,arch?'arch':'home',bright?'bright':undefined,.106)
      if(dice()<.04)near(b=>condenser(b,x+.225,y+.615))
    }
    if(!pair && i%3===2)panel(b,x,y+.4,.136,bay-1.24,.183,tan)
  }
}

function hall(f,base,rows,n,open,step=0) {
  const {b,width,side,wall}=f
  const top=base+rows*rise
  const pitch=(width-1.32)/n
  const low=side==='+x'&&base<0?9:0
  const from=base+rise*low
  const upper=base>106
  const long=rows>10
  const musicRoom=upper||(long&&open)
  wall(base,top,rose,5)
  const bands=musicRoom?rows-2:rows
  for(let j=0;j<n;j++) {
    const u=(j-(n-1)*.5)*pitch
    const end=j===0||j===n-1
    if(!end)panel(b,u,from,.052,pitch-.488,top-from,stone(j%2?0x95615c:0x8e5853))
    lights(f,u,from,rows-low,pitch,end,musicRoom,step&&j===0)
  }
  for(let j=0;j<=n;j++) {
    const x=(j-n/2)*pitch
    const strong=j===0||j===n||Math.abs(x)<pitch
    const broad=strong?.716:.418
    const depth=strong?.338:.199
    pier(b,x,from,top,broad,depth,strong?cream:tan)
    if(strong) {
      panel(b,x,from+.2,depth+.021,.322,top-from-.39,tan)
      panel(b,x,from+.46,depth+.042,.084,top-from-1.07,cream)
    }
    if(open&&strong) {
      const h=Math.abs(x)>pitch?.572:1.49
      b.box(x,top+h/2,.053,.777,h,.64,tan)
      b.box(x,top+h+.04,.067,.824,.141,.725,cream)
      panel(b,x,top-.963,.411,.307,h+.758,jade)
      panel(b,x,top-.883,.445,.106,h+.644,brass)
      b.box(x,top+h+.175,.07,.478,.156,.503,copper)
    }
  }
  if(base<0) {
    mold(b,width,base,[[0,0],[.054,.49,jade],[.23,.49,cream],[.319,.24,tan],[.36,.05,cream]])
    if(!low)mold(b,width,base+2*rise,[[-.454,.02],[-.24,.418,tan],[-.131,.446,cream],[0,0,tan]])
  }
  for(let i=low;i<bands;i++) {
    const y=base+i*rise
    if(i===0&&step)continue
    if(i%4===0||i===bands-1)sill(b,0,y+.478,width-1.379,.169,.123,tan)
  }
  if(musicRoom) {
    const start=top-2*rise
    panel(b,0,start-.506,.118,width-1.4,.37,jade)
    panel(b,0,start-.302,.145,width-1.4,.051,brass)
  }
  if(open)terrace(f,top,cream,jade)
  else returns(f,top,pitch,cream,jade)
  if(side.endsWith('z')&&base<0) {
    // Two pairs of French windows overlook the entrance. The narrow
    // standing balconies repeat the bronze of the cast fanlights.
    for(const p of both)for(const row of [2,14]) {
      const x=2*pitch*p,y=base+row*rise+.31
      const w=pitch+2.55
      b.box(x,y,.39,w,.234,.848,rose)
      b.box(x,y+.149,.419,w+.11,.113,.909,tan)
      b.box(x,y+.154,.883,w,.053,.056,brass)
      for(const s of both) {
        const a=x+s*pitch*.5
        b.beam([a,y-.722,.126],[a,y-.103,.708],.185,.203,rose)
      }
      f.ledge(x,y+.049,.395,w,.293,.864,{tag:'balcony'})
      f.near(b=>guard(b,x,y+.176,.778,w-.223,jade))
    }
  }
}

// Hanging fan lights in the long bronze and red lacquer entrance canopy.
function marquee(f) {
  const {b,near,ledge}=f
  const x=0,y=-14.96
  b.box(x,y+.16,.639,9.994,.292,1.366,wine)
  b.box(x,y+.345,.649,10.11,.071,1.419,brass)
  b.box(x,y+.015,.655,10.12,.074,1.405,brass)
  panel(b,x,y+.103,1.347,9.85,.057,tube(0xffb564,-1.52))
  ledge(0,y+.192,.664,10.11,.389,1.385,{tag:'awning'})
  for(const s of both)for(const p of [1.676,4.843]) {
    b.beam([s*p,y+.36,1.214],[s*p,y+1.89,.217],.045,.051,iron)
    b.box(s*p,y+1.878,.218,.176,.263,.414,brass)
  }
  near(b=>{
    for(let i=-6;i<=6;i++) {
      const u=i*.754
      b.box(u,y-.075,.89,.279,.114,.304,iron)
      b.box(u,y-.169,.89,.164,.142,.175,tube(0xffca71,-1.38))
    }
  })
}

function dormer(f,y) {
  const {b,room,ledge}=f
  const base=y+1.896,eave=y+4.286,peak=eave+.689
  const width=2.81
  b.box(0,(eave+base)*.5,-1.527,width,eave-base,3.054,jade)
  ledge(0,(eave+base)*.5,-1.52,width,eave-base,3.05)
  b.tri([-1.412,eave,0],[1.412,eave,0],[0,peak,0],copper)
  b.tri([-.941,eave+.04,.023],[.941,eave+.04,.023],[0,peak-.182,.023],jade)
  for(const p of both) {
    const [u,v]=p<0?[-1.563,0]:[0,1.563]
    const h=x=>x===0?peak:eave-.011
    b.quad([u,h(u),.23],[v,h(v),.23],[v,h(v),-3.211],[u,h(u),-3.211],copper)
    b.beam([u,h(u),.262],[v,h(v),.262],.13,.145,brass,[0,0,1])
    pier(b,1.209*p,base,eave,.264,.165,copper)
    room(p*.473,base+.507,.889,1.576,'arch',p>0?'bright':'soft')
  }
  sill(b,0,base+.517,2.729,.297,.129,brass)
  sill(b,0,eave,2.923,.297,.154,copper)
}

function cap(t,y,w,d) {
  const {b,solid,mass,sides,detail}=t
  // Hipped copper pavilion. The corner seams run unbroken from the
  // parapet to a small lantern. Space left round the base is walkable.
  function course(y0,y1,w0,d0,w1,d1,material,ribs) {
    const rise=y1-y0
    if(w0===w1)solid(0,(y0+y1)/2,0,2*w0,rise,2*d0)
    else {
      // The middle of each trapezoid is a single climb from eave to
      // ridge. End the solids one foot radius short across the pitch so
      // a neighbouring face cannot stop the player at a hip.
      const foot=.35
      if(w1>foot && d1>foot)for(const p of both) {
        solid(0,y0,p*(d0+d1)/2,2*(w1-foot),rise,d0-d1,
          {slope:-p*rise/(d0-d1)})
        solid(p*(w0+w1)/2,y0,0,2*(d1-foot),rise,w0-w1,
          {yaw:Math.PI/2,slope:-p*rise/(w0-w1)})
      }
      // Tapered corners close around those planes. Each overlapping
      // course rises less than one step, including at the finial.
      const count=Math.ceil(rise/.22)
      for(let i=1;i<=count;i++) {
        const q=i/count
        const w=Math.max(.04,w0+(w1-w0)*q-foot)
        const d=Math.max(.04,d0+(d1-d0)*q-foot)
        solid(0,y0+rise*(i-.5)/count,0,2*w,rise/count,2*d)
      }
    }
    for(let i=0;i<4;i++) {
      const [l,h,a,c]=i%2?[d0,w0,d1,w1]:[w0,d0,w1,d1]
      b.push(0,0,0,i*Math.PI/2)
      b.quad([-l,y0,h],[l,y0,h],[a,y1,c],[-a,y1,c],material)
      if(ribs)for(let j=-3;j<3;j++) {
        const u=j/3
        b.beam([l*u,y0,h],[a*u,y1,c],j===-3?.17:.071,.091,j===-3?brass:jade)
      }
      b.pop()
    }
  }
  const a=w/2-1.26,c=d/2-1.26
  const e=y+6.07
  course(y,y+.54,a,c,a,c,jade,false)
  course(y+.54,y+1.28,a,c,a-.48,c-.48,copper,false)
  course(y+1.28,e,a-.48,c-.48,2.507,2.507,copper,true)
  for(const p of both)t.plane(0,(c-1.336)*p,p<0?Math.PI:0,2.81,f=>dormer(f,y))
  b.box(0,e,0,5.317,.291,5.317,jade)
  b.box(0,e+.16,0,5.24,.087,5.24,brass)
  mass(4.833,4.833,e,e+5.57)
  sides(4.833,4.833,f=>{
    f.wall(e,e+5.57,tan,5)
    fan(f,0,e+.511,2.367,4.71)
    for(const s of both) {
      pier(b,s*1.937,e+.176,e+5.58,.492,.27,cream)
      panel(b,s*1.937,e+.317,.302,.182,5,jade)
      panel(b,s*1.937,e+.403,.338,.065,4.821,tube(0xffab54))
    }
    mold(b,4.833,e+5.57,[[-.272,0],[-.025,.357,tan],[.183,.357,cream],[.229,0,jade]])
  })
  const h=e+5.77
  course(h,h+2.84,2.556,2.556,.828,.828,copper,true)
  course(h+2.84,h+4.32,.828,.828,.313,.313,brass,false)
  b.rod([0,h+4.23,0],[0,144.77,0],.226,jade,8,.053)
  b.rod([0,144.62,0],[0,145,0],.16,tube(0xff5636,1.41),6)
  solid(0,(h+4.32+145)/2,0,.413,145-h-4.32,.413)
  detail(b=>{
    for(const p of both)for(const q of both) {
      const x=p*2.381,z=q*2.381
      b.rod([x,h+.11,z],[x,h+1.336,z],.204,brass,6,.044)
      b.box(x,h+.121,z,.48,.27,.472,jade)
    }
  })
}

function gardens(t) {
  const {b,detail}=t
  bed(t,-10.893,49.25,-5.05,Math.PI/2,4.315)
  bed(t,10.928,49.25,6.395,Math.PI/2,4.71,true)
  bed(t,-4.9,70.55,-10.547,0,3.963)
  bed(t,3.338,70.55,10.547,0,3.638,true)
  bed(t,-7.811,109.6,3.319,Math.PI/2,2.67)
  bed(t,7.811,109.6,-5.378,Math.PI/2,2.955)
  // A handful of old bulbs still hang from the terrace outside
  // the music room. Wind pulls the short droppers to the side.
  for(const p of both) {
    const x=7.828*p,y=109.6
    for(const z of [-5.675,5.675]) {
      b.box(x,y+1.478,z,.072,2.953,.074,jade)
      b.box(x,y+2.97,z,.153,.151,.151,brass)
      b.box(x,y+.625,z,.213,1.25,.213,tan)
    }
    detail(b=>{
      const pt=i=>[x+.149*Math.sin(Math.PI*i/8),y+2.838-.633*Math.sin(Math.PI*i/8),5.675*(i/4-1)]
      for(let i=0;i<8;i++) {
        b.beam(pt(i),pt(i+1),.026,.026,iron)
        if(i>0) {
          const [x0,h,z]=pt(i)
          b.box(x0,h-.042,z,.074,.107,.079,iron)
          b.rod([x0+.017,h-.221,z],[x0,h-.081,z],.063,tube(0xffb864,-1.484),5,.046)
        }
      }
    })
  }
}

export function ballroom(t) {
  const {mass,w,d,sides,cut}=t
  const a=-14.65
  let base=a
  // Hide the stairs in the deep ends. The returns of the long stone
  // pilasters align on the upper floors of the ballroom and the hotel.
  const x=(w-1.32)/7,z=(d-1.32)/7
  const stages=[[7,7,18],[5,7,6],[5,5,11],[3,5,4]]
  for(const [i,[cols,depth,rows]] of stages.entries()) {
    const width=x*cols+1.32,thick=z*depth+1.32
    const top=base+rows*rise
    mass(width,thick,i?base:-19.05,top)
    sides(width,thick,f=>{
      const cross=f.side.endsWith('x')
      const open=i===3||cross===(i%2===0)
      hall(f,base,rows,cross?depth:cols,open,i&&cross===(i%2===1))
      if(!i&&f.side==='-x')marquee(f)
    })
    cut()
    base=top
  }
  cap(t,base,x*3+1.32,z*5+1.32)
  gardens(t)
}
