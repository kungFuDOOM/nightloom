import {
  pair, brass, blue, steel, amber, opal, ruby, street,
  panel, floor, line, jewel, faces, door, obstacle
} from './workshop.js'

// The two buildings of the trade school are from different decades.
// One has a tall, silver structural cage. The second uses a shallower
// bronze truss. Their common reading room crosses high above the street.
const silver={kind:'zinc',color:0xb7b9af}
const russet={kind:'iron',color:0x895441}
const bronze={kind:'zinc',color:0xbb7b56}
const graphite={kind:'iron',color:0x3c4657}
const glass={kind:'glass',color:0x5d808d}
const lit={kind:'light',color:0xffdb8d,glow:-1.34}
const led={kind:'light',color:0x93dfdf,glow:-1.54}
const bridgeX=18.5, start=51.5, end=78, low=68.6, high=75.2

function passage(p) {
  const span=end-start, z=(start+end)*.5, height=high-low
  p.solid(bridgeX,(low+high)*.5,z,6.52,height,span)
  function draw(range,fn) {
    p.draw(range,b=>{
      b.push(bridgeX,low,z,Math.PI/2)
      fn(b)
      b.pop()
    })
  }
  draw(Infinity,b=>{
    b.box(0,height*.5,0,span+.13,height-.46,6.09,graphite)
    for(const a of pair) {
      b.box(0,a<0 ? .38 : height-.21,0,span+.18,a<0 ? .74 : .42,6.86,silver)
      b.box(a*(span*.5-.64),height*.5,0,1.44,height+.23,6.55,blue)
      for(let j=0;j<4;j++) {
        const x=(j-2)*span*.25
        b.beam([x,.7,a*3.2],[x+span*.125,height-.31,a*3.2],.28,.29,bronze)
        b.beam([x+span*.125,height-.31,a*3.2],[x+span*.25,.7,a*3.2],.28,.29,bronze)
      }
    }
  })
  draw(240,b=>{
    for(const a of pair) {
      b.push(0,0,3.05*a,a===1 ? 0 : Math.PI)
      for(let i=-7;i<=7;i++) {
        const x=i*span/17
        panel(b,x,3.42,.094,span/17-.091,5.14,i%5===2 ? lit : i%3 ? glass : 0x867b7d)
        panel(b,x,4.86,.177,span/17,.11,blue)
      }
      panel(b,0,.344,.466,span,.123,amber)
      b.pop()
    }
  })
  draw(130,b=>{
    for(let j=-7;j<=7;j++) {
      const x=span*j/16
      b.box(x,-.021,0,.146,.208,6.45,graphite)
      b.box(x,high-low+.11,0,.091,.16,6.22,steel)
      for(const a of pair) {
        b.push(0,0,a*3.34,a===1 ? 0 : Math.PI)
        const y=j%2 ? height-.41 : .97
        jewel(b,x,y,.081,.56,.65,brass,silver)
        b.pop()
      }
    }
    for(const a of pair) {
      b.box(0,high-low+.169,a*3.12,span+.13,.29,.32,graphite)
      b.box(0,-.19,a*2.55,span+.13,.173,.19,steel)
      b.box(0,-.29,a*2.55,span+.21,.074,.071,lit)
    }
  })
}

// Set out a stretched hexagonal web. Share the verticals between cells.
// The fourth point on every row meets the diagonal of the next one.
function weave(p,m,warm,rows) {
  const edge=warm ? bronze : silver
  const returnColor=warm ? russet : graphite
  function weaveFace(f,fn) {
    const w=f.width
    const columns=Math.max(2,Math.round(w/9.4))
    const width=w/columns, h=(m.top-m.base)/rows
    for(let i=0;i<rows;i++) {
      const foot=m.base+h*i, head=foot+h
      for(let j=0;j<columns;j++) {
        const x=-w*.5+j*width, u=x+.5*width, v=x+width
        if (i%2===0) {
          fn(x,foot,u,foot+h*.33)
          fn(u,foot+h*.33,u,head-h*.33)
          fn(u,head-h*.33,x,head)
          fn(u,foot+h*.33,v,foot)
          fn(u,head-h*.33,v,head)
        } else fn(x,foot,x,head)
      }
      if(i%2) fn(w*.5,foot,w*.5,head)
    }
  }
  const main=f=>Math.abs(f.nx*f.nz)<.1
  p.draw(Infinity,b=>{
    faces(b,m,f=>{
      if (!main(f)) return
      for(const a of pair) panel(b,a*(f.width*.5-.14),(m.top+m.base)*.5,.234,.47,m.top-m.base,edge)
    })
  })
  p.draw(m.base>100 ? Infinity : 240,b=>{
    faces(b,m,f=>{
      if (!main(f)) return
      weaveFace(f,(x,y,u,v)=>line(b,x,y,u,v,.27,m.base>100 ? .72 : .47,edge))
    })
  })
  p.draw(141,b=>{
    faces(b,m,f=>{
      if(main(f)) {
        weaveFace(f,(x,y,u,v)=>{
          const distance=Math.hypot(u-x,v-y)
          const extend=.235/distance
          for(const a of pair) {
            const dx=a*(v-y)*extend, dy=a*(x-u)*extend
            b.quad([x+dx,y+dy,0],[u+dx,v+dy,0],[u+dx,v+dy,.27],[x+dx,y+dy,.27],returnColor)
          }
          if (x===u) {
            jewel(b,x,y,.361,.83,.86,edge,returnColor)
            jewel(b,x,v,.361,.83,.86,edge,returnColor)
          }
        })
      } else {
        for(let j=1;j<rows;j++) {
          const y=m.base+(m.top-m.base)*j/rows
          b.box(0,y,.116,f.width,.41,.269,edge)
          panel(b,0,y,.31,f.width-.41,.115,lit)
        }
      }
    })
  })
}

// Steeply raked mechanical screens rise from the uppermost setback.
// There is a clear run along the outside edge of the roof.
function crown(p,m,highRise) {
  const {x,z,top}=m, edge=highRise ? silver : bronze
  const w=highRise ? 14.6 : 19.5, d=highRise ? 19.1 : 9.6, y=highRise ? 12 : 8
  const high=highRise ? -1 : 1
  const level=t=>y*(.28+.72*t)
  p.solid(x,top+level(0)*.5,z,d,y,w,{yaw:Math.PI*.5,slope:high*(y-level(0))/w})
  const u=high*(w*.5-1.33), v=d*.31
  p.solid(x+u,top+y+4.5,z+v,.41,11,.41)
  function draw(range,fn) {
    p.draw(range,b=>{
      b.push(x,top,z)
      fn(b)
      b.pop()
    })
  }
  draw(Infinity,b=>{
    for(const a of pair) {
      const l=-high*w*.5,r=high*w*.5,s=a*d*.5
      b.quad([l,0,s],[r,0,s],[r,y,s],[l,level(0),s],graphite)
      b.quad([r*a,0,-d*.5],[r*a,0,d*.5],[r*a,a===1 ? y : level(0),d*.5],
        [r*a,a===1 ? y : level(0),-d*.5],glass)
      b.beam([l,level(0),s],[r,y,s],.79,.71,edge)
      const v=a*d*.29
      b.quad([l,level(0)+.116,v-.47],[l,level(0)+.116,v+.47],[r,y+.116,v+.47],[r,y+.116,v-.47],edge)
      line(b,l,1.34,r,y-1.46,a*(d*.5+.136),.84,highRise ? lit : brass)
    }
    b.quad([-high*w*.5,level(0),d*.5],[high*w*.5,y,d*.5],[high*w*.5,y,-d*.5],[-high*w*.5,level(0),-d*.5],blue)
    b.rod([u,y-1,v],[u,y+10,v],.31,edge,6,.091)
    b.box(u,y+10,v,.19,.32,.19,ruby)
  })
  draw(240,b=>{
    for(const a of pair) {
      for(let j=0;j<=6;j++) {
        const t=j/6, h=level(t)
        b.box(high*w*(t-.5),h*.5,a*d*.5,.39,h+.29,.48,edge)
      }
    }
  })
  draw(129,b=>{
    for(const a of pair) {
      b.push(0,0,a*d*.5,a===1 ? 0 : Math.PI)
      for(let i=0;i<6;i++) {
        const t=i/6
        const k=high*a*w*(t-.5), r=k+high*a*w/6
        for(let j=0;j<3;j++) {
          const f=(j+.4)/3
          line(b,k,level(t)*f,r,level(t+1/6)*f,.081,.16,j===2 ? led : steel)
        }
      }
      b.pop()
      if (a>0) for(let i=0;i<4;i++) b.box(u,y+2+i*1.1,v,.089,.13,2.15,steel)
    }
    for(let i=0;i<=9;i++) {
      const t=i/9
      b.box(high*w*(t-.5),level(t),0,.15,.22,d-.31,edge)
    }
  })
}

function stairs(p,f,warm) {
  f.shop=false
  const edge=warm ? bronze : silver
  const lights=warm ? amber : led
  const n=10, step=f.width/n
  const trim={tag:'trim',player:false,roof:false,grip:false}
  obstacle(p,f,0,street,street+4.76,.12,f.width,.24,trim)
  for(const a of pair) obstacle(p,f,step*.5*a,street,street+3.55,.205,Math.min(step-.42,3.15),.41,trim)
  obstacle(p,f,0,street+3.65,street+3.94,.98,step*3.43,1.94)
  p.face(f,Infinity,b=>{
    b.box(0,street+3.795,.98,step*3.43,.29,1.94,graphite)
  })
  p.face(f,132,b=>{
    panel(b,0,street+2.38,.094,f.width,4.76,blue)
    for(let i=0;i<n;i++) {
      const x=(i-(n-1)*.5)*step
      panel(b,x,street+2.47,.156,step-.25,4.34,i%4 ? glass : 0x956f69)
      panel(b,x,street+2.34,.237,step-.27,.45,lights)
      b.box(x+step*.49,street+2.39,.118,.24,4.78,.27,edge)
      if (Math.abs(x)>step) {
        const h=i%2 ? 1.7 : 3.1
        line(b,x-step*.45,street+h,x+step*.45,street+4.8-h,.28,.162,edge)
      }
    }
    panel(b,0,street+3.795,1.999,step*3.42,.135,lights)
  })
  p.face(f,70,b=>{
    for(const a of pair) {
      door(b,step*.5*a,.26,Math.min(step-.42,3.15),3.55,blue,lit)
      b.beam([a*step*1.52,street+4.75,.23],[a*step*1.52,street+3.96,1.74],.041,.044,edge)
      for(let j=0;j<3;j++) floor(b,a*(.45+j*step*.52),street+3.62,1.06,.18,.76,opal)
      for(let j=0;j<6;j++)
        panel(b,a*step*2.45,street+.69+j*.16,.303,step-.27,.046,steel)
    }
  })
}

export function braid(p,lot) {
  const shared={roof:false,trim:false,mural:false}
  if(p.n===9) {
    const base=p.mass(.89,0,37,54,23,'office',0x767f88,{...shared,cut:3})
    stairs(p,base.faces.find(f=>f.nx<-.99),false)
    const tower=p.mass(2.4,7,34.6,start,176,'glass',0x32596a,{...shared,base:23,cut:3})
    const top=p.mass(6.4,12,30.6,46.5,207,'glass',0x456474,{...shared,base:176,cut:3})
    weave(p,tower,false,11)
    weave(p,top,false,3)
    crown(p,top,true)
    passage(p)
    lot(['mill',0x945849],[41,0,56,24,33])
    lot(['home',0x6d4553],[41,29,56,54,23])
  } else {
    const base=p.mass(0,.87,56,35,21,'office',0x8a6861,{...shared,cut:4})
    stairs(p,base.faces.find(f=>f.nz<-.99),true)
    const tower=p.mass(3,end-74,50,32,119,'glass',0x6f6371,{...shared,base:21,cut:4})
    const top=p.mass(6,7,39,29,142,'glass',0x796d78,{...shared,base:119,cut:3})
    weave(p,tower,true,7)
    weave(p,top,true,1)
    crown(p,top,false)
    lot(['arc',0xab7059],[0,40,24,54,29])
    lot(['suite',0x8e6871],[29,40,56,54,44])
  }
}
