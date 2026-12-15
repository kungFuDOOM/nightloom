import { uv } from './atlas.js'
import { Y,pi,turn,tau,place,plate,trunk,pair,walk,pave,lawn,path,
  flowers,panel,flat,arc,metal,stone,lamp } from './ground.js'
import { grove } from './grove.js'
import { beacon,bench,entry,table } from './street.js'
import { basin } from './landmarks.js'

const patina=metal(0x3d726c), bronze=metal(0xc08b4a)

// Time of flight from the throat of the spout to the surface of the lily
// pool. Two crossed ribbons give the stream a wet edge from every angle.
function jet(b,start,y,out,up,width,n,drops,index) {
  const flight=(up+Math.sqrt(up*up+19.62*(y-.22)))/9.81
  // Longer jets catch more light. The shader uses this same coefficient
  // to advance the reflection through the arc in seconds.
  const water={color:0xd1ecef,kind:'glass',glow:.22*flight,ao:.94+.077*Math.cos(index*2.399)}
  const [[left,bottom],[right],[,top]]=uv.water
  const at=(i,dx,dy)=>{
    const t=i*flight/n
    const size=width*(1-.23*t/flight+.23*Math.sin(t*2.55))
    return [dx*size,y+t*(up-4.905*t)+dy*size,start+t*out]
  }
  for(let j=0;j<n;j++)for(const [a,c] of [[.86,0],[0,1]]) {
    const v=bottom+(top-bottom)*j/n,w=bottom+(top-bottom)*(j+1)/n
    b.quad(at(j,-a,-c),at(j,a,c),at(j+1,a,c),at(j+1,-a,-c),water,
      [[left,v],[right,v],[right,w],[left,w]])
  }
  const impact=start+flight*out
  for(let j=0;j<drops;j++){
    const k=(j+.5)/drops, r=.024+.026*k
    b.push(0,.253,impact,j*2.399)
    b.quad([0,-r*1.6,0],[r,0,0],[0,r*1.6,0],[-r,0,0],
      {kind:'glass',color:0xffedd2,glow:-.64,ao:.767+.351*k},uv.water)
    b.pop()
  }
}

function fountain(p,x,z) {
  trunk(p,x,z,2.02,.723)
  trunk(p,x,z,.803,2.02,.723,true)
  trunk(p,x,z,1.18,.687,2.732,true)
  trunk(p,x,z,2.068,.921,3.421,true)
  trunk(p,x,z,.86,1.31,4.341,true)
  const spouts=9
  place(p,Infinity,x,z,0,b=>{
    b.rod([0,.178,0],[0,.723,0],2.061,stone(0x966b62),10,1.98)
    b.rod([0,.723,0],[0,2.788,0],.986,patina,8,.596,false)
    b.rod([0,2.71,0],[0,4.283,0],.742,bronze,9,2.168)
    b.rod([0,4.274,0],[0,5.6,0],1.11,patina,8,.616)
  })
  place(p,184,x,z,0,b=>{
    for(let j=0;j<spouts;j++){
      b.push(0,0,0,tau*j/spouts)
      const left=[-.794,4.32,1.993],right=[.794,4.32,1.993],tip=[0,4.9,2.486]
      const lip=[0,4.17,2.343],heel=[0,2.62,.764]
      b.tri(heel,left,lip,metal(0xbd8051))
      b.tri(heel,lip,right,metal(0x906143))
      b.tri(left,tip,lip,metal(0xf1b956))
      b.tri(lip,tip,right,metal(0xd69041))
      b.rod(heel,lip,.036,metal(0xf3bb67),4,.094,false)
      b.rod([0,4.418,2.116],[0,4.63,2.56],.148,metal(0x6a5145),7,.14)
      b.tri([0,4.62,1.07],[.301,5.572,.572],[0,6.375,.171],metal(0x6aa58b))
      b.tri([0,4.62,1.07],[-.349,5.55,.622],[0,6.375,.171],metal(0x5a857a))
      flat(b,0,.749,1.464,.38,.17,lamp)
      b.pop()
    }
    arc(b,0,.756,0,1.77,.087,metal(0xcd9353),28)
    b.sphere(0,5.645,0,.44,.716,.44,bronze,8,4)
  })
  plate(p,137,x,z,0,b=>{
    for(let j=0;j<spouts;j++){
      b.push(0,0,0,tau*j/spouts)
      jet(b,2.52,4.638,2.85,4.11,.079,11,9,j)
      b.pop()
      b.push(0,0,0,tau*(j+.5)/spouts)
      jet(b,1.773,.747,2.77,4.718,.056,8,5,j+.5)
      b.pop()
    }
  })
  place(p,83,x,z,0,b=>{
    const froth={kind:'glass',color:0xf9ebbb,glow:.21}
    for(let j=0;j<spouts;j++){
      b.push(0,0,0,tau*j/spouts)
      arc(b,0,.262,6.661,.514,.058,froth,8,.14,4.01)
      arc(b,0,.248,6.662,.718,.051,froth,7,1.49,5.9)
      arc(b,0,.259,6.665,.253,.07,froth,7,2.61,7.33)
      b.pop()
      b.push(0,0,0,tau*(j+.5)/spouts)
      arc(b,0,.246,4.717,.373,.047,froth,7,.11,5.13)
      b.pop()
    }
  })
  p.light(x,Y+2.21,z,10.8,0xffcc7a,1.34)
}

function canopy(p){
  const x=76.5,z=26
  p.solid(x,Y+4.593,z+1.694,18.134,.283,3.388,{slope:-.193,tag:'prop'})
  place(p,178,x,z,0,b=>{
    for(let j=0;j<21;j++){
      const u=-9.07+j*.864
      const tone={color:j%2?0xf9d599:0x8e3646,kind:'cloth'}
      b.quad([u,4.998,0],[u+.864,4.998,0],[u+.864,4.34,3.411],[u,4.34,3.411],tone)
      panel(b,u+.432,4.17,3.411,.864,.344,tone)
      b.tri([u,4.01,3.411],[u+.432,3.832,3.411],[u+.864,4.01,3.411],tone)
    }
    for(let j=-2;j<=2;j++)b.beam([4.44*j,2.913,.104],[4.44*j,4.29,3.348],.076,.09,patina)
    b.box(0,4.313,3.361,18.23,.099,.086,bronze)
    for(const j of [-1,1])flat(b,j*5.823,4.475,2.226,2.381,.098,lamp)
  })
}

export function lunch(p) {
  pave(p,0xb4a294)
  const cafe=p.mass(59,1,94,26,-9.22,'mill',0x975c54,
    {round:4.35,mural:false,shop:false,accent:0x3a7675})
  p.mass(63.21,2,90,21.3,1.67,'glass',0x61707f,{round:5.7,base:-9.22})
  p.mass(66,4,87,18.9,19.41,'glass',0x748289,{round:4.18,base:1.67})
  entry(p,cafe,76.5,26,0,'cafe')
  canopy(p)
  basin(p,29,31,35,21,0,true)
  fountain(p,29,31)
  path(p,55,36,69,5.68,turn)
  lawn(p,30,8.2,44.42,10.42)
  lawn(p,22.22,61.52,37.21,15.31)
  lawn(p,75.01,63.52,32.05,11.26)
  grove(p,[
    [11.54,8.45,14.16,1],[22.46,6.92,16.7,1],[35.68,8.98,14.61,4],[46.31,7.44,17,2],
    [8.4,59.14,13.14,3],[15.36,64.42,14.8,1],[26.12,59.06,17.22,1],[36.6,63,16.4,0],
    [62.51,63.37,15.42,2],[71.9,61.03,13.44,0],[82.36,64.38,14.94,4],[88.37,61.5,11.8,3]
  ])
  for(const u of [63,69,81,87])for(const z of [33.6,41.3]) {
    const full=u===81&&z>40
    const shade=z<40 || u===63 || u===87 ?u===69||u===81?0x9c5148:0x376b68:0
    table(p,u,z,Math.sin(z+u)*.46,shade,full)
  }
  flowers(p,74.96,50.2,29.21,1.29)
  flowers(p,3.08,30.82,22.93,1.38,turn)
  flowers(p,37.19,52.21,18.74,1.29)
  bench(p,5.2,25.06,turn)
  bench(p,5.2,35.79,turn,1)
  bench(p,33.67,50.82,pi,1)
  bench(p,40,50.82,pi)
  bench(p,27.17,14.31,0,2)
  pair(p,20.76,50.08,.31)
  for(const [x,z] of [[5.51,18.94],[50.31,14.71],[5.46,43.28],[46.17,49.46],[90.9,38],[60.49,29.37]])
    beacon(p,x,z,0,false,x===90.9||x===46.17)
  walk(p,[[8.44,17.41],[49.14,17.41],[49.14,45.28],[8.44,45.28]],3)
}
