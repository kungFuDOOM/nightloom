import { bays, trim } from '../fronts.js'
import { arch } from './arcade.js'
import { amber, bronze, copper, course, disc, gilt, glass, hip, hipSupport, iron, mix, panel, rib, ribbon, seam, seats, shade, shell, sill, stone, strip } from './masonry.js'

// Two or three bays of paired sash between the deep piers. Continue the
// rhythm through the shoulder and into the open work at the head of the tower.
export function piers(p,m,counts,finish=sill,spacing=2) {
  seats(m,counts)
  m.trim=false
  m.mural=false
  const {stone:cap}=trim(m)
  const terra={color:mix(cap,m.color,.38),kind:'stone'}
  const dark={color:mix(m.color,0x403549,.62),kind:'stone'}
  const panels=m.faces.filter(f=>f.width>5).map(f=>({f,...bays(f)}))
  const top=m.top
  const place=(b,{f,w,x0,cols,y0},pass)=>{
    b.push(f.x,0,f.z,f.yaw)
    const a=y0+.12, h=top-a-.18, center=a+h*.5
    for (let i=0;i<=cols;i++) {
      const edge=!i || i===cols
      const main=edge || i%spacing===0
      const x=edge ? (i===0?-1:1)*(f.width*.5-.22) : x0+w*(i-.5)
      if (pass===0) {
        if (main) {
          // The ends sit in the two courses. Only three faces are exposed.
          const u=edge?.245:.33,c=a+h
          panel(b,x,center,.24,u*2,h,finish)
          for (const l of [x-u,x+u]) b.quad([l,a,0],[l,a,.24],[l,c,.24],[l,c,0],finish)
        } else panel(b,x,center,.15,.19,h,terra)
      } else if (pass===1) {
        if (main) {
          panel(b,x,center,.286,.145,h-.74,terra)
          b.box(x,top-1.23,.24,.49,1.56,.15,finish)
          b.box(x,top-.44,.25,.71,.33,.26,bronze)
          b.box(x,a+.65,.19,.6,1.3,.16,terra)
          panel(b,x,top-1.35,.36,.15,.87,ribbon)
          for (const sign of [-1,1]) panel(b,x+sign*.32,center,.12,.12,h-.82,dark)
        } else if (f.width>9) b.box(x,center,.132,.23,h,.16,terra)
      } else if (main) {
        for (const sign of [-1,1]) panel(b,x+sign*.182,center,.282,.037,h-.88,dark)
        strip(b,x-.28,top-3,x,top-3.66,.29,.066,bronze)
        strip(b,x+.28,top-3,x,top-3.66,.29,.066,bronze)
      }
    }
    b.pop()
  }
  p.draw(240,b=>{
    for (const a of panels) place(b,a,0)
  })
  p.draw(125,b=>{
    for (const a of panels) place(b,a,1)
    course(b,m,top-.165,.23,.48,finish)
    course(b,m,top-.52,.13,.38,dark)
  })
  p.draw(65,b=>{
    for (const sector of panels) {
      const {f,rows,cols,w,h,x0,y0,sill:ledge,wh,ww}=sector
      place(b,sector,2)
      b.push(f.x,0,f.z,f.yaw)
      for (let row=0;row<rows;row++) {
        const y=y0+ledge+row*h
        for (let i=0;i<cols;i++) {
          const x=x0+w*i
          panel(b,x,y-.16,.094,ww+.21,.21,dark)
          panel(b,x,y-.065,.136,ww+.29,.09,finish)
          if (row===rows-1 || row%6===0) {
            const y1=y+wh+.15
            strip(b,x-ww*.44,y1,x,y1+.3,.145,.085,bronze)
            strip(b,x+ww*.44,y1,x,y1+.3,.145,.085,bronze)
          }
        }
      }
      b.pop()
    }
  })
}

const nightGlass={color:0x294053,kind:'glass'}

// The brass lantern above the engineering school. Eight long copper
// leaves grow from the corners of the drum, spring out, and meet again
// below the light. The stepped service galleries are real landing places.
export function beacon(p,m) {
  const {x,z,top:y}=m, side=Math.PI/4
  const profile=[
    [11.93,0,shade],[11.93,.72,stone],[11.08,1.58,nightGlass],[11.08,13.7,bronze],
    [11.78,14.4,copper],[10.64,16.9,copper],[8.76,19.1,copper],[6.7,20.3,bronze],
    [6.1,21.7,nightGlass],[6.1,30.5,sill],[6.52,31.4,copper],[5.18,34.7,copper],
    [3.12,40.3,copper],[2,46.9,bronze],[2,48,amber],[1.79,54.4,bronze],
    [2.45,55.1,bronze],[1.06,58.3,gilt],[.48,64.4,gilt],[.16,71.85,gilt],[0,72.6]
  ]
  for (const [r,a,c] of [[11.38,0,1.32],[10.59,1.32,13.86],[11,13.86,15.4],
      [10.35,15.4,16.9],[6.23,16.9,20.13],[5.73,20.13,31.4],
      [5.52,31.4,34.2],[4.57,34.2,37.4],
      [3.34,37.4,41.2],[2.35,41.2,48],[1.81,48,55],[2.03,55,56.75],
      [1.405,56.75,58.21],[.57,58.21,72.6]]) {
    disc(p,x,z,y+a,y+c,r)
  }
  // Inclined shoulders between the eight buttresses, laid along the
  // apothems of the two middle courses of the copper lantern.
  for (let i=5;i<7;i++) {
    const [r,a]=profile[i], [q,c]=profile[i+1]
    const lo=q*Math.cos(side*.5),hi=r*Math.cos(side*.5),mid=(lo+hi)*.5
    const width=(r+q)*Math.sin(side*.5)
    for (let j=0;j<8;j++) {
      const yaw=j*side
      p.solid(x+mid*Math.sin(yaw),y+(16.9+a)*.5,z+mid*Math.cos(yaw),
        width,c-16.9,hi-lo,{yaw,slope:(a-c)/(hi-lo)})
    }
  }
  p.draw(Infinity,b=>{
    b.push(x,y,z)
    shell(b,0,0,8,profile,side*.5)
    for (let i=0;i<8;i++) {
      b.push(0,0,0,i*side+side*.5)
      b.beam([0,.5,11.56],[0,14.2,11.56],1.51,1.58,stone)
      b.beam([0,14,11.6],[0,26.8,10.1],1.36,1.17,sill)
      b.beam([0,26.1,10.17],[0,32.7,5.39],1.03,.95,bronze)
      b.beam([0,25.62,10.11],[0,31.6,10.11],.79,.79,copper)
      b.rod([0,31.51,10.1],[0,37.22,10.1],.72,gilt,4,.01,false)
      b.pop()
    }
    b.pop()
  })
  p.draw(240,b=>{
    b.push(x,y,z)
    for (let i=0;i<8;i++) {
      b.push(0,0,0,i*side)
      b.box(0,7.34,10.33,.88,13.47,.61,bronze)
      b.box(0,26.09,5.79,.45,9,.32,bronze)
      b.beam([0,33.25,5.45],[0,41.17,2.87],.45,.34,rib)
      b.pop()
    }
    b.pop()
  })
  p.draw(125,b=>{
    b.push(x,y,z)
    for (let i=0;i<8;i++) {
      b.push(0,0,0,i*side)
      for (const sign of [-1,1]) {
        const glow=(i+sign+1)%3===0 ? amber : glass
        arch(b,sign*1.78,2.1,10.41,2.48,10.52,stone,glow,2.61)
        for (let j=0;j<5;j++) panel(b,sign*1.78,3.4+j*1.27,10.55,2.44,.099,bronze)
        arch(b,sign*1.02,22.14,5.76,1.62,7.9,gilt,(i+1)%4===0?amber:nightGlass,1.86)
        b.beam([sign*1.95,31.4,5.94],[0,43.5,2.48],.17,.25,bronze)
      }
      panel(b,0,7.31,10.69,.21,11.16,gilt)
      panel(b,0,7.31,10.72,.1,10.25,ribbon)
      b.box(0,1.09,10.89,9.11,.39,.53,sill)
      b.box(0,13.95,10.75,8.96,.42,.53,gilt)
      b.box(0,31.06,5.81,4.95,.23,.61,gilt)
      b.box(0,51.2,1.92,.22,6.48,.25,bronze)
      b.pop()
      b.push(0,0,0,i*side+side*.5)
      b.box(0,7.32,12.43,.77,12.82,.25,sill)
      b.box(0,7.32,12.59,.15,12.4,.125,bronze)
      b.box(0,14.01,11.69,1.81,.86,1.72,sill)
      b.box(0,26.56,10.17,1.56,.96,1.43,sill)
      b.box(0,31.34,10.11,1.09,.51,1.06,bronze)
      b.beam([0,14.12,12.21],[0,26.9,10.73],.29,.27,bronze)
      b.pop()
    }
    b.pop()
  })
  p.draw(67,b=>{
    b.push(x,y,z)
    for (let i=0;i<8;i++) {
      b.push(0,0,0,i*side)
      for (const sign of [-1,1]) {
        for (let j=0;j<8;j++) {
          const q=sign*(.71+j*.299)
          b.beam([q,13.97,11.02],[q*.59,20.37,6.36],.092,.094,rib)
        }
        b.beam([sign*4.04,22.4,9.78],[0,29.5,5.56],.157,.181,bronze)
        b.beam([sign*3.79,27,9.17],[0,21.42,5.56],.12,.13,gilt)
      }
      for (let j=-5;j<=5;j++) {
        panel(b,j*.715,1.49,10.69,.15,.63,shade)
        panel(b,j*.715,13.34,10.694,.115,.54,gilt)
      }
      b.pop()
    }
    b.sphere(0,65.21,0,.68,.71,.68,gilt,10,5)
    b.pop()
  })
}

// Hipped copper cap and service turret. A big, dark ridge against the sky.
export function steeple(p,m,rise=17) {
  const {x,z,w,d,top:y}=m
  m.roof=false
  const neck=Math.min(w,d)*.245
  if (rise<=11) {
    hipSupport(p,x,y,z,w,d,rise,neck,neck,7,.1)
  } else {
    const count=Math.max(6,Math.ceil((Math.max(w,d)-neck)/2.23))
    for (let i=0;i<count;i++) {
      const f=(i+.5)/count
      p.solid(x,y+rise*f,z,w-(w-neck)*f,rise/count,d-(d-neck)*f)
    }
  }
  p.solid(x,y+rise+2.2,z,neck,4.4,neck)
  for (let i=0;i<3;i++) {
    const t=(i+.5)/3, side=(neck+.65)*(1-t)+.91*t
    p.solid(x,y+rise+4.4+3.63*t,z,side,1.21,side)
  }
  disc(p,x,z,y+rise+8.03,y+rise+13.4,.39)
  p.draw(Infinity,b=>{
    hip(b,x,y,z,w,d,rise,neck,neck,copper)
    b.box(x,y+rise+2.16,z,neck,4.48,neck,nightGlass)
    hip(b,x,y+rise+4.4,z,neck+.65,neck+.65,3.63,.91,.91,bronze)
    b.rod([x,y+rise+7.8,z],[x,y+rise+13.4,z],.57,gilt,6,.09)
  })
  p.draw(306,b=>{
    for (let i=0;i<4;i++) {
      const span=i%2?w:d, width=i%2?d:w
      b.push(x,y,z,i*Math.PI*.5)
      for (let j=-2;j<=2;j++) seam(b,width*j*.16,0,span*.5,neck*j*.16,rise,neck*.5,.435,rib,iron)
      b.box(0,.071,span*.5,width+.13,.47,.46,bronze)
      b.pop()
    }
    for (const a of [-1,1]) for (const c of [-1,1]) {
      b.beam([x+a*w*.5,y,z+c*d*.5],[x+a*neck*.5,y+rise,z+c*neck*.5],.35,.4,rib)
    }
    b.box(x,y+rise,z,neck+.88,.5,neck+.88,sill)
    b.box(x,y+rise+4.36,z,neck+.74,.33,neck+.74,bronze)
  })
  p.draw(125,b=>{
    for (let i=0;i<4;i++) {
      const span=i%2?w:d, width=i%2?d:w
      b.push(x,y,z,i*Math.PI*.5)
      for (let j=-4;j<=4;j++) b.beam([width*j*.1,0,span*.5+.04],[neck*j*.1,rise,neck*.5],.09,.098,iron)
      for (const sign of [-1,1]) {
        b.box(sign*neck*.46,rise+2.2,neck*.49,.43,4.43,.38,stone)
        arch(b,sign*neck*.2,rise+.57,neck*.5+.07,neck*.28,3.21,gilt,i%3?amber:glass)
      }
      b.pop()
    }
  })
}
