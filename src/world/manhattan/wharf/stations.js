import { rng } from '../../batch.js'
import { coat,lamp,black,ink,pine,wine,ruby,iron,steel,brass,stone,granite,canvas,tar,navy,
  sunlight,cabin,lens,flat,pane,oval,stroke,arc } from './kit.js'
import { stamp } from './press.js'
import { seat,basket,bed,routeMap } from './furniture.js'
import { guard,ringBuoy,bollard } from './quay.js'

const cream=coat(0xd6b998,'stone')
const buff=coat(0xb68a64,'stone')
const rust=coat(0x995b54,'brick')
const tile=coat(0x8cae9e,'ceramic')
const verdigris=coat(0x436c6a,'zinc')
const graphite=coat(0x434351,'tar')
const warm=[lamp(0xf9ad7a,-1.32),lamp(0xfde0a6,-1.12),lamp(0xfaa478,-.91),coat(0x67758b,'glass'),coat(0x596581,'glass')]
const ivory=coat(0xf0d4a6)
const pool=lamp(0xffcc91,-1.38)

// Deep window reveals and tall tiled jambs on the ferry halls. The
// outer offices turn their lights on at different times from the arcade.
function windows(p,w,h,seed,publicSide,old=false){
  const n=Math.max(2,Math.round(w/3.64)), bay=(w-.66)/n
  const door=publicSide?Math.floor(n/2):-1
  const columns=old?rust:cream,frame=old?ink:pine
  p.draw(Infinity,b=>{
    pane(b,0,h*.55,.081,w-.66,h-.6,frame)
    pane(b,0,h*.69,.106,w-1.13,1.16,old?cabin:lamp(0xffc584,-1.19))
    pane(b,0,h-.56,.116,w,.41,old?buff:tile)
  })
  p.draw(194,b=>{
    const r=rng(seed)
    b.box(0,.417,.083,w,.834,.31,old?granite:buff)
    for(const y of [h-1.21,h*.557,3.49])b.box(0,y,.126,w,.172,.266,old?buff:cream)
    for(let i=0;i<=n;i++){
      const u=(i-n*.5)*bay
      b.box(u,h*.5,.179,.331,h-.21,.422,columns)
      if(i===n)break
      const x=u+bay/2
      pane(b,x,1.92,.29,bay-.476,3.15,frame)
      const m=warm[Math.floor(r()*warm.length)]
      pane(b,x,2.091,.307,bay-.684,2.388,i===door?navy:m)
      pane(b,x,h*.706,.177,bay-.634,h*.225,warm[Math.floor(r()*warm.length)])
      pane(b,x,2.091,.326,.087,2.47,frame)
      pane(b,x,h*.71,.202,.088,h*.242,frame)
      if(i===door){
        pane(b,x,1.318,.349,bay-.51,2.631,black)
        for(const s of [-1,1])pane(b,x+s*bay*.192,1.56,.372,bay*.326,1.82,coat(0x765677,'glass'))
        pane(b,x,2.938,.358,bay-.881,.331,pool)
      }
    }
  })
  p.draw(83,b=>{
    const r=rng(seed+13)
    for(let i=0;i<n;i++){
      const x=(i+.5-n*.5)*bay
      b.box(x,3.42,.344,bay-.197,.141,.47,old?ink:verdigris)
      for(const y of [2.628,h*.69])pane(b,x,y,.343,bay-.479,.096,frame)
      for(const dx of [-1,1]){
        pane(b,x+dx*bay*.283,h*.71,.286,.048,h*.238,ink)
        pane(b,x+dx*bay*.29,2.11,.348,.048,2.38,frame)
      }
      if(i===door){
        pane(b,x,1.382,.396,.077,2.611,brass)
        for(const s of [-1,1])b.box(x+s*.173,1.05,.452,.056,.674,.13,brass)
      }else{
        const shutter=r()*.782+.119
        pane(b,x,3.29-shutter/2,.354,bay-.633,shutter,r()<.54?ivory:verdigris)
        pane(b,x,3.29-shutter,.361,bay-.632,.079,iron)
        for(let k=0;k<4;k++){
          const u=x+(r()-.5)*(bay-1.15),s=.138+r()*.364
          pane(b,u,.95+s/2,.342,s*.92,s,k%2?iron:frame)
        }
      }
      if(old)continue
      // Pier 33's bronze wave relief wraps across the clerestory band.
      // The shadows fall to one side, like a shallow pressed panel.
      const y=(h*.557+3.49)*.5
      const trim=.5*bay-.294
      for(const side of [-1,1]){
        const u=x+side*trim
        b.tri([u,y-.472,.322],[x,y-.316,.322],[u,y+.593,.322],verdigris)
        b.tri([u,y+.015,.331],[x,y-.343,.331],[x+.436*side,y+.142,.331],tile)
        b.tri([u,y+.371,.344],[x,y-.351,.344],[x,y-.251,.344],buff)
      }
      pane(b,x,y-.038,.355,.107,.771,brass)
      for(let j=-1;j<=1;j++){
        const a=x-bay/2
        pane(b,a+j*.079,h*.5,.4,.025,h-.94,buff)
      }
    }
  })
  if(door>=0)p.draw(74,b=>{
    const x=(door+.5-n*.5)*bay
    for(const side of [-1,1]){
      const u=x+side*bay
      if(Math.abs(u)<w*.5)stamp(b,side>0?10:16,u,1.57,.366,1.22,.671)
    }
  },'wharf')
}

// The same masonry covers the ticket rooms and the old parcel office.
// All faces are drawn in local +Z, including those under the canopy.
function offices(p,w,h,d,seed,old=false){
  p.solid(0,h*.5,0,w,h,d)
  const main=old?rust:cream, cap=old?graphite:verdigris
  p.draw(Infinity,b=>{
    b.box(0,h/2,0,w,h,d,main)
    b.box(0,h-.27,0,w+.86,.54,d+.84,cap)
    flat(b,0,h+.035,0,w-.44,d-.42,tar)
  })
  for(let k=0;k<4;k++){
    const a=k*Math.PI/2,m=k%2?w/2:d/2
    windows(p.at(Math.sin(a)*m,0,Math.cos(a)*m,a),k%2?d:w,h,seed+k*47,k===2||k===3,old)
  }
  p.draw(112,b=>{
    for(const s of [-1,1]){
      b.box(s*(w*.5-.123),h+.176,0,.24,.379,d,cap)
      b.box(0,h+.176,s*(d*.5-.117),w,.379,.22,cap)
    }
    for(let i=1;i<8;i++)flat(b,0,h+.06,(i/8-.5)*d,w-.6,.063,graphite)
  })
  const vent=p.at(-w*.23,h,-d*.26)
  vent.solid(0,.669,0,2.65,1.34,3.875)
  vent.draw(310,b=>{
    b.box(0,.67,0,2.65,1.34,3.875,iron)
    b.box(0,1.286,0,2.744,.19,3.96,steel)
    for(const z of [-.86,.86])oval(b,0,1.397,z,1.34,1.34,black)
    pane(b,0,.651,1.969,2.37,.75,ink)
  })
  vent.draw(58,b=>{
    for(const z of [-.86,.86])for(let j=0;j<6;j++){
      const x=(j-2.5)*.195
      flat(b,x,1.418,z,.034,Math.sqrt(1.69-4*x*x),steel)
    }
    for(let i=0;i<6;i++)pane(b,0,.374+i*.117,1.984,2.34,.052,steel)
  })
}

function tower(p){
  // The four faces share one clock drawing. Fluted corners carry through
  // the setbacks to the lantern, with room on every landing for a runner.
  p.solid(0,6.1,0,7.4,12.2,7.4)
  p.solid(0,13.1,0,6.42,2.01,6.42)
  p.solid(0,15.612,0,4.92,3.024,4.92)
  p.solid(0,17.441,0,5.59,.646,5.59)
  p.solid(0,19.97,0,.29,4.44,.29)
  p.draw(Infinity,b=>{
    b.box(0,6.1,0,7.4,12.2,7.4,cream)
    b.box(0,11.885,0,7.94,.63,7.94,verdigris)
    b.box(0,13.1,0,6.42,2.01,6.42,buff)
    b.box(0,15.612,0,4.92,3.024,4.92,ink)
    b.box(0,17.441,0,5.59,.646,5.59,brass)
    stroke(b,[0,17.74,0],[0,22.23,0],.29,steel)
    pane(b,0,22.185,0,.53,.72,{...lens,ao:.375})
    for(let i=0;i<4;i++){
      b.push(0,0,0,i*Math.PI/2)
      pane(b,0,7.336,3.767,5.54,6.31,pine)
      const rim=a=>[2.36*Math.cos(a),7.331+2.36*Math.sin(a),3.806]
      for(let j=0;j<16;j++)b.tri([0,7.331,3.806],rim(j*Math.PI/8),rim((j+1)*Math.PI/8),pool)
      pane(b,0,15.571,2.517,3.79,2.24,sunlight)
      b.pop()
    }
  })
  p.draw(248,b=>{
    for(let k=0;k<4;k++){
      b.push(0,0,0,k*Math.PI/2)
      b.rod([0,7.331,3.795],[0,7.331,4.02],2.581,brass,18)
      for(const x of [-3.12,3.12]){
        b.box(x,5.089,3.835,.53,10.269,.33,buff)
        pane(b,x,5.089,4.021,.175,9.942,ivory)
      }
      pane(b,0,11.931,4.03,7.8,.102,brass)
      for(const x of [-1,0,1])pane(b,x*1.03,15.602,2.554,.136,2.38,ink)
      for(let i=0;i<5;i++)pane(b,0,12.543+i*.217,3.26,5.784-i*.418,.09,cream)
      b.pop()
    }
  })
  p.draw(265,b=>{
    for(let k=0;k<4;k++){
      b.push(0,0,0,k*Math.PI/2)
      stamp(b,15,0,7.331,4.08,6.526,4.944,lamp(0xffe1bb,-1.26),0)
      b.pop()
    }
  },'wharf')
}

// Translucent-looking monitor above the waiting room. Tapered end ribs
// sit on a wide ledge, the central flat top is another playable surface.
function lanternRoof(p,w,d){
  p.solid(0,.975,0,w,1.95,d)
  p.draw(Infinity,b=>{
    b.box(0,.992,0,w,1.916,d,navy)
    b.box(0,1.883,0,w+.38,.134,d+.38,verdigris)
    for(const s of [-1,1]){
      b.push(s*w*.5,0,0,s*Math.PI/2)
      pane(b,0,.947,.034,d-.31,1.329,pool)
      b.pop()
    }
  })
  p.draw(148,b=>{
    for(let i=0;i<=Math.round(d/1.5);i++){
      const z=(i/Math.round(d/1.5)-.5)*d
      flat(b,0,1.976,z,w,.115,steel)
      for(const s of [-1,1])b.box(s*w*.5,.94,z,.17,1.76,.114,pine)
    }
  })
}

function boarding(p,w,d,side){
  const x=side*(w/2-1.54)
  for(let i=0;i<4;i++)bollard(p.at(x,0,d-5.2-i*3.25),true)
  for(const z of [d-17,d-7])ringBuoy(p.at(x-side*1.67,0,z,-side*Math.PI/2))
  p.draw(186,b=>{
    flat(b,x-side*.737,.025,d-11.71,.162,17.71,brass)
    for(let i=0;i<17;i++)flat(b,x-side*1.03,.023,d-20+i,.237,.513,ivory)
  })
}

export function ferry(p,w,d){
  for(const s of [-1,1])offices(p.at(s*10.89,0,23),9.78,10.35,25.8,s*51)
  const hall=p.at(0,0,23)
  hall.solid(0,7.35,0,12.8,1.12,32.4)
  hall.draw(Infinity,b=>{
    b.box(0,7.35,0,12.8,1.12,32.4,cream)
    b.box(0,7.69,0,13.5,.42,32.8,verdigris)
    for(const s of [-1,1]){
      b.push(0,0,0,s===1?0:Math.PI)
      pane(b,0,7.067,16.26,11.58,.242,sunlight)
      b.pop()
    }
  })
  tower(hall.at(10.86,10.35,6.104))
  lanternRoof(hall.at(0,7.91,0),7.3,23)
  for(const s of [-1,1]){
    const port=hall.at(0,0,s*15.61,s<0?Math.PI:0)
    for(const x of [-5.49,5.49])port.solid(x,3.39,0,.817,6.78,.936)
    port.solid(0,7.885,.89,6.42,2.343,.212)
    port.draw(Infinity,b=>{
      for(const x of [-5.49,5.49])b.box(x,3.39,0,.817,6.78,.936,buff)
      b.box(0,7.885,.89,6.42,2.343,.212,ink)
    })
    port.draw(197,b=>{
      for(const x of [-5.49,5.49]){
        b.box(x,.441,0,1.103,.882,1.122,cream)
        for(let j=-1;j<=1;j++)pane(b,x+j*.221,3.457,.491,.079,5.213,ivory)
        b.box(x,6.46,0,1.187,.633,1.161,pine)
      }
      for(const y of [6.667,9.073])b.box(0,y,.967,6.53,.084,.24,brass)
      for(const x of [-3.11,3.11])pane(b,x,7.898,1.056,.119,2.36,brass)
    })
    port.draw(226,b=>stamp(b,s===1?11:9,0,7.89,1.08,6.017,2.167,lamp(0xffedc3,-1.35)),'wharf')
  }
  hall.draw(166,b=>{
    for(let i=-3;i<=3;i++){
      const z=i*4.35
      b.box(0,6.664,z,11.8,.343,.379,pine)
      for(const x of [-1,1]){
        b.beam([x*5.86,4.41,z],[x*3.93,6.57,z],.29,.31,verdigris)
        b.box(x*2.99,6.136,z,.133,.891,.14,brass)
        b.rod([x*2.99,5.385,z],[x*2.99,5.969,z],.264,pool,6,.377)
        b.rod([x*2.99,5.935,z],[x*2.99,6.166,z],.441,pine,6,.16)
      }
    }
    flat(b,0,.018,0,11.7,32,granite)
    flat(b,0,.021,0,7.4,31.92,tile)
    for(const s of [-1,1])flat(b,s*3.49,.028,0,.132,31.86,brass)
    for(let i=0;i<8;i++)flat(b,0,.036,(i-3.5)*3.95,7.4,.128,granite)
    for(const z of [-12,12])arc(b,0,.035,z,1.375,.13,0,Math.PI*2,brass,21)
  })
  for(const s of [-1,1]){
    for(const z of [-8,1,9])seat(hall.at(s*4.64,0,z,-s*Math.PI/2),3.39)
    routeMap(hall.at(s*4.457,0,-4.061,-s*Math.PI/2),s+1)
    basket(hall.at(s*4.502,0,11.83))
    hall.light(s*2.99,5.197,s*8.66,8.87,0xffab67,1.56)
    boarding(p,w,d,s)
    bed(p.at(s*11.5,0,43.93),6.91,1.73,13*s)
    seat(p.at(s*11.5,0,45.61),3.72)
    guard(p.at(s*(w*.5-.56),0,19.85,s*Math.PI/2),39.31,1)
  }
  guard(p.at(0,0,d-.51),w-6.2,1)
  routeMap(p.at(5.31,0,50.1,Math.PI*.63),19)
}

export function packet(p,w,d){
  offices(p.at(-7.82,0,23.13),12.64,10.31,27.1,71,true)
  lanternRoof(p.at(-7.82,10.31,23.13),5.12,19.44)
  const hall=p.at(5.394,0,23.13)
  hall.solid(0,6.182,0,14.2,.802,30.61)
  hall.solid(0,7.24,0,9.6,1.39,26.6)
  hall.draw(Infinity,b=>{
    b.box(0,6.182,0,14.2,.802,30.61,ink)
    b.box(0,7.24,0,9.6,1.39,26.6,iron)
    for(const s of [-1,1])b.box(s*5.4,6.48,0,3.46,.31,30.51,rust)
  })
  for(let i=-2;i<=2;i++){
    const z=i*6.57
    for(const s of [-1,1])hall.solid(s*5.976,2.97,z,.492,5.94,.53)
    hall.draw(Infinity,b=>{
      for(const s of [-1,1]){
        b.box(s*5.976,2.97,z,.492,5.94,.53,ink)
        stroke(b,[s*5.936,3.03,z],[s*3.04,5.881,z],.331,iron)
      }
    })
    hall.draw(163,b=>{
      for(const s of [-1,1]){
        b.box(s*5.976,.558,z,.77,1.116,.77,granite)
        b.box(s*5.976,3.027,z,.59,.191,.673,rust)
        b.beam([s*5.936,3.03,z],[s*3.04,5.881,z],.29,.299,iron)
      }
      b.box(0,5.691,z,11.946,.428,.321,rust)
      b.box(0,5.399,z,1.89,.138,.431,pool)
      flat(b,0,7.961,z*.933,9.53,.189,steel)
    })
  }
  hall.draw(171,b=>{
    for(const s of [-1,1]){
      b.push(0,0,0,s>0?0:Math.PI)
      pane(b,0,6.251,15.4,13.831,.32,lamp(0xfd735f,-1.95))
      b.box(0,6.518,15.417,5.834,2.14,.196,cream)
      b.pop()
    }
    flat(b,0,.019,0,11.93,30.39,graphite)
    for(const s of [-1,1])flat(b,s*2.06,.027,0,.18,30.27,brass)
  })
  hall.draw(168,b=>{
    stamp(b,9,0,6.51,15.546,5.71,2)
    b.push(0,0,0,Math.PI)
    stamp(b,9,0,6.51,15.546,5.71,2)
    b.pop()
  },'wharf')
  for(let i=-1;i<=1;i++){
    seat(hall.at(-4.68,0,i*7.48+1.76,Math.PI/2),2.59,ink)
    seat(hall.at(4.68,0,i*7.48-1.76,-Math.PI/2),2.59,ink)
  }
  routeMap(hall.at(-4.214,0,-10.09,Math.PI*.656),19)
  hall.light(0,5.067,0,9.37,0xffb37b,1.7)
  for(const s of [-1,1]){
    boarding(p,w,d,s)
    guard(p.at(s*(w*.5-.574),0,18.3,s*Math.PI/2),36,2)
  }
  guard(p.at(0,0,d-.514),w-7.1,2)
  // Pin lights on the working aerial over the parcels roof.
  const mast=p.at(-7.82,12.26,23.13)
  mast.solid(0,7.3,0,.4,14.6,.4)
  mast.draw(Infinity,b=>{
    b.box(0,7.3,0,.4,14.6,.4,ink)
    b.box(0,11.614,0,6.3,.19,.21,iron)
    for(const x of [-3.052,3.052])b.box(x,11.79,0,.237,.311,.274,sunlight)
    pane(b,0,14.57,0,.53,.72,{...lens,ao:.375})
  })
  mast.draw(192,b=>{
    for(const s of [-1,1])stroke(b,[0,13.18,0],[s*2.4,0,s*6.21],.061,iron)
    for(let i=0;i<4;i++)b.box(0,9.663+i*.429,0,.432,.185,.43,brass)
    for(const [x,y,c] of [[2.93,11.37,canvas],[-2.77,10.67,ruby],[2.93,9.482,wine]]){
      stroke(b,[x,11.67,0],[x,9.27,0],.046,ink)
      b.tri([x,y,0],[x,y-.878,0],[x+1.691,y-.67,.37],c)
    }
  })
}
