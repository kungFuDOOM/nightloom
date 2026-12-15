import { addition,boroughColors } from './palette.js'
import { HOME,MILL,PIER,BALCONY,SHOP } from './panes.js'
import { fixtures,landings,post } from './fixtures.js'

const road=-19.71, ground=-19.05, lintel=-14.86
// Generic services repeat along different streets. Keep the named diners
// and theatres unique to their locations in the playable district.
const services=[
  [8,8],[11,11],[12,1],[13,9],[14,12],
  [15,13],[16,12],[17,11],[18,12],[19,12]
]

// Reuse the signwriter's awnings and displays on the far side of the
// perimeter road. The shop backs and the side streets are smaller plates.
function windows(batch,tiles,site,x,z,w,paint,address){
  const {pick,roll}=site
  const [name,display]=services[(7*address)%services.length]
  const dye=pick([0x724453,0xad5645,0x3b686a,paint.metal,0x8f6543])
  const ink=paint.metal
  const card=(a,b,u,h,d,uv,g)=>batch.quad(
    [x+a,b,z+d],[x+a+u,b,z+d],[x+a+u,b+h,z+d],[x+a,b+h,z+d],
    {kind:-4,glow:g},uv)
  const span=Math.min(w-1.2,9.93+roll()*2.79), extra=w-span-.66
  const side=roll()<.5?1:-1, left=-span*.5+side*extra*.5
  const doorway=1.52, door=left+(side<0?.37:.59)*span-doorway*.5
  const [ll,lr,ur,ul]=tiles.glass[display]
  const lo=[(ll[0]+lr[0])*.5,ll[1]],hi=[lo[0],ul[1]]
  const divided=(a,b,uv)=>{
    const warmth=roll()<.24?1.23:.89
    card(a,-18.71,b-a-.14,2.53,.11,uv,warmth)
    post(batch,x+a-.063,z,.13,-18.86,-16,.27,ink)
    if(b-a>6.3){
      post(batch,x+(a+b)*.5,z,.13,-18.86,-16,.27,ink)
    }
  }
  divided(left,door,[ll,lo,hi,ul])
  divided(door+doorway,left+span,[lo,lr,ur,hi])
  card(door,ground,doorway-.1,2.93,.094,pick(tiles.doors),.84)
  post(batch,x+door-.064,z,.123,ground,-16.08,.281,ink)
  if(extra>1){
    const start=side>0?left-extra:left+span
    const count=Math.max(1,Math.round(extra/4.64))
    const pitch=extra/count
    for(let i=0;i<count;i++){
      const c=start+(i+.5)*pitch
      if(count>1 && i===0 && address%3){
        card(c-.93,ground,1.86,3.01,.077,pick(tiles.doors),.85)
        post(batch,x+c-1.04,z,.2,ground,-15.9,.33,dye)
        post(batch,x+c+1.04,z,.2,ground,-15.9,.33,dye)
        batch.box(x+c,-16.01,z+.37,2.47,.34,.84,dye)
      }else{
        const grille=tiles.grilles[(address+3*i)%tiles.grilles.length]
        card(c-pitch*.5+.33,ground+.013,pitch-.67,3.31,.061,grille,.71)
        batch.box(x+c,-15.69,z+.16,pitch-.45,.31,.45,ink)
      }
    }
  }
  const overhang=.51+.71*roll()
  batch.box(x+left+span*.5,-15.76,z+overhang*.5,span+.4,.76,overhang,dye)
  batch.quad([x+left-.2,-15.38,z+overhang],[x+left+span+.2,-15.38,z+overhang],
    [x+left+span+.2,lintel,z],[x+left-.2,lintel,z],dye)
  card(left,-16.06,span,.64,overhang+.048,tiles.signs[name],.87+.26*roll())
}

// The first addresses across the road read in two directions. Narrow
// shops and stoops face the player. Taller courtyards face inwards.
export function avenue(batch,site,k,n,tiles,east=n===17){
  const {roll,pick,step,box,block,cistern}=site
  const paint=boroughColors(k,n)
  const quay=n<1
  const street=east?30+k:k<0?n+1:59-n
  const width=east?56:n===-1?55:54, depth=east?54:56
  const split=roll()<.41?3:2
  const sides=split===2?[step(18,34)]:[step(14,18),step(18,21)]
  sides.push(width-sides.reduce((a,v)=>a+v,0))
  // The crosswalk turns the corner here, four metres back from the lot.
  const pad=ground-.32, cement=pick([0x8e7478,0xa18983,0x807383,0x93706d])
  batch.box(0,pad,0,width+8,.64,depth+8,{color:cement,ao:-3})
  box(0,ground+.021,depth*.5+3.83,width+7.8,.041,.32,paint.coping)
  for(let s=-width*.5-1;s<width*.5+3;s+=3){
    batch.quad([s,ground+.019,depth*.5+3.64],[s+.058,ground+.019,depth*.5+3.64],
      [s+.058,ground+.019,depth*.5],[s,ground+.019,depth*.5],0x52495d)
  }
  let at=-width*.5,hasStair=false
  for(let i=0;i<split;i++){
    const span=sides[i], x=at+span*.5, w=span-.14
    at+=span
    const d=step(19,28), z=(depth-d)*.5
    const dye=pick(paint.walls), trim=pick(paint.stone)
    const face=quay || k< -7 && n<7 ? pick([MILL,MILL,PIER]) : pick([HOME,HOME,PIER,MILL])
    const h=step(quay?-3:2,quay?13:26)
    block(x,z,ground-.05,lintel,w,d,dye,SHOP,w,d,tiles?1:0)
    if(tiles){
      const l=x-w*.5,r=x+w*.5,f=depth*.5
      batch.quad([l,ground,f],[r,ground,f],[r,lintel,f],[l,lintel,f],paint.metal)
      windows(batch,tiles,site,x,f,w,paint,street*3+i)
    }
    box(x,lintel,depth*.5+.11,w,.34,.54,trim)
    block(x,z,lintel,h,w,d,dye,face)
    const rail=face===MILL?paint.metal:trim
    block(x,z,h,h+.32,w+.09,d+.62,rail)
    box(x,h-.57,depth*.5+.1,w,.24,.36,paint.metal)
    if(face!==HOME){
      const cols=Math.max(2,Math.round(w/(face===MILL?3.9:3.1)))
      for(let j=1;j<cols;j+=2){
        post(batch,x-w*.5+j*w/cols,depth*.5,.31,lintel,h,.26,rail)
      }
    }else if(!hasStair){
      hasStair=true
      const cols=Math.round(w/2.65)
      const middle=x+(cols%2?w*.5/cols:0)
      landings(batch,middle,depth*.5,w,lintel,h,paint.metal)
    }
    const address=street*3+i
    fixtures(site,x,z,w,d,h+.32,paint,dye,(address*5+Math.floor(address/6)*2)%24)
  }
  const top=quay?step(18,44):step(31,74)
  const a=roll()<.5?1:-1, w=step(24,32), x=a*(width-w)*.5
  const z=-depth*.5+11, h=step(7,16), rear=-a*w*.5
  block(rear,z,road,h,width-w-1.6,22,pick(paint.walls),pick([BALCONY,MILL]))
  block(rear,z,h,h+.71,width-w-1,23,paint.coping)
  if(roll()<.36)cistern(rear,z,h+.71)
  block(x,z,road,7,w,22,pick(paint.walls),PIER)
  const forms=k< -3 ? [0,0,1,2] : n<8 ? [1,3,4,3] : [1,2,4,3]
  addition(site,paint,x,z,w-1,21,7,top,pick(forms))
}
