import { rng } from '../../batch.js'
import { coat,black,ink,iron,edge,planks,paper,steel,granite,ruby,shade,lamp,flat,pane,stroke,
  stripe,oval } from './kit.js'
import { stamp,mark } from './press.js'
import { cranes } from './crane.js'
import { bollard,ringBuoy } from './quay.js'

const paints=[0x9a4541,0x4b8085,0xb28545,0x735672,0x99634c,0x3f5472,0xb6aa8c]
const pallet=coat(0xba8058,'wood')
const worn=coat(0xe7ca9c)
const lead=coat(0x484355,'zinc')
const oxide=coat(0x85493f,'iron')
const chalk=coat(0xdbc185,'paint',.91)

function container(p,code,d=6.05){
  const h=2.59,w=2.44
  const base=paints[code%paints.length], body=coat(base,'iron')
  const rim=coat(base,'zinc',1.17), shadow=coat(base,'paint',.68)
  p.solid(0,h/2,0,w,h,d)
  p.draw(Infinity,b=>{
    b.box(0,h/2,0,w,h,d,body)
    for(const s of [-1,1]){
      b.push(s*w*.5,0,0,s*Math.PI/2)
      pane(b,0,h-.13,.066,d,.15,rim)
      pane(b,0,.138,.066,d,.157,shadow)
      b.pop()
    }
  })
  p.draw(85,b=>{
    for(const s of [-1,1]){
      b.push(s*w*.5,0,0,s*Math.PI/2)
      for(const dir of [-1,1])pane(b,dir*(d*.5-.13),h*.5,.073,.115,h-.14,shadow)
      b.pop()
      b.push(0,0,s*d/2,s<0?Math.PI:0)
      for(const side of [-1,1]){
        for(const x of [.3,.85]){
          pane(b,side*x,h*.5,.069,.059,2.18,steel)
          pane(b,side*x-side*.09,.836,.084,.185,.059,edge)
        }
        for(const y of [.16,h-.16])pane(b,side*1.127,y,.089,.181,.17,rim)
      }
      b.pop()
    }
  })
  p.draw(48,b=>{
    const r=rng(Math.round(code*203+31*d))
    for(const x of [-1.11,1.11])for(const z of [-d/2+.13,d/2-.13]){
      flat(b,x,h+.023,z,.179,.19,lead)
      flat(b,x,h+.03,z,.11,.078,ink)
    }
    for(const s of [-1,1]){
      b.push(s*w*.5,0,0,s*Math.PI/2)
      for(let i=0;i<9;i++){
        const u=(r()-.5)*(d-.42),y=h-.092-r()*.17
        b.tri([u-.064,y,.079],[u+.117,y,.079],[u+.089,y-r()*r()*.89,.079],i%4?shadow:oxide)
      }
      b.pop()
    }
  })
  p.draw(284,b=>{
    const tiles=d>8?2:1,step=(d-.247)/tiles
    for(const s of [-1,1]){
      b.push(s*w*.5,0,0,s*Math.PI/2)
      for(let i=0;i<tiles;i++)stamp(b,27,(i+.5-tiles*.5)*step,h*.5,.035,step,h-.418,rim,1)
      if((code+s+2)%4===0||code===2){
        stamp(b,(code===1||code===5||code===6)?0:1,0,h*.54,.091,d>8?3.86:2.49,d>8?1.24:.89,coat(0xe6ddcc))
      }else if(code%3)stamp(b,2,-d*.36,h*.81,.091,.886,.349)
      b.pop()
      b.push(0,0,s*d*.5,s<0?Math.PI:0)
      stamp(b,15,0,h*.5,.045,2.326,2.439,body,1)
      stamp(b,2,-.576,1.874,.089,.477,.234)
      b.pop()
    }
    b.push(0,0,0,Math.PI/2)
    for(let i=0;i<tiles;i++)mark(b,27,(i+.5-tiles*.5)*step,h+.015,0,step,2.23,rim,1)
    b.pop()
  },'wharf')
}

export function crates(p,count=2,n=7){
  const h=.94
  p.solid(0,h*count/2,0,1.34,h*count,1.18,{grip:count>=3})
  p.draw(233,b=>{
    flat(b,0,.015,0,1.63,1.4,shade)
    for(let i=0;i<count;i++)b.box(0,h*i+h*.52,0,1.34,h*.96,1.18,coat(0xab7353,'wood',1-.1*((n+i)%2)))
  })
  p.draw(86,b=>{
    for(let i=0;i<count;i++){
      const y=h*i
      for(let j=0;j<4;j++){
        b.push(0,y,0,j*Math.PI/2)
        const z=j%2?.673:.596,x=j%2?.552:.635
        for(const v of [.16,.79])pane(b,0,v,z,2*x,.086,pallet)
        for(const s of [-1,1])pane(b,x*s,.512,z+.007,.078,.831,worn)
        b.quad([-x,.182,z+.011],[x,.718,z+.011],[x,.813,z+.011],[-x,.283,z+.011],planks)
        pane(b,-x*.6,.461,z+.018,.042,.92,lead)
        pane(b,x*.6,.461,z+.018,.042,.92,lead)
        b.pop()
      }
    }
    for(const s of [-1,1])flat(b,s*.381,h*count+.019,0,.046,1.18,iron)
  })
  p.draw(52,b=>{
    for(let i=0;i<count;i++)stamp(b,n,0,i*h+.489,.627,.66,.259)
  },'wharf')
}

export function drums(p,n=3){
  const w=(n-1)*.672
  p.solid(0,.48,0,w+.61,.96,.61,{grip:false})
  p.draw(136,b=>{
    flat(b,0,.021,0,w+.842,.74,shade)
    for(let i=0;i<n;i++){
      const x=i*.672-w*.5
      b.rod([x,0,0],[x,.96,0],.315,i%2?oxide:lead,8)
      for(const y of [.314,.783])b.rod([x,y,0],[x,y+.053,0],.329,i===0?worn:steel,8,.33,false)
    }
  })
  p.draw(41,b=>{
    for(let i=0;i<n;i++){
      const x=i*.672-w*.5
      oval(b,x,.975,.14,.084,.084,black,6)
      pane(b,x,.576,.326,.193,.191,paper)
      pane(b,x,.614,.333,.12,.043,ruby)
    }
  })
}

// Battery tug with a roll cage and two lowered fork tines. The narrow
// carriage at the front leaves just enough space to see the driver seat.
function tug(p){
  const yellow=coat(0xe7a43d)
  p.solid(0,.55,0,1.54,1.1,2.82,{grip:false})
  p.solid(0,1.517,1.35,1.48,3.04,.388,{grip:false})
  p.solid(0,2.245,-.205,1.61,.147,1.75,{grip:false})
  for(const s of [-1,1])p.prop(.683*s,1.59,-.95,.091,1.23,.112)
  p.draw(Infinity,b=>{
    b.box(0,.72,0,1.54,.79,2.82,yellow)
    b.box(0,2.245,-.205,1.61,.147,1.75,iron)
    for(const s of [-1,1]){
      b.box(s*.62,1.535,1.35,.14,3.02,.31,ink)
      stroke(b,[s*.683,1,-.95],[s*.683,2.2,-.95],.11,iron)
      stroke(b,[s*.683,1,.59],[s*.683,2.2,.59],.11,iron)
    }
  })
  p.draw(129,b=>{
    flat(b,0,.02,0,2.14,3.32,shade)
    for(const s of [-1,1]){
      for(const z of [-.89,.88]){
        b.rod([s*.62,.418,z],[s*.895,.418,z],.417,black,10)
        b.rod([s*.899,.418,z],[s*.92,.418,z],.208,steel,8)
        b.rod([s*.92,.418,z],[s*.95,.418,z],.105,iron,5)
      }
      b.box(s*.419,.102,2.114,.159,.104,1.44,steel)
      b.box(s*.419,.422,1.455,.159,.74,.193,iron)
      b.box(s*.229,1.66,1.29,.071,2.42,.081,edge)
      pane(b,s*.534,.87,1.427,.224,.115,lamp(0xffcf93,-1.18))
      b.push(0,0,0,Math.PI)
      pane(b,s*.635,.89,1.431,.136,.121,lamp(0xfc4736,-1.49))
      b.pop()
    }
    b.box(0,.21,1.422,1.49,.16,.131,lead)
    b.box(0,2.98,1.35,1.422,.11,.322,yellow)
    b.box(0,1.16,-.41,.72,.16,.67,ink)
    b.box(0,1.48,-.73,.69,.72,.13,ink)
    b.rod([-.03,1.11,.35],[-.03,1.47,.17],.046,iron,5)
    b.rod([-.03,1.47,.16],[-.03,1.51,.14],.192,ink,8)
    b.rod([-.543,2.29,-.72],[-.543,2.486,-.72],.096,lamp(0xff772b,1.48),7)
  })
  p.draw(83,b=>{
    b.push(0,0,0,Math.PI)
    stamp(b,5,0,.685,1.427,.994,.364)
    b.pop()
  },'wharf')
}

function tracks(p,x,start,end){
  const z=(start+end)*.5,len=end-start
  p.draw(239,b=>{
    for(const s of [-1,1]){
      const u=x+s*3.12
      flat(b,u,.016,z,.59,len,ink)
      flat(b,u,.027,z,.243,len,iron)
      flat(b,u,.039,z,.122,len,edge)
      flat(b,u+.301*s,.021,z,.054,len,lead)
    }
  })
  p.draw(68,b=>{
    for(const s of [-1,1]){
      const u=x+s*3.12
      for(let z=start+.28;z<end;z+=2.19){
        flat(b,u,.032,z,.52,.174,lead)
        for(const d of [-1,1])flat(b,u+d*.172,.039,z,.087,.077,edge)
      }
    }
  })
}

export function freight(p,large){
  if(!large){
    for(const [x,z,n,d] of [[-6,9,1,12.17],[-3.4,11.9,2,6.05],[-6,22.2,3,6.05],
      [6.9,18.2,2,12.17],[4.3,15.14,1,6.05],[4.3,21.25,1,6.05]]){
      for(let i=0;i<n;i++)container(p.at(x,i*2.59,z),Math.round(i+Math.abs(x)),d)
    }
    crates(p.at(6.9,0,6.22),3)
    crates(p.at(5.42,0,6.22),2)
    tug(p.at(-3,0,28,1.02))
    ringBuoy(p.at(11.38,0,11,-Math.PI/2))
    drums(p.at(5.2,0,26))
    return
  }
  cranes(p)
  tracks(p,-20,25,60)
  tracks(p,15,4,31)
  const r=rng(1806)
  for(const [x,z,tall,d] of [
    [-10.5,11,3,12.17],[-13.1,7.93,1,6.05],[-13.1,14.03,2,6.05],
    [-23,15.9,2,12.17],[10.84,46.54,2,6.05],[10.84,52.64,1,6.05],
    [8.33,49.58,3,12.17],[22.6,30.34,2,12.17],[20.07,30.34,1,12.17],
    [22.6,44.13,3,12.17],[20.07,47.25,2,6.05],[20.07,41.11,1,6.05]
  ]){
    for(let i=0;i<tall;i++)container(p.at(x,i*2.59,z),Math.floor(r()*7),d)
  }
  tug(p.at(12.3,0,35.5,-.16))
  for(const [x,z,h] of [[8,34,3],[8,35.45,2],[9.62,34,1],[-9.39,52.43,2],[-10.98,52.43,1],
      [-9.39,53.75,1],[-12.3,20.06,3],[-13.74,20.06,2],[18.64,55.55,2]]){
    crates(p.at(x,0,z),h,h%2?0:1)
  }
  drums(p.at(9.16,0,32.65))
  drums(p.at(-12.65,0,21.52),4)
  for(const x of [-24.88,24.88])for(const z of [8,29,55])bollard(p.at(x,0,z),true)
  ringBuoy(p.at(24.65,0,13.17,-Math.PI/2))
  p.draw(300,b=>{
    for(const s of [-1,1]){
      flat(b,s*6.1,.022,32,.169,59.3,chalk)
      flat(b,s*6.35,.022,32,.069,59.3,chalk)
      for(let z=4;z<60;z+=9)flat(b,s*7.63,.032,z,3.22,.114,chalk)
    }
    for(let j=0;j<14;j++)flat(b,0,.032,4.5+j*4,.114,1.84,worn)
    for(const z of [7,29,54])for(const s of [-1,1]){
      const u=s*3
      flat(b,u,.033,z,.4,2.44,chalk)
      b.tri([u-.893,.034,z+s*1.2],[u+.893,.034,z+s*1.2],[u,.034,z+s*2.58],chalk)
    }
    for(let i=0;i<61;i++)stripe(b,-24.65+.8*i,63.1,-24+.8*i,64.1,.027,.344,i%5?chalk:granite)
  })
  p.draw(75,b=>{
    const r=rng(29881)
    for(let i=0;i<63;i++){
      const u=(r()-.5)*13,z=4+r()*52
      stripe(b,u,z,u+.23*(r()-.5),z+.51+r()*3,.035,.029+r()*.076,i%3===1?lead:granite)
    }
    for(const s of [-1,1])for(const k of [14,15.72]){
      stripe(b,s*5.28,40,s*6.37,40+k*.54,.026,.19,lead)
      stripe(b,s*6.37,40+k*.54,s*8.42,43+k*.54,.026,.19,lead)
    }
  })
}
