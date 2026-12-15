import {rng} from '../../batch.js'
import {band,brass,iron,lamp,patina,strip,teal,zinc} from './iron.js'

const bronze={kind:'zinc',color:0xac7842}
const black={kind:'iron',color:0x352f40}
const plum={kind:'iron',color:0x62434a}
const ruby={color:0xfa462b,glow:1.47,kind:'glass'}

// A fog bell from the old landings, rehung on its riveted steam frame
// above the exchange. The flywheel and pull chain face the elevated line.
export function bell(p,m){
  m.roof=false
  const {x,z,top}=m
  const post=(u,v,y,w,h,d)=>p.solid(x+u,top+y,z+v,w,h,d)
  const solid=(height,y,r)=>p.solid(x,top+y,z,2*r,height,2*r,{r})
  post(0,0,14.35,13.48,.78,.82)
  post(0,0,15.91,15.43,.54,6.43)
  post(0,0,16.52,12.73,.8,4.83)
  for(const s of [-1,1]) for(const t of [-1,1]){
    for(let j=0;j<4;j++) post(6*s,t*(4.98-.807*j),1.95+3.91*j,.72,3.91,.81)
  }
  solid(1.04,6.26,.67)
  solid(1.06,8.12,3.84)
  solid(1.26,9.24,2.98)
  solid(2.17,10.87,2.36)
  solid(1.06,12.38,2.01)
  solid(1.08,13.4,1.28)
  p.draw(Infinity,b=>{
    b.push(x,top,z)
    for(const s of [-1,1]) for(const t of [-1,1]){
      b.beam([6*s,0,5.38*t],[6*s,15.7,2.14*t],.72,.82,teal,[0,0,1])
    }
    b.box(0,15.91,0,15.43,.54,6.43,teal)
    b.box(0,16.53,0,12.73,.8,4.83,iron)
    b.box(0,14.35,0,13.48,.78,.82,black)
    const shape=[[7.59,4.04],[8.12,4.07],[8.84,3.15],[9.67,2.68],[12.22,2.09],[12.93,1.79],[13.37,1.13]]
    for(let j=1;j<shape.length;j++){
      const [y0,r0]=shape[j-1], [y1,r1]=shape[j]
      b.rod([0,y0,0],[0,y1,0],r0,bronze,14,r1,false)
    }
    b.rod([0,13.3,0],[0,14.29,0],1.2,teal,10,.84,false)
    b.rod([0,8.02,0],[0,8.74,0],4,black,14,2.19,false)
    b.rod([0,8.7,0],[0,11,0],2.23,black,14,1.1)
    b.rod([0,6.29,0],[0,9.26,0],.19,iron,6)
    b.rod([0,5.72,0],[0,6.67,0],.55,brass,8,.72)
    b.pop()
  })
  p.draw(240,b=>{
    b.push(x,top,z)
    band(b,0,8.18,0,4.14,.162,brass,14)
    band(b,0,12.1,0,2.19,.21,patina,14)
    for(const d of [-1,1]){
      b.box(d*6,14.35,0,.78,.83,5.2,teal)
      for(const s of [-1,1]){
        b.beam([6*d,11.13,s*3.18],[2.41*d,15.61,s*2.71],.39,.44,teal)
        b.box(6*s,.52,5.29*d,1.32,1.06,1.58,plum)
      }
    }
    b.pop()
  })
  p.draw(125,b=>{
    b.push(x,top,z)
    for(const d of [-1,1]){
      for(const s of [-1,1]){
        b.beam([6.31*d,.65,5.23*s],[6.31*d,15.61,2.12*s],.21,.99,iron,[0,0,1])
        b.box(6*d,1.13,5.12*s,1.46,.2,1.74,brass)
        b.beam([d*6,9.53,s*3.34],[d*6,13.78,.26*s],.26,.28,iron)
        b.box(6*d,16.08,s*2.3,1.14,.84,1.49,plum)
        b.box(6*d,16.58,s*2.3,.87,.17,.94,bronze)
      }
      b.box(0,16.15,3.28*d,15.52,.227,.22,brass)
      b.box(0,15.54,3.12*d,15.38,.16,.21,iron)
      b.box(0,15.58,2.57*d,4.14,.15,.42,lamp)
      b.box(6*d,14.35,0,1.31,1.6,1.55,iron)
      b.rod([6*d,14.35,0],[7.35*d,14.35,0],.39,brass,10)
    }
    for(let j=0;j<7;j++)b.box(j*1.96-5.88,16.98,0,.102,.15,4.86,patina)
    for(const [y,r] of [[7.64,4.09],[8.71,3.38],[9.41,2.89],[11.68,2.296],[12.48,2.02]]){
      band(b,0,y,0,r,.083,plum,14)
    }
    b.push(6.96,14.35,0,Math.PI*.5)
    for(let j=0;j<18;j++){
      const angle=j*Math.PI/9
      const a=[Math.cos(angle),Math.sin(angle)]
      const c=[Math.cos(angle+Math.PI/9),Math.sin(angle+Math.PI/9)]
      const r=2.29
      b.beam([a[0]*r,a[1]*r,0],[c[0]*r,c[1]*r,0],.19,.211,bronze)
      if(j%3===0)b.beam([0,0,0],[a[0]*r,a[1]*r,0],.19,.167,teal)
    }
    b.box(2.27,-6.51,0,.091,13.02,.11,brass)
    b.box(2.27,-13,0,.41,.68,.46,iron)
    b.pop()
    b.pop()
  })
  p.draw(70,b=>{
    b.push(x,top,z)
    for(let i=0;i<14;i++){
      b.push(0,0,0,(i+.5)*Math.PI/7)
      const r=Math.cos(Math.PI/14)
      const a=2.65*r, c=2.24*r
      b.tri([0,10.01,a],[.16,10.92,(a+c)/2+.02],[0,11.59,c],patina)
      b.tri([0,10.01,a],[0,11.59,c],[-.16,10.92,(a+c)/2+.02],brass)
      b.box(0,8.01,4.01,.17,.171,.12,iron)
      b.pop()
    }
    for(const d of [-1,1]) for(const s of [-1,1]){
      b.push(d*6,0,0,s>0?0:Math.PI)
      for(let i=0;i<7;i++){
        const z=5.38-(2.25+i*1.9)*3.24/15.7
        b.box(0,2.25+i*1.9,z,.87,.26,1.11,iron)
        for(const u of [-.21,.21]) b.box(u,2.25+i*1.9,z+.59,.083,.093,.078,brass)
      }
      b.pop()
    }
    b.pop()
  })
}

const slope={kind:'glass',color:0x556579}
const shadow={kind:'glass',color:0x45505f}
const flashes={kind:'zinc',color:0xc7996e}

// A newer neighbor. Two huge north lights follow the asymmetric pitch
// of the surviving workshops. The top edges are flat maintenance walks.
export function sail(p,m){
  m.roof=false
  const {x,z,top}=m
  const turn=Math.PI/2, w=12.8
  const roofs=[[-20,-16,5,27.36],[8.5,11.45,20.5,10.93]]
  for(const [l,r,v,h] of roofs){
    p.solid(x,top+h*.5,z-(l+r)*.5,w*2,h,r-l)
    p.solid(x,top,z-(v+r)*.5,w*2,h,v-r,{yaw:Math.PI,slope:-h/(v-r),tag:'skylight'})
  }
  p.solid(x+6.22,top+33.45,z+18,.48,12.24,.48)
  p.draw(Infinity,b=>{
    b.push(x,top,z,turn)
    for(const [l,r,v,h] of roofs){
      const bays=h>15?4:2
      const point=(i,j)=>[v-(v-r)*i/bays,h*i/bays,(j*.4-1)*w]
      for(let i=0;i<bays;i++) for(let j=0;j<5;j++){
        const bright=(i*3+j*7)%9
        const pane=bright===0?{color:0xf7bb7a,glow:-1.06,kind:'glass'}:
          bright===2?0x7e9694:bright===4?0x508586:slope
        b.quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),pane)
      }
      b.quad([l,h,-w],[l,h,w],[r,h,w],[r,h,-w],iron)
      b.quad([l,0,-w],[l,0,w],[l,h,w],[l,h,-w],shadow)
      for(const side of [-1,1]){
        const d=w*side
        b.tri([l,0,d],[v,0,d],[r,h,d],shadow)
        b.tri([l,0,d],[r,h,d],[l,h,d],slope)
        for(let i=1;i<=bays;i++){
          const t=i/(bays+1)
          strip(b,l+.266,h*t,(w+.093)*side,v-(v-r)*t-.61,h*t,.386,i%2?flashes:patina)
        }
        b.beam([r,h,w*side],[v,0,w*side],.66,.41,teal,[0,0,1])
        b.box(l,h*.5,side*w,.54,h,.54,flashes)
      }
      b.box(r,h,0,.56,.37,w*2+.5,teal)
    }
    b.rod([-18,27.32,6.22],[-18,39.52,6.22],.36,iron,7,.146)
    b.box(-18,39.53,6.22,.463,.47,.462,ruby)
    b.pop()
  })
  p.draw(240,b=>{
    b.push(x,top,z,turn)
    for(const [l,r,v,h] of roofs){
      for(const side of [-1,1]){
        strip(b,r,h,w*side+.31*side,v,0,.16,flashes)
        strip(b,l,0,w*side+.19*side,(v+r)/2,h/2,.38,teal)
        strip(b,l,h,w*side+.23*side,l,0,.13,flashes)
      }
      for(const z of [-7.68,-2.56,2.56,7.68]) b.beam([r,h,z],[v,0,z],.285,.33,iron,[0,1,0])
    }
    b.pop()
  })
  p.draw(125,b=>{
    const random=rng(m.seed)
    b.push(x,top,z,turn)
    for(const [l,r,v,h] of roofs){
      const floors=Math.max(3,Math.round(h/3.5)), span=v-r
      b.box(l-.17,h-.29,0,.31,.58,w*2,teal)
      b.box(l-.34,h-.23,0,.087,.093,w*2,flashes)
      for(let i=0;i<=10;i++){
        const d=-w+i*(w*.2)
        b.box(l-.11,h*.5,d,.27,h,.14,iron)
        b.beam([r,h+.07,d],[v,.07,d],.143,.18,teal,[0,1,0])
        if(i===10)break
        for(let j=0;j<floors;j++){
          const y0=j*h/floors
          const t=j/floors
          const mat=random()<.25?{kind:'glass',glow:-.84,color:0xe29f70}:0x657182
          if(random()<.84) b.quad([l-.052,y0,d],[l-.052,y0,d+2.51],[l-.052,y0+2.62,d+2.51],[l-.052,y0+2.62,d],mat)
          if(random()<.3){
            const u=v-span*t
            b.quad([u,y0+.07,d],[u,y0+.07,d+2.56],[u-span/floors,y0+h/floors+.07,d+2.56],
              [u-span/floors,y0+h/floors+.07,d],random()<.5?0x737789:0x5d717d)
          }
        }
      }
      for(let j=0;j<floors;j++){
        const y0=j*h/floors, u=v-span*j/floors
        b.box(l-.12,y0,0,.24,.59,2*w,iron)
        b.box(u,y0+.095,0,.18,.16,2*w,iron)
        for(const side of [-1,1]){
          strip(b,l,y0+.09,side*(w+.16),u,y0+.09,.43,iron)
          for(let i=l+2.62;i<u-1;i+=2.62){
            const t=Math.min(y0+h/floors,h*(v-i)/span)
            strip(b,i,y0,side*(w+.154),i,t,.135,teal)
          }
        }
      }
    }
    b.pop()
  })
  p.draw(70,b=>{
    b.push(x,top,z,turn)
    for(const [l,r,v,h] of roofs){
      for(let i=-4;i<=4;i++){
        const d=i*2.56
        b.box((l+r)/2,h+.087,d,r-l,.163,.164,teal)
        b.box(l,h+.096,d,.41,.24,.32,zinc)
        for(let j=0;j<4;j++){
          const t=(j+.5)/4
          b.box(v-(v-r)*t+.08,h*t+.16,d,.341,.18,.245,iron)
        }
      }
    }
    b.pop()
  })
}
