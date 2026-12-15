import { rose, buff, chalk, plinth, slate, iron, pitch, blue, green, copper,
  brass, gold, milk, amber, tile, glass, inset, slash, ring, heron, both } from './relief.js'

const depth=19.75

// Pressure doors to the anchor chambers. Bits of old sign paint show
// through the green on the framed metal panels.
function gallery(b,d,random) {
  for (const x of [-3.51,3.51]) {
    inset(b,x,-12.36,.065,6.13,9.5,plinth)
    inset(b,x,-12.36,.117,5.48,9.13,pitch)
    for (const side of both) {
      const u=x+side*1.26
      inset(d,u,-14.318,.132,2.41,4.71,green)
      inset(d,u,-14.113,.163,2.131,2.89,iron)
      inset(d,u,-14.113,.175,1.843,2.61,copper)
      for (let i=0;i<9;i++) {
        const y=-12.79-i*.31
        inset(d,u,y,.198,1.83,.147,green)
        if (random()>.3) inset(d,u+random()-.45,y+.08,.21,.19+random()*.71,.043,brass)
      }
      d.box(x+side*.23,-14.51,.237,.113,.92,.156,brass)
      d.box(x+side*2.95,-14.208,.216,.49,5.66,.406,buff)
    }
    d.box(x,-11.57,.261,6.26,.351,.642,chalk)
    d.box(x,-11.783,.132,6.51,.128,.439,plinth)
    for (let k=0;k<7;k++) {
      const q=x+(k-3)*.748
      inset(d,q,-9.71,.14,.633,2.66,random()>.77?{...glass,color:0xd9875b,glow:-.87}:glass)
      slash(d,q-.323,-10.66,q+.31,-9.52,.165,.092,blue)
      inset(d,q,-9.73,.186,.645,.111,green)
    }
    d.box(x,-8.13,.157,5.8,.253,.489,copper)
  }
  for (const x of [-7.03,0,7.03]) {
    d.box(x,-12.37,.21,.773,9.652,.524,plinth)
    d.box(x,-12.92,.413,.891,2.22,.53,iron)
    d.box(x,-12.93,.688,.54,1.68,.128,amber)
    d.box(x,-11.85,.577,1.19,.231,.92,green)
    inset(d,x,-12.93,.76,.059,1.76,green)
  }
}

function serviceSteps({b,d,solid},face) {
  // The flood sill of the pressure doors is seven feet above the park.
  // On the avenue side only one set of stairs fits under the skew vault.
  const top=-16.704, floor=-19.05, rise=top-floor
  const landing=9.733, run=6.94, x=face<0?-9.28:-12.79, w=face<0?13.88:6.85
  const z=(j,h,u)=>[x+u,h,-face*(landing+run*j/14)]
  b.box(-9.28,(top-19.21)*.5,-face*8.885,13.976,top+19.21,1.704,plinth)
  solid(-9.28,-18.063,face*8.885,13.976,2.421,1.704,false)
  solid(-9.28,top-.112,face*8.708,13.976,.224,1.35,false)
  if (face>0) solid(-5.706,top-.112,face*9.551,6.84,.224,.364,false)
  solid(x,(top+floor)*.5-1.281,face*(landing+run/2),w,2.562,run,false,face*rise/run)
  for (let j=0;j<14;j++) {
    const y=top-(j+.5)*rise/14, u=w*.5
    b.quad(z(j,y,-u),z(j,y,u),z(j+1,y,u),z(j+1,y,-u),j%3?buff:rose)
    b.quad(z(j+1,y,-u),z(j+1,y,u),z(j+1,y-rise/14,u),z(j+1,y-rise/14,-u),plinth)
    d.quad(z(j+.87,y+.011,-u),z(j+.87,y+.011,u),
      z(j+.98,y+.011,u),z(j+.98,y+.011,-u),chalk)
    for (const side of both) {
      const p=side*u
      b.quad(z(j,y,p),z(j+1,y,p),z(j+1,floor-.14,p),z(j,floor-.14,p),rose)
    }
  }
  for (const side of both) {
    const u=side*(w/2-.136)
    b.beam(z(0,top+.957,u),z(14,floor+.957,u),.132,.146,copper)
    d.beam(z(0,top+1.025,u),z(14,floor+1.025,u),.154,.046,brass)
    solid(x+u,(top+floor)*.5+.472,face*(landing+run/2),.136,1.073,run,false,face*rise/run)
    for (let i=0;i<=14;i++) {
      const y=top-i*rise/14, p=i%2 ? .046 : .119
      d.box(x+u,y+.446,z(i,y,u)[2],p,1.067,p,green)
    }
    d.beam(z(0,top+.541,u),z(14,floor+.541,u),.079,.077,blue)
  }
}

function abutment(site,random) {
  const {b,d,place,solid,grade,bulb}=site
  // A wedge-shaped transfer block over the avenue takes the load of
  // the outer saddle. The skewed foundation stays entirely on the lot.
  const x=-9.28, top=grade(0)-1.43
  place(x,-12.022,0,19.81,14.42,16.062,rose)
  place(x,-18.327,0,20.76,1.96,16.855,plinth)
  place(x,-17.22,0,20.85,.352,16.938,buff)
  place(x,-7.382,0,20.61,.629,16.76,buff)
  place(0,(top-5.23)/2,0,39.48,top+5.23,19.16,rose)
  place(0,-5.317,0,39.81,.612,19.52,plinth)
  place(0,-4.889,0,40.24,.322,19.84,chalk)
  place(0,top-.735,0,40.02,1.41,19.73,plinth)
  place(0,top-.346,0,40.32,.543,19.89,buff)
  for (let j=0;j<13;j++) {
    const point=(i,t)=>[.59+18.87*i/13,-5.49-5.044*(1-i/13)**2,-t]
    const a=point(j,8), c=point(j+1,8)
    const steps=Math.ceil((c[1]-a[1])/.25)
    for (let k=0;k<steps;k++) {
      const f=(k+.5)/steps
      const h=-5.33-a[1]-f*(c[1]-a[1])
      solid(a[0]+f*(c[0]-a[0]),-5.33-h/2,0,(c[0]-a[0])/steps,h,16)
    }
    b.quad(a,c,point(j+1,-8),point(j,-8),iron)
    for (const t of [-8,-3,3,8]) {
      const u=point(j,t), v=point(j+1,t)
      if (Math.abs(t)===8)
        b.quad(u,v,[v[0],-5.392,-t],[u[0],-5.392,-t],plinth)
      d.beam(u,v,.39,.41,green,[0,0,1])
    }
  }
  for (let f=0;f<4;f++) {
    const front=f%2===0, sign=f<2?1:-1
    const length=front?19.76:16
    for (const batch of [b,d]) batch.push(x+(front?0:sign*9.905),0,front?sign*8.031:0,f*Math.PI/2)
    for (let i=0;i<13;i++) {
      let k=-length/2
      const y=-16.59+i*.884
      while (k<length/2-.015) {
        const w=Math.min(length/2-k,1.938+random()*2.278)
        const a=random()
        if (w>.115) inset(d,k+w/2,y,.034,w-.041,.841,
          {kind:'stone',color:[.54+.153*a,.358+.113*a,.319+.064*a]})
        k+=w
      }
    }
    gallery(b,d,random)
    b.pop()
    d.pop()
    d.push(front?0:sign*19.74,0,front?sign*9.58:0,f*Math.PI/2)
    const n=front?10:5, pitch=(front?39.46:19.15)/n
    for (let i=0;i<n;i++) {
      const u=(i-(n-1)*.5)*pitch
      inset(d,u,-2.654,.068,pitch-.143,3.42,plinth)
      inset(d,u,-2.654,.092,pitch-.471,3.12,slate)
      for (let j=-3;j<=3;j++) {
        inset(d,u,-2.654+j*.382,.121,pitch-.796,.26,j===0?green:iron)
        inset(d,u,-2.54+j*.382,.144,pitch-.796,.051,j===0?brass:green)
      }
      d.box(u+pitch/2,-2.654,.115,.332,4.146,.329,buff)
    }
    d.pop()
  }
  for (const t of both) {
    serviceSteps(site,t)
    for (const q of [-7.03,0,7.03]) bulb(x+q,-12.93,t*8.81,.24,0xff9445,.57)
  }
}

// A shallow barrel over each roadway and one uninterrupted opening over
// the promenade. Its carved arch rings carry down to the impost mouldings.
function barrel({b,d,solid,grade},x) {
  const spring=grade(0)+4.46, cap=grade(0)+7.35
  const n=14
  const pt=(i,t,r=0)=>[x+(5.31+r)*Math.cos(Math.PI*i/n),
    spring+(1.99+r)*Math.sin(Math.PI*i/n),-t]
  for (let j=0;j<n;j++) {
    const a=pt(j,-9.223), c=pt(j+1,-9.223)
    b.quad(a,c,pt(j+1,9.223),pt(j,9.223),j%3?slate:plinth)
    const count=Math.ceil(Math.abs(c[1]-a[1])/.27)
    for (let k=0;k<count;k++) {
      const u=(k+.5)/count, h=cap-a[1]-u*(c[1]-a[1])
      solid(a[0]+(c[0]-a[0])*u,cap-h/2,0,(a[0]-c[0])/count,h,18.45)
    }
    for (const side of both) {
      const t=side*9.219, u=side*9.507
      b.quad(pt(j,t),pt(j+1,t),[c[0],cap,-t],[a[0],cap,-t],rose)
      b.quad(pt(j,u),pt(j+1,u),pt(j+1,u,.67),pt(j,u,.67),j%3===2?buff:chalk)
      d.quad(pt(j,t),pt(j+1,t),pt(j+1,u),pt(j,u),plinth)
      d.quad(pt(j,t,.67),pt(j+1,t,.67),pt(j+1,u,.67),pt(j,u,.67),plinth)
      d.quad(pt(j,u*1.003,.17),pt(j+1,u*1.003,.17),
        pt(j+1,u*1.003,.104),pt(j,u*1.003,.104),brass)
    }
  }
  for (const side of both) {
    b.box(x,cap-.61,-side*9.52,.963,1.48,.64,chalk)
    d.box(x,cap-.509,-side*9.862,.537,.932,.081,brass)
    d.box(x,cap-.537,-side*9.927,.217,.624,.061,green)
    for (const t of [-5.68,0,5.68]) {
      d.box(x+side*2.99,spring+1.384,-t,1.46,.34,.478,green)
      d.box(x+side*2.99,spring+1.218,-t,1.217,.11,.312,milk)
    }
  }
}

function clock({b,d,grade,place,bulb}) {
  const y=grade(0)+11.97
  // Carry a continuous face just past the cornice below. A climber can
  // now come straight up the clock without catching on a shallow return.
  place(0,y-.091,0,8.46,6.44,depth,rose)
  place(0,y+3.248,0,8.64,.45,depth,plinth)
  place(0,y+3.631,0,9,.35,depth,copper)
  place(0,y+3.873,0,9.21,.19,depth,brass)
  // Tiered ridge and folded sheets over the flat maintenance gallery.
  for (let i=0;i<4;i++) {
    place(0,y+4.091+i*.33,0,6.17-i*1.03,.382,17.64-i*1.11,i%2?green:copper)
  }
  for (const side of both) {
    const t=-side*depth*.5
    for (const batch of [b,d]) batch.push(0,y,-t,side<0?Math.PI:0)
    for (const q of both) {
      b.box(q*3.766,-.027,.141,.789,6.124,.38,buff)
      d.box(q*3.745,.113,.368,.431,5.703,.129,copper)
      inset(d,q*3.745,.113,.443,.134,5.29,brass)
    }
    ring(b,0,0,.178,3.111,0,green)
    ring(b,0,0,.197,2.698,0,{kind:'ceramic',color:0xeacc8b,glow:.73})
    ring(d,0,0,.232,2.937,2.783,brass)
    ring(d,0,0,.25,2.247,2.204,green)
    for (let j=0;j<60;j++) {
      const angle=j*Math.PI/30, x=Math.sin(angle), v=Math.cos(angle)
      const major=j%5===0
      slash(d,2.554*x,2.554*v,(major?2.06:2.43)*x,(major?2.06:2.43)*v,.272,major ? .143 : .057,green)
    }
    for (const [n,length,w] of [[28.667,1.69,.262],[44,2.11,.148]]) {
      const x=Math.sin(n*Math.PI/30), v=Math.cos(n*Math.PI/30)
      slash(b,-.39*x,-.39*v,length*x,length*v,.285,w,iron,w*.29)
    }
    ring(d,0,0,.327,.226,0,brass,12)
    ring(d,0,0,.333,.117,0,blue,12)
    b.pop()
    d.pop()
    for (const f of both) {
      d.push(f*4.23,y,-side*4.5,f*Math.PI/2)
      inset(d,0,0,.04,7.62,5.11,plinth)
      inset(d,0,0,.061,7.34,4.89,green)
      for (let j=-4;j<=4;j++) {
        inset(d,j*.773,-.21,.094,.632,3.449,glass)
        inset(d,j*.773,1.794,.094,.632,.395,milk)
      }
      heron(d,0,-.681,.116,2.18,f)
      d.pop()
    }
    place(0,y+5.711,side*5.947,.486,.722,.486,green)
    bulb(0,y+6.18,side*5.947,.297,0xff5236,.92,side)
  }
}

export function anchorage(site,random) {
  const {b,d,place,light,bulb,grade}=site
  const y=grade(0)
  abutment(site,random)
  for (const side of both) {
    barrel(site,side*9.62)
    for (const outer of [true,false]) {
      const x=side*(outer?17.267:3.46), w=outer?4.721:2.248
      place(x,y+2.961,0,w,9.543,depth,buff)
      place(x,y-.183,0,w+.078,1.97,18.728,plinth)
      place(x,y+4.497,0,w+.082,.379,depth,chalk)
      place(x,y+8.812,0,w+.059,2.169,depth,rose)
      if (outer) {
        place(x,y+10.153,0,w+.453,.56,19.187,green)
        place(x,y+10.587,0,w+.57,.37,19.393,brass)
        for (const t of [-6.88,6.88]) {
          place(x,y+11.871,t,3.51,2.54,3.54,copper)
          place(x,y+12.629,t,2.48,3.178,2.518,milk)
          place(x,y+14.288,t,3.45,.526,3.45,green)
          place(x,y+14.751,t,2.443,.488,2.45,brass)
          for (const dx of both) for (const dz of both)
            d.box(x+dx*1.198,y+13.448,-t+dz*1.198,.212,1.515,.212,green)
          bulb(x,y+15.071,t,.211,0xff6c4a,.89,t)
        }
        d.push(side*19.628,y,0,side*Math.PI/2)
        for (let j=-2;j<=2;j++) {
          const u=j*3.431
          inset(d,u,2.46,.056,2.984,3.852,plinth)
          inset(d,u,2.46,.094,2.641,3.418,green)
          for (let k=-3;k<=3;k++) inset(d,u,2.46+k*.423,.139,2.285,.287,blue)
          inset(d,u,6.224,.076,2.91,2.267,rose)
          heron(d,u,5.91,.123,1.121,side)
        }
        d.pop()
      }
      const socket=side*(outer?15.62:2.56)
      for (const f of both) {
        d.push(x,y,f*depth*.5,f<0?Math.PI:0)
        inset(d,0,4.497,.019,w+.082,.379,chalk)
        inset(d,0,2.548,.04,w-.512,3.174,plinth)
        inset(d,0,2.548,.063,w-.853,2.868,green)
        d.box(0,2.587,.141,.54,1.687,.217,milk)
        d.box(0,3.466,.211,.764,.187,.54,green)
        d.box(0,1.735,.181,.683,.19,.473,brass)
        inset(d,0,2.579,.262,.064,1.729,brass)
        d.pop()
      }
      const a=[socket,10.948,10.611], c=[socket,10.874,9.146]
      d.rod(a,c,outer ? .535 : .483,green,10)
      d.rod(a,[socket,10.927,10.33],outer ? .581 : .518,brass,10)
      d.box(socket,10.298,9.532,.771,.779,.571,iron)
    }
  }
  place(0,y+6.897,0,4.812,1.41,depth,plinth)
  place(0,y+7.589,0,39.488,.604,depth,buff)
  place(0,y+8.123,0,39.817,.568,depth,green)
  place(0,y+8.536,0,40.092,.271,depth,chalk)
  for (const face of both) {
    const z=face*(depth/2+.083)
    inset(b,0,y+7.563,z,39.488,.562,buff)
    inset(b,0,y+8.121,z,39.817,.554,green)
    inset(b,0,y+8.536,z,40.092,.276,chalk)
  }
  for (const t of [-7.223,-1.914,3.18,8.11]) {
    d.box(0,y+6.134,-t,4.427,.25,.381,copper)
    d.box(0,y+5.963,-t,1.91,.135,.242,milk)
    if (Math.abs(t)>5) light(0,y+5.71,t,7.95,0xffb276,.75)
  }
  for (const side of both) {
    d.push(side*2.336,y,0,-side*Math.PI/2)
    for (let j=-2;j<=2;j++) {
      const x=j*3.543
      inset(d,x,3.67,.02,3.32,4.11,plinth)
      inset(d,x,3.67,.044,3.165,3.89,copper)
      inset(d,x,3.81,.069,2.925,3.41,tile)
      heron(d,x,3.216,.087,1.083,side,j%2?chalk:gold,green)
      for (let k=0;k<3;k++) inset(d,x,2.148+k*.098,.118,2.852,.031,brass)
    }
    d.pop()
  }
  clock(site)
}
