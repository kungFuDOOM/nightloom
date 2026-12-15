import { rng } from '../../batch.js'

// Local z=0 lies midway between the two tracks. The two polished bands
// of each pair are at rail level, y=-5.5, 1.50 m apart.
const iron = (color,ao=1)=>({kind:'iron',color,ao})
const lead = iron(0x393849), soot=iron(0x272634,.8), nickel=iron(0x8c8289)
const sides=[-1,1]
const steel={color:0xffffff,kind:'iron'}

function strip(b, x0,x1, y0,z0, y1,z1, style,uv) {
  b.quad([x0,y0,z0],[x1,y0,z0],[x1,y1,z1],[x0,y1,z1],style,uv)
}

function runningRail(b,x0,x1,z,near) {
  if (!near) {
    strip(b,x0,x1,-5.5,z+.055,-5.5,z-.055,{color:0xc5a396,kind:'zinc'})
    for(const d of sides) strip(b,x0,x1,-5.68,z+d*.053,-5.50,z+d*.053,iron(0x734f49))
    return
  }
  // Step over the foot, web, rolled head and two fine bevels. Reserve
  // the pale ink for the worn running surface and the lip facing the sun.
  const profile=[
    [-.09,-5.68],[-.09,-5.653,0x4e4249],[-.017,-5.633,0x8d5f4b],
    [-.017,-5.562,0x714f45],[-.047,-5.556,0x493946],
    [-.047,-5.52,0x8a6c5f],[-.032,-5.5,0xe7c89e],
    [.031,-5.5,0xb59795],[.046,-5.515,0xa98883],
    [.046,-5.556,0x775461],[.017,-5.562,0x332634],
    [.017,-5.633,0x774543],[.09,-5.653,0x965644],[.09,-5.68,0x67454d]
  ]
  for(let i=1;i<profile.length;i++) {
    const [za,ya]=profile[i-1], [zb,yb,color]=profile[i]
    strip(b,x0,x1,yb,zb+z,ya,za+z,{color,kind:i>=6&&i<=8?'zinc':'iron'})
  }
}

function shoes(b,x,z) {
  for (const dz of sides) {
    const inside=z+dz*.044, heel=z+dz*.121
    const x0=x-.054, x1=x+.054
    strip(b,x0,x1,-5.613,inside,-5.604,heel,nickel)
    strip(b,x0,x1,-5.604,heel,-5.68,heel+dz*.038,lead)
  }
}

function sleepers(b,p,atlas,x0,x1,near) {
  const rand=rng(8193)
  const n=148
  for(let i=0;i<n;i++) {
    const x=x0+(x1-x0)*(i+.5)/n
    const thick=.119+.007*Math.sin(i*8.12+3)
    for (const side of sides) {
      const z=side*2.25
      const z0=z-1.36, z1=z+1.36, a=x-thick, c=x+thick
      p?.quad([a,-5.68,z0],[a,-5.68,z1],[c,-5.68,z1],[c,-5.68,z0],
        {color:0xffffff,kind:'wood'},atlas.wood[Math.floor(rand()*3)])
      if (!near) continue
      for (const edge of [a,c]) {
        b.quad([edge,-5.88,z0],[edge,-5.88,z1],[edge,-5.68,z1],[edge,-5.68,z0],
          {color:edge===a?0x382e3e:0x4b3740,kind:'wood'})
      }
      strip(b,a,c,-5.88,z0,-5.88,z1,soot)
      for(const end of [z0,z1]) strip(b,a,c,-5.88,end,-5.68,end,lead)
      shoes(b,x,z+.75)
      shoes(b,x,z-.75)
    }
  }
}

function grates(b,p,atlas,x0,x1,near) {
  const count=Math.ceil((x1-x0)/3.53), pitch=(x1-x0)/count
  for (const center of [-5.095,0,5.095]) {
    const inside=center===0, deep=inside ? .672 : 1.056
    const lo=center-deep, hi=center+deep
    for(let i=0;i<count;i++) {
      const a=x0+pitch*i
      if(p) strip(p,a,a+pitch,-5.512,hi,-5.512,lo,steel,atlas.grate[inside?1:0])
      if (!inside) {
        const z=center<0?lo-.036:hi+.036
        if(p) strip(p,a,a+pitch,-5.747,z,-5.524,z,{...steel,ao:.83},atlas.lattice)
        if(b) strip(b,a,a+.032,-5.501,hi,-5.501,lo,iron(0x8a7a75))
      }
    }
    if(!b) continue
    const length=x1-x0, x=(x0+x1)*.5
    b.box(x,-5.85,center,length,.2,deep*2,lead)
    for (const z of [lo,hi]) {
      b.box(x,-5.64,z,length,.277,.061,iron(0x655666))
      if (near) {
        strip(b,x0,x1,-5.496,z+.04,-5.496,z-.04,nickel)
        b.box(x,-5.77,z,length,.044,.12,iron(0x927678))
      }
    }
    if(near) {
      const bars=inside?3:4
      for(let i=1;i<bars;i++) {
        const z=lo+(hi-lo)*i/bars
        b.box(x,-5.504,z,length,.022,.029,iron(0x978a87))
      }
    }
  }
}

function contactRail(b,p,atlas,x0,x1,side,near) {
  const z=side*3.898, x=.5*(x0+x1), w=x1-x0
  if(p) for(const k of [-32,17]) {
    strip(p,k,k+1.42,-5.443,z+.103,-5.443,z-.103,steel,atlas.stripe)
  }
  if (!b) return
  b.box(x,-5.62,z,w,.23,.084,lead)
  b.box(x,-5.48,z,w,.058,.206,iron(0x9c8378))
  if (!near) return
  for (let i=1;i<148;i+=4) {
    const k=x0+(i+.5)*w/148, j=z-side*.347
    strip(b,k-.048,k+.048,-5.465,z-side*.09,-5.52,z+side*.085,lead)
    b.quad([k-.07,-5.695,j],[k+.07,-5.695,j],[k+.041,-5.52,z],[k-.041,-5.52,z],iron(0x7d6661))
    b.quad([k-.07,-5.695,j],[k+.07,-5.695,j],[k+.07,-5.82,j],[k-.07,-5.82,j],lead)
  }
}

function fence(b,p,atlas,x0,x1,side,near) {
  const z=side*6.073, length=x1-x0
  const paint=iron(0x646179), facing=iron(0x837c8d)
  const count=84, pitch=length/count
  const top=z+side*.046, front=top+.043, back=top-.043
  for(const [y,h] of [[-4.62,.11],[-4.867,.085]]) {
    const low=y-h*.5, high=y+h*.5
    if(p) for(let i=0;i<14;i++) {
      const left=x0+i*length/14, right=left+length/14
      const fade=(i*7+side+(h>.1?1:0)+3)%3
      const island=atlas.handrail[fade===0?0:1]
      const uv=(i+(h>.1?1:0))%2 ? island : [island[1],island[0],island[3],island[2]]
      strip(p,left,right,low,front,high,front,steel,uv)
      strip(p,left,right,low,back,high,back,steel,uv)
      strip(p,left,right,high,front,high,back,steel,atlas.handrail[fade===1?0:1])
    }
    if(b) strip(b,x0,x1,low,back,low,front,lead)
  }
  if(!b) return
  for (let i=0;i<count;i++) {
    const a=x0+pitch*(i+.5), head=a+(i%17===7 ? .026 : 0)
    const front=z+.033, back=z-.033
    b.quad([a-.032,-5.62,front],[a+.032,-5.62,front],[head+.027,-4.59,front],[head-.027,-4.59,front],paint)
    if (near) {
      for (const d of sides) {
        b.quad([a+.032*d,-5.62,front],[a+.032*d,-5.62,back],
          [head+.027*d,-4.59,back],[head+.027*d,-4.59,front],facing)
      }
      b.quad([a-.032,-5.62,back],[a+.032,-5.62,back],[head+.027,-4.59,back],[head-.027,-4.59,back],paint)
      const shoe=z+.057*side, bolt=shoe+.006*side
      strip(b,a-.066,a+.066,-5.547,shoe,-5.389,shoe,i%11===4?iron(0x895454):lead)
      strip(b,a-.066,a+.066,-5.389,z+.056,-5.389,z-.056,nickel)
      b.tri([a-.016,-5.447,bolt],[a+.018,-5.445,bolt],[a,-5.414,bolt],nickel)
    }
  }
  // A thin wire below the two main rails. Each run drops slightly under
  // its own weight and clips back to the handrail at the next post.
  const wire=z+side*.044
  strip(b,x0,x0+pitch*.5,-5.21,wire,-5.18,wire,soot)
  strip(b,x1-pitch*.5,x1,-5.21,wire,-5.18,wire,soot)
  for(let i=0;i<count;i+=5) {
    const a=x0+pitch*(i+.5), c=Math.min(a+pitch*5,x1-pitch*.5), mid=(a+c)*.5
    const y=-5.21, low=y-.055-(i%9)*.003
    b.quad([a,y,wire],[a,y+.03,wire],[mid,low+.03,wire],[mid,low,wire],soot)
    b.quad([mid,low,wire],[mid,low+.03,wire],[c,y+.03,wire],[c,y,wire],soot)
  }
}

export function track(b,p,atlas,x0,x1,near) {
  sleepers(b,p,atlas,x0,x1,near)
  grates(b,p,atlas,x0,x1,near)
  for (const side of sides) {
    if(b) for(const z of [1.5*side,3*side]) {
      runningRail(b,x0,x1,z,near)
      b.box((x0+x1)*.5,-6.21,z,x1-x0,.71,.32,soot)
      b.box((x0+x1)*.5,-5.915,z,x1-x0,.071,.51,iron(0x423242))
      b.box((x0+x1)*.5,-6.51,z,x1-x0,.126,.49,soot)
    }
    contactRail(b,p,atlas,x0,x1,side,near)
    fence(b,p,atlas,x0,x1,side,near)
  }
}
