import { turn, pi, place, plate, guest, walk, pair, pave, lawn, path, flowers, flat, stone, metal, lamp } from './ground.js'
import { grove } from './grove.js'
import { bench, beacon, entry, table } from './street.js'
import { basin, compass, clock, pierLight, outbound } from './landmarks.js'

const diagonal=pi/4

// The bridge stair terminates on the line x+z=101 at (37,64).
// Continue its axis in stone to the multicoloured tile seal.
export function court(p) {
  pave(p,0xb39188)
  clock(p)
  path(p,63,38,58,12.8,diagonal,0xcba686)
  compass(p,74,27,diagonal,11.65)
  for(const s of [-1,1])pierLight(p,83+s*7.14,18+s*7.14,-diagonal)
  place(p,96,63,38,diagonal,b=>{
    // Inlaid brass stars point along the walk toward the seal.
    for(const s of [-1,1]){
      flat(b,-12,.058,5.44*s,33.8,.048,metal(0xaf805c))
      for(let i=0;i<6;i++){
        b.push(i*5.74-26.1,0,s*5.438)
        for(let j=0;j<4;j++){
          b.push(0,0,0,j*turn)
          b.tri([-.193,.063,0],[0,.063,j%2?1.18:.491],[.193,.063,0],stone(0x5b5053))
          b.tri([-.093,.068,0],[0,.068,j%2?.97:.357],[.093,.068,0],metal(0xe6b776))
          b.pop()
        }
        flat(b,0,.073,0,.114,.114,lamp)
        b.pop()
      }
    }
  })
  basin(p,19,37,23,6,diagonal)
  plate(p,190,47,71.905,0,b=>flat(b,0,.026,0,94,.19,stone(0x9d7262),'flags'))

  lawn(p,5.14,42.5,6.5,18)
  lawn(p,46,24.6,12.9,9.7)
  lawn(p,64.5,7.8,16,9.2)
  lawn(p,86,64.75,10,9.5)
  grove(p,[
    [5.4,37,11.7,1],[4.71,46.9,14.2,2],
    [43.3,24.1,12.65,3],[49.9,23.42,14.1,1],
    [60,6.8,15.1,2],[68,8.4,12.2,2],
    [83.1,66.2,10.21,3],[89.3,62.7,14.36,1]
  ])

  flowers(p,13.75,29.7,11,1.46)
  flowers(p,46.1,30.31,12.8,1.1)
  flowers(p,86,58.83,10,1.35)
  for(const [x,z] of [[32.2,26.9],[51,32.54],[58.11,15],[88.56,32.7],[81.94,57.63],[11.26,51.28]])
    beacon(p,x,z,diagonal,false,x===51||x===88.56)
  bench(p,33.88,30.5,diagonal+pi,1)
  bench(p,16.54,46.21,diagonal+pi)
  bench(p,43.4,31.68,0,2)
  bench(p,68.7,13.29,0,1)
  bench(p,86.4,57.3,pi)
  pair(p,19.64,26.12,1.04)
  pair(p,27.23,38.03,.65)
  guest(p,14.46,48.38,diagonal+pi)
  walk(p,[[62,32],[62,21],[73,15.2],[83,18.8],[86,26],[83,35],[70,36.3]],4)
  walk(p,[[38.4,18.1],[55,18.1],[55,34.2],[38.4,34.2]],3)
}

// The closed road and both riverside blocks share one paving elevation.
// The low fan of inlaid bronze lines picks up the steps of the great stair.
export function exchange(p) {
  pave(p,0xb39188,24)
  const hotel=p.mass(62,1,94,43,5.6,'arc',0xb98f81,{cut:5.6,mural:false,shop:false,accent:0xab7149})
  p.mass(64.2,2.7,92.6,40.7,25.8,'deco',0xc29882,{base:5.6,cut:4.6,mural:false})
  p.mass(66,3.7,91,31,55.8,'deco',0xcba48f,{base:25.8,cut:3.25,mural:false})
  p.mass(68.9,6.7,88.1,28,61.42,'deco',0xcba48f,{base:55.8,cut:3.55,mural:false})
  const inn=p.mass(43,43,94,72,1.4,'mill',0x935d53,{mural:false,accent:0x588a85})
  p.mass(46,47,70,70,16,'suite',0xc28c79,{base:1.4,cut:2.7})
  p.mass(77,44,93,71,12,'mill',0xac6650,{base:1.4})
  entry(p,hotel,62,22,-turn,'hotel')
  entry(p,inn,52.23,43,pi,'pier')
  path(p,28,19,65.75,6,diagonal)
  path(p,36,40,24,4.6,diagonal+turn)
  outbound(p,31,31,diagonal)

  lawn(p,8.34,58.52,11.6,21.8)
  lawn(p,29.4,63.17,20.5,12.47)
  lawn(p,53.9,9.39,9.52,11.2)
  grove(p,[
    [6.9,52.39,15.61,2],[10.79,59.19,14.61,1],[5.12,64.43,17,3],
    [22.1,62.7,12.45,4],[29.6,60.9,11.8,4],[35.84,64.92,15.5,2],
    [52.36,6.4,12.46,4],[55.3,11.15,14,1]
  ])
  flowers(p,18.1,41.65,8.2,1.25,diagonal)
  flowers(p,40.56,13.57,7.5,1.2,diagonal)
  flowers(p,60.42,31.81,10,1.24,turn)
  flowers(p,29.43,55.59,19.72,1.52)
  for(const [u,v] of [[8,45],[22,31],[36,17],[50,3]])beacon(p,u,v,diagonal,false,u===22)
  beacon(p,40,42,0,true,true)
  beacon(p,18.15,55.17,turn,true)
  bench(p,26.46,38,diagonal+pi,1)
  bench(p,38,26.46,diagonal+pi,2)
  bench(p,14.94,51,turn)
  bench(p,23.27,54,pi,1)
  bench(p,32.8,54,pi)
  for(const [x,z,c,a] of [[45,37.7,0x923543,.48],[50,34,0x973946,-.12],[56,37.42,0x45686c,.11],[56,31,0x933654,-.29]])
    table(p,x,z,a,c,x===45)
  pair(p,34,35,1.19)
  pair(p,53.7,23.5,-.72)
  walk(p,[[20.4,34.8],[30,23.7],[39.8,20.2],[45,23.9],[41,30.8],[37.67,38.4],[29,43],[25.5,42.1]],3)
}
