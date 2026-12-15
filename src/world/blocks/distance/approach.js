import { rng } from '../../batch.js'
import { lot } from './masonry.js'
import { MILL,LOUVRE } from './panes.js'

// An old steel overpass covers the last few metres of the descent. The
// opening sits above the traffic, with abutments well outside the girders.
export function underpass(batch){
  const stone=0x916767, granite=0x554056, iron=0x36455a, zinc=0x557682
  const strip=(x,y,z,w,h,d,c)=>batch.box(x,y,z,w,h,d,c)
  batch.push(-580,0,328,-Math.PI/4)
  strip(0,-8.6,0,52,2.2,38,iron)
  strip(0,-7.44,0,58,.26,36,0x5e515f)
  for(const sign of [-1,1]){
    const edge=sign*18.94, wall=sign*22.35
    strip(wall,-14.45,0,6,10.4,36,granite)
    strip(wall,-10.3,0,7.4,1.6,38,stone)
    strip(wall,-8.1,0,6.3,4.3,38,granite)
    strip(wall,-5.94,0,6.86,.43,39,stone)
    strip(0,-8.84,edge,43,1.68,.58,zinc)
    strip(0,-9.61,edge,43,.31,1,iron)
    strip(0,-7.51,edge,43,.6,1.2,0x9f7365)
    strip(0,-6.86,edge,44,.86,.8,granite)
    strip(0,-6.35,edge,44,.26,1,0xbe9279)
    for(let j=-9;j<=9;j++)strip(j*2.22,-8.9,edge,.24,1.32,.91,iron)
    for(const lane of [-1,1]){
      const lamp={kind:-1,color:0xffba86,ao:1.72}
      strip(lane*12,-8.84,edge*1.028,3.43,.35,.55,lamp)
    }
  }
  // Glazed sawtooth roofs on the enclosed power house.
  const {block,brickStack}=lot(batch,-580,328,-Math.PI/4,rng(8271))
  block(0,0,-7.4,5,45,30,0xb96f55,MILL)
  block(0,0,5,5.9,45.6,30.6,0xbe8373)
  for(const x of [-13,0,13]){
    block(x,0,5.9,8.8,10,25,iron,MILL)
    block(x,0,8.8,10.3,10.4,25.4,zinc,0,3,25.4)
  }
  for(const x of [-16,-10]){
    block(x,11,5.9,13,5,5,granite,LOUVRE)
    brickStack(x,11,13,12.6)
  }
  strip(0,-6.43,-19.32,22,.33,.83,{kind:-1,color:0xf4886b,ao:1.26})
  batch.pop()
}
