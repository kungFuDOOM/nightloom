import { rng } from '../batch.js'
import { ballroom } from './tailor/ballroom.js'
import { needle } from './tailor/needle.js'
import { shortwave } from './tailor/shortwave.js'
import { both, exit, iron, metal, panel, stone, tube } from './tailor/shop.js'

const architects = {'The tailor': needle, Ballroom: ballroom, Shortwave: shortwave}
const fronts = ['+z','+x','-z','-x']

// The loading lane has its own entrance and a row of high basement
// lights. Only use the walls across the lane from another business.
function service(f) {
  const {b,width,room,near}=f
  const y=-19.05
  const blue=metal(0x455162)
  exit(f,0,y,blue,1.817)
  for(const p of both) {
    const pitch=width*.193
    for(let j=1;j<=2;j++)room(p*pitch*j,y+1.345,pitch-.489,1.742,'steel',j===1?'soft':'dark')
  }
  near(b=>{
    b.box(0,y+2.816,.324,2.847,.167,.754,iron)
    b.box(0,y+2.732,.622,1.875,.064,.084,tube(0xffc362,-1.337))
    b.box(-1.449,y+1.327,.143,.418,.664,.294,blue)
    panel(b,-1.461,y+1.451,.299,.325,.135,iron)
    for(const p of both) {
      b.box(-1.451+p*.119,y+.525,.12,.041,1.05,.065,iron)
      b.beam([1.28*p,y+2.873,.635],[1.28*p,y+3.572,-.006],.046,.053,iron)
    }
  })
}

// Street elevations and roofs use the same origin, even when their bays
// continue up an off-centre stair or round a chamfer.
export function tailor(ctx,r,b,kit) {
  const {glass,matte,atlas,washed}=kit
  const dice=rng(r.seed+3467)
  let cell=r.seed
  function solid(x,y,z,w,h,d,options) {
    ctx.solid(x+r.x,y,z+r.z,w,h,d,options)
  }
  function mass(w,d,base,top,x=0,z=0,paper=6,dye=0x716474) {
    solid(x,(top+base)/2,z,w,top-base,d)
    const l=x-w/2,h=x+w/2,f=z+d/2,a=z-d/2
    matte.quad([l,top,f],[h,top,f],[h,top,a],[l,top,a],{color:dye,kind:'tar'},washed.tiles[paper])
  }
  function plane(x,z,yaw,width,draw,side) {
    const c=Math.cos(yaw),s=Math.sin(yaw)
    const frame=[x,0,z,yaw]
    for(const sheet of [b,matte,glass])sheet.push(...frame)
    function near(fn) {
      kit.detail(batch=>{
        batch.push(...frame)
        fn(batch)
        batch.pop()
      })
    }
    function wall(low,high,style,tile=0) {
      panel(matte,0,low,0,width,high-low,style,washed.tiles[tile])
    }
    function room(u,base,w,h,shape='steel',state,depth=.065) {
      const roll=dice()
      const on=state||(roll<.085?'bright':roll<.38?'soft':'dark')
      const {style,uv}=atlas.pane(shape,on,cell++,s*.94+c*.26>0)
      if(on==='soft' && roll<.19)style.glow=-1.26
      panel(glass,u,base,depth,w,h,style,uv)
    }
    function ledge(u,y,v,w,h,d,settings) {
      solid(x+u*c+v*s,y,z-u*s+v*c,w,h,d,{yaw,...settings})
    }
    draw({b,width,side,wall,room,near,ledge,dice})
    for(const sheet of [b,matte,glass])sheet.pop()
  }
  function sides(w,d,draw,x=0,z=0) {
    for(let j=0;j<4;j++)plane(x+[0,w/2,0,-w/2][j],z+[d/2,0,-d/2,0][j],j*Math.PI/2,
      j%2?d:w,draw,fronts[j])
  }
  const {w,d}=r
  for(const f of kit.faces) {
    // The button ad fits the original blind panel between the two loft piers.
    if(f.letter==='wall') {
      kit.signsAndStores(f,!!f.store,false)
      kit.signsAndStores({...f,width:8.65,r:{...r,top:4.65}},false,true)
    } else if(f.store||f.letter) {
      const ballroomFront=r.id==='Ballroom'&&f.street
      kit.signsAndStores(ballroomFront?{...f,store:'entry',cols:7,pitch:(f.width-1.04)/7}:f)
    }
  }
  sides(w,d,f=>{
    const {side,width,wall}=f
    wall(-19.05,-14.65,stone(0x986d65),5)
    panel(b,0,-15.02,.085,width,.37,metal(0x494453))
    if(!r.street[side] && side!==r.wall) {
      panel(b,0,-19.05,.075,width,.67,stone(0x655263))
      if(side.endsWith('z')||side==='-x'&&r.id==='The tailor')service(f)
    }
  })
  kit.cut()
  architects[r.id]({w,d,b,mass,solid,plane,sides,dice,cut:kit.cut,detail:kit.detail})
}
