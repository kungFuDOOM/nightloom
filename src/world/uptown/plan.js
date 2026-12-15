// Corners measured from the lower X, lower Z corner of a block.
// Each parcel has a street wall height, then optional setbacks. Their
// extents vary independently: a rear court one street, a terrace the next.
const districts = {
  docks: [0x934a43,0x734654,0xac6954,0x765469,0xba8a60,0x695263,0x955944,0x7e666b],
  opera: [0xc8a48a,0x8a626b,0xc19073,0x596d74,0xac9390,0x735565,0x9e8277,0x617f81],
  parade: [0xa45453,0xe0ab78,0x8d4756,0x966571,0xcd7e63,0xba6b4b,0xb88f7f,0xab7f62],
  exchange: [0x436576,0x86819a,0x966e6b,0x4a5568,0xab8a84,0x4e7780,0x607488,0xada6a3],
  park: [0xab886d,0x568182,0xa79086,0x976356,0x97505a,0xc99c7a,0x8a7476,0xcead92]
}
const side = [
  ['+z',0,1,0], ['-z',0,-1,Math.PI],
  ['+x',1,0,Math.PI/2], ['-x',-1,0,-Math.PI/2]
]

function plan(out,k,n) {
  const district = n<4 ? (k<0?'docks':'park') : k<=-2?'opera':k>=2?'exchange':'parade'
  const palette = districts[district]
  const x0 = 82*k-16, z0 = n===-1 ? -110 : 74*n-29
  const depth = n===-1 ? 55 : 54
  let serial = (k+7)*65111+(n+3)*157291
  return (type,tone,l,a,r,c,first,...terraces)=>{
    const key=serial+7057
    let base = -19.28, lower
    for (const step of [first,...terraces]) {
      const [top,left=0,near=0,right=0,far=0,next,paint] = Array.isArray(step) ? step : [step]
      if(next)type=next
      if(paint!=null)tone=paint
      l+=left; r-=right; a+=near; c-=far
      const w=r-l, d=c-a, x=x0+(r+l)*.5, z=z0+(c+a)*.5, ground=base< -19
      const lot={k,n,district,x,z,w,d,top,base,type,key,seed:serial+=7057,ground,
        color:palette[tone],free:step===(terraces.at(-1)??first),low:false}
      // The central tower has its own sculpted upper storeys.
      if (k===1 && n===4) lot.free=false
      lot.faces=side.map(([dir,nx,nz,yaw],i)=>({
        r:lot,x:x+nx*w*.5,z:z+nz*d*.5,nx,nz,dir,yaw,width:nx?d:w,seed:lot.seed+i*14431,
        street:ground && (nx>0?r===56:nx<0?!l:nz>0?c===depth:!a)
      }))
      if(lower)lower.upper=lot
      lower=lot
      out.push(lot)
      base=top
    }
  }
}

function docks(out) {
  // Wool stores flank the old approach. A clear diagonal separates the
  // bridge's masonry, its ironwork and the crowded buildings along the El.
  let p=plan(out,-4,-1)
  p('mill',2,0,0,29,24,32)
  p('suite',5,29,0,56,23,52)
  p('home',6,0,29,17,55,24)
  p('home',4,17,29,31,55,19)
  p('mill',0,31,29,56,55,43)
  p=plan(out,-3,-1)
  p('mill',4,0,0,32,26,44)
  p('mill',7,36,0,56,26,25)
  p('home',2,0,31,16,55,17)
  p('mill',1,16,31,31,55,33)
  p=plan(out,-4,0)
  p('mill',1,0,0,31,54,25,[66,3,5,2,11])
  p('home',6,36,0,56,26,38)
  p=plan(out,-3,0)
  p('mill',4,39,36,56,54,26)
  p=plan(out,-4,1)
  p('mill',2,41,41,56,54,33)
  p=plan(out,-3,1)
  p('mill',6,0,0,22,20,49)
  p('mill',3,26,0,56,24,66)
  p('home',4,0,28,16,54,27)
  p('mill',0,20,28,56,54,34,[76,8,3,1,3,'deco'])
  p=plan(out,-4,2)
  p('mill',0,9,0,32,27,38)
  p('mill',4,32,0,56,28,21)
  p('mill',7,0,32,56,54,33,[88,10,3,14,2,'office',5])
  p=plan(out,-3,2)
  p('office',3,0,0,33,54,32,[87,2,4,4,3],[116,4,6,3,3,'deco',4])
  p('mill',2,37,0,56,32,54)
  p('home',1,37,36,56,54,24)
  p=plan(out,-4,3)
  p('mill',5,0,0,38,25,43)
  p('mill',6,38,0,56,25,54)
  p('suite',2,0,29,25,54,71)
  p('home',4,25,29,41,54,32)
  p('home',1,41,29,56,54,40)
  p=plan(out,-3,3)
  p('deco',2,0,0,34,33,64,[99,4,3,3,5])
  p('home',4,38,0,56,33,38)
  p('mill',0,0,37,56,54,29)
}

function park(out) {
  // Green cornices along the waterfront, pale residential slabs behind.
  let p=plan(out,3,-1)
  p('home',3,0,0,16,24,18)
  p('mill',0,16,0,38,24,36)
  p('home',4,38,0,56,24,28)
  p('suite',5,0,30,31,55,63)
  p('mill',2,31,30,56,55,41)
  p=plan(out,4,-1)
  p('suite',5,0,0,24,25,35)
  p('deco',7,28,0,56,55,31,[85,3,11,2,13])
  p('home',6,0,30,24,55,28)
  p=plan(out,3,0)
  p('suite',3,0,0,25,28,31)
  p('mill',4,0,32,25,54,58)
  p('deco',5,29,0,56,54,23,[91,4,3,2,16],[109,4,6,4,4,'office',1])
  p=plan(out,4,0)
  p('mill',6,0,0,36,22,46)
  p('home',3,36,0,56,22,36)
  p('suite',7,0,28,56,54,54,[83,7,3,4,3])
  p=plan(out,3,1)
  p('deco',0,0,0,56,31,42,[96,6,5,16,3],[138,6,4,5,4,'deco',7])
  p('home',4,0,36,15,54,29)
  p('home',6,15,36,34,54,47)
  p('home',5,34,36,56,54,38)
  p=plan(out,4,1)
  p('suite',2,0,0,24,54,61,[98,2,8,3,4])
  p('deco',7,29,0,56,24,82)
  p('home',3,29,28,56,54,42)
  p=plan(out,3,2)
  p('home',1,0,0,19,25,54)
  p('suite',5,0,30,19,54,39)
  p('office',1,23,0,56,54,27,[104,2,5,3,6],[126,3,13,5,1])
  p=plan(out,4,2)
  p('suite',7,0,0,29,25,78)
  p('home',4,0,29,29,54,43)
  p('deco',2,34,0,56,54,64,[91,2,2,1,26])
  p=plan(out,3,3)
  p('glass',1,0,0,56,54,26,[51,5,4,2,2,'office',7],[186,11,3,3,6,'glass',1],[224,7,10,2,5])
  p=plan(out,4,3)
  p('office',6,0,0,31,54,76,[129,1,11,4,3,'deco',0])
  p('suite',2,35,0,56,31,41)
  p('home',3,35,35,56,54,32)
}

function opera(out) {
  // Masonry banks, old rehearsal rooms, deep lots with asymmetrical
  // stage houses. The largest concert hall occupies the whole block at -2,5.
  let p=plan(out,-4,4)
  p('suite',6,0,0,25,22,50)
  p('mill',1,0,27,25,54,36)
  p('deco',3,29,0,56,54,57,[117,3,11,3,4])
  p=plan(out,-3,4)
  p('deco',0,0,0,56,54,31,[59,2,4,7,2],[111,14,8,2,10],[155,3,2,6,4,'deco',2])
  p=plan(out,-2,4)
  p('suite',5,0,0,26,26,58)
  p('home',2,30,0,56,26,49)
  p('deco',4,0,30,56,54,31,[134,5,1,18,3])
  p=plan(out,-4,5)
  p('office',3,0,0,56,28,44,[105,21,4,4,3])
  p('home',2,0,33,17,54,42)
  p('home',1,17,33,36,54,35)
  p('suite',0,36,33,56,54,62)
  p=plan(out,-3,5)
  p('deco',2,0,0,34,54,50,[99,3,14,3,7],[124,4,3,4,6])
  p('suite',4,39,0,56,28,56)
  p('mill',5,39,32,56,54,34)
  p=plan(out,-4,6)
  p('home',1,0,0,21,31,44)
  p('home',2,0,35,21,54,63)
  p('deco',6,25,0,56,54,87,[109,3,5,3,24,'suite',7])
  p=plan(out,-3,6)
  p('office',3,0,0,56,54,23,[64,11,2,4,3,'deco',0],[137,8,10,3,8],[164,4,4,5,4])
  p=plan(out,-2,6)
  p('deco',6,0,0,56,26,54,[102,4,3,21,3])
  p('suite',7,0,31,23,54,67)
  p('suite',2,27,31,56,54,81)
  p=plan(out,-4,7)
  p('home',6,0,0,15,24,35)
  p('suite',0,15,0,36,24,62)
  p('home',5,36,0,56,24,42)
  p('mill',1,0,28,28,54,44)
  p('office',3,28,28,56,54,70)
  p=plan(out,-3,7)
  p('deco',4,0,0,23,54,33,[92,1,3,4,16])
  p('home',2,27,0,56,23,52)
  p('suite',6,27,29,56,54,67)
  p=plan(out,-2,7)
  p('office',7,0,0,56,29,76,[132,16,4,5,3])
  p('mill',5,0,33,36,54,31)
  p('suite',4,36,33,56,54,49)
}

function parade(out) {
  // Hotel row. Taller wings face the avenues, lower dance halls and
  // painted corner houses keep the theatre marquees in the evening light.
  let p=plan(out,-1,4)
  p('suite',3,0,0,32,54,52,[183,3,7,3,7],[231,4,5,2,13,'deco',1])
  p('home',5,36,0,56,21,32)
  p('deco',6,36,25,56,54,58)
  p=plan(out,0,4)
  p('mill',2,0,0,33,24,36)
  p('home',4,33,0,56,24,63)
  p('deco',1,0,29,56,54,41,[116,5,1,23,3])
  p=plan(out,1,4)
  p('deco',5,0,0,56,54,34)
  p=plan(out,-1,5)
  p('deco',2,0,0,56,25,78,[184,6,5,16,3])
  p('home',6,0,30,16,54,31)
  p('home',0,16,30,33,54,40)
  p('suite',3,33,30,56,54,76)
  p=plan(out,0,5)
  p('office',3,0,0,56,54,30,[69,4,3,5,5,'suite',4],[146,7,5,3,4,'deco',0],[293,4,5,2,5],[347,3,3,4,3],[372,4,3,5,4,'deco',1])
  p=plan(out,1,5)
  p('home',6,0,0,19,29,54)
  p('home',5,0,33,19,54,30)
  p('suite',0,24,0,56,54,68,[133,2,3,4,3],[239,4,6,3,3])
  p=plan(out,-1,6)
  p('deco',6,0,0,23,54,85,[158,2,17,2,8])
  p('mill',2,28,0,56,24,55)
  p('suite',1,28,28,56,54,81)
  p=plan(out,0,6)
  p('home',5,0,0,18,30,42)
  p('home',6,0,34,18,54,56)
  p('suite',7,22,0,56,54,51,[144,4,3,2,8],[221,0,0,7,11])
  p=plan(out,1,6)
  p('office',3,0,0,56,54,43,[115,3,4,14,9],[174,5,4,5,6,'glass',6],[281,2,5,3,2])
  p=plan(out,-1,7)
  p('home',0,0,0,24,28,53)
  p('home',7,0,32,24,54,42)
  p('deco',4,29,0,56,54,68,[97,2,16,5,4])
  p=plan(out,0,7)
  p('suite',2,0,0,35,24,60)
  p('home',6,35,0,56,24,33)
  p('mill',0,0,28,22,54,38)
  p('deco',1,22,28,56,54,82,[146,3,3,5,4])
  p=plan(out,1,7)
  p('deco',7,0,0,56,27,61,[158,2,4,20,4,'office',1])
  p('home',5,0,31,21,54,39)
  p('mill',3,21,31,56,54,47)
}

function exchange(out) {
  let p=plan(out,2,4)
  p('suite',2,0,0,19,25,34)
  p('suite',4,0,30,19,54,67)
  p('glass',0,24,0,56,54,104,[261,3,3,2,8],[276,7,5,2,6,'office',7])
  p=plan(out,3,4)
  p('office',7,0,0,56,54,47,[154,5,8,4,4,'glass',5],[247,17,2,2,4])
  p=plan(out,4,4)
  p('office',4,0,0,26,25,71)
  p('office',3,0,29,26,54,52)
  p('deco',1,31,0,56,54,91,[117,2,4,3,27,'glass',6])
  p=plan(out,2,5)
  p('glass',3,0,0,56,28,67,[198,5,3,10,3],[259,4,2,7,2])
  p('suite',4,0,33,29,54,59)
  p('home',2,29,33,56,54,39)
  p=plan(out,4,5)
  p('office',0,0,0,56,54,37,[108,3,3,8,8],[168,14,11,3,5,'glass',5])
  p=plan(out,2,6)
  p('office',6,0,0,56,54,37,[117,7,6,4,3],[236,5,4,5,5,'glass',3],[309,9,2,1,4])
  p=plan(out,3,6)
  p('suite',7,0,0,23,54,68)
  p('mill',2,27,0,56,21,51)
  p('glass',1,27,25,56,54,93,[188,3,4,2,2])
  p=plan(out,4,6)
  p('office',3,0,0,56,26,109)
  p('home',6,0,31,18,54,46)
  p('deco',4,18,31,37,54,74)
  p('home',2,37,31,56,54,51)
  p=plan(out,2,7)
  p('deco',2,0,0,27,24,46)
  p('glass',6,31,0,56,24,85)
  p('suite',1,0,29,56,54,63,[164,24,3,3,1])
  p=plan(out,3,7)
  p('office',5,0,0,56,54,42,[79,2,8,4,6],[141,3,3,19,2,'glass',0])
  p=plan(out,4,7)
  p('suite',7,0,0,24,21,54)
  p('office',3,0,25,24,54,77)
  p('home',6,29,0,56,26,44)
  p('mill',4,29,30,56,54,35)
}

export function lots() {
  const list=[]
  docks(list)
  park(list)
  opera(list)
  parade(list)
  exchange(list)
  return list
}

// Bridges for the parcel depot, garment exchange and hotel across the
// avenue. The highest crossing is open to the sky.
export const passages = [
  {x:-244,z:183,w:5.3,d:20,base:17.5,top:22.35},
  {x:296.5,z:212,w:31,d:5.8,base:54.5,top:60},
  {x:53.5,z:432,w:31,d:5.5,base:79,top:85},
  {x:227,z:289,w:50,d:5,base:199.52,top:201,open:true}
]
