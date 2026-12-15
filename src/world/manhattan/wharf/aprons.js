import { coat,lamp,brass,iron,stone,tar,ink,flat,pane,stroke } from './kit.js'
import { seat,bed } from './furniture.js'
import { bollard,ringBuoy,guard } from './quay.js'
import { crates,drums } from './cargo.js'

// Lower ferry slips and loading tongues are set two steps down. Their
// boarding edges line up with the lamps along the last turn of the river.
// Columns: direction in plan, offset along the pier, frontage, reach.
const berths={
   4:[[0,-6,17,13]],
  11:[[-1,39,23,17],[1,26,12,11]],
  15:[[1,18,19,8]],
  19:[[-1,48,17,12],[1,51,13,14]],
  21:[[-1,14,13,10]],
  22:[[1,42,25,10]],
  25:[[0,4,21,15]],
  33:[[-1,49,17,19],[1,52,16,19]],
  36:[[1,22,15,13]],
  38:[[-1,34,11,14]]
}

function wing(p,w,d,n){
  const work=[11,15,21,22,38].includes(n)
  const floor=work?coat(0x795961,'stone'):coat(0x976946,'wood')
  const length=d-1
  p.solid(0,-4.11,.5,w,7.68,1)
  p.solid(0,-4.245,1+length/2,w,7.41,length)
  const a=p.at(0,-.54,1)
  p.draw(Infinity,b=>{
    b.box(0,-4.11,.5,w,7.68,1,stone)
    for(const s of [-1,1]){
      b.push(s*w/2,0,1+length/2,s*Math.PI/2)
      pane(b,0,-4.245,0,length,7.41,tar)
      pane(b,0,-.796,.074,length,.347,iron)
      b.pop()
    }
    pane(b,0,-4.245,d,w,7.41,tar)
    pane(b,0,-.796,d+.076,w,.347,iron)
  })
  a.draw(Infinity,b=>{
    const deck={...floor,ao:.96875}
    flat(b,-w*.25,0,length/2,w/2,length,deck,[[0,0],[w/2,0],[w/2,length],[0,length]])
    flat(b,w*.25,0,length/2,w/2,length,deck,[[w/2,0],[0,0],[0,length],[w/2,length]])
    for(const s of [-1,1]){
      stroke(b,[s*(w*.5-.72),0,length-.75],[s*(w*.5-.72),1.58,length-.75],.24,ink)
      pane(b,s*(w*.5-.72),1.574,length-.75,.53,.72,{...lamp(s>0?0xff824d:0xaad2cb,1.76),ao:.375})
    }
  })
  a.draw(174,b=>{
    for(const s of [-1,1]){
      const x=s*(w*.5-.72)
      b.box(x,.643,length-.75,.346,1.286,.346,ink)
      b.box(x,1.31,length-.75,.442,.136,.442,brass)
      b.box(x,1.971,length-.75,.39,.112,.39,iron)
      flat(b,s*(w/2-.237),.019,length*.5,.412,length,stone)
    }
    flat(b,0,.021,length-.223,w-.9,.417,stone)
    flat(b,0,.289,-.213,w-.212,.115,brass)
    for(let u=0;u<length-1;u+=1.23)flat(b,0,.02,u+.66,w-.821,.045,iron)
    for(let x=-w/2+.6;x<w/2;x+=3.66)b.box(x,-1.304,length+.124,.32,2.664,.292,ink)
  })
  for(const s of [-1,1]){
    a.prop(s*(w*.5-.72),.904,length-.75,.346,1.875,.346)
    bollard(a.at(s*(w*.5-1.132),0,length*.47))
  }
  if(work){
    crates(a.at(-w*.27,0,length*.39),2,n===11?7:1)
    crates(a.at(-w*.27+1.41,0,length*.39),1,0)
    drums(a.at(w*.214,0,length*.68))
  }else{
    for(const s of [-1,1])seat(a.at(s*w*.19,0,length*.47),2.62)
    if(n===4||n===25){
      guard(a.at(0,0,length-.41),w-2.674,1)
      for(const s of [-1,1])bed(a.at(s*w*.344,0,length-.276*length),3.014,1.179,n*s)
    }else ringBuoy(a.at(w*.31,0,length-.932,Math.PI))
  }
}

export function aprons(p,w,d,n){
  for(const [side,offset,width,reach] of berths[n]??[]){
    const start=side?p.at(side*w*.5,0,offset,side*Math.PI/2):p.at(offset,0,d)
    wing(start,width,reach,n)
  }
}

// Keep pedestrians on the same world coordinates as the arcade and
// loading counters. They only use the shoreward half of the working pier.
export function visitors(p,x,n){
  const crowd=p.block.parkLife
  if(!crowd)return
  function walk(count,loop){
    crowd.push({role:'stroll',count,y:-19.05,loop:loop.map(([u,v])=>[x+u,-662+v])})
  }
  function stand(u,v,yaw,role='wait'){
    crowd.push({role,x:x+u,y:-19.05,z:-662+v,yaw})
  }
  if(n===11){
    walk(3,[[-1.275,4],[-1.577,31],[-.413,38.216],[2,34.487],[1.47,6.039]])
    stand(-5.36,18.195,-Math.PI/2)
    stand(5.391,26.794,Math.PI/2)
  }else if(n===33){
    walk(3,[[-1.72,3.817],[-1.29,41.332],[1.723,43.317],[2.362,24.753],[1.581,4.789]])
    stand(-3.842,41.06,.35,'talk')
    stand(-3.436,42.263,3.63,'talk')
  }else if(n===19){
    walk(2,[[3.6,4.781],[3.9,43.249],[6.214,46.238],[6.974,12.116],[6.561,3.315]])
    stand(11.938,52.278,.61)
  }else if(n===25){
    stand(9.361,45.151,.536)
    stand(-3.17,36.14,1.413,'talk')
    stand(-1.845,36.258,4.614,'talk')
  }else if(n===28){
    stand(-2.162,19.641,.337)
    stand(-2.936,19.621,.24)
    stand(4.712,14.853,-.181)
  }else if(n===4){
    stand(-3.235,43.963,.52)
    stand(-4.208,43.715,.27)
  }else if(n===36||n===7){
    stand(2.454,2.104,.635,'talk')
    stand(3.133,3.234,3.444,'talk')
  }
}
