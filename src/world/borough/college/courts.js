import { bronze, copper, gilt, iron, pad, ribbon, shade, sill, stone } from './masonry.js'
import { vault } from './arcade.js'
import { bed, bench, rose } from './gardens.js'
import { easel, sculpture, table } from './arts.js'

const y=-19.06
const halfTurn=Math.PI, quarterTurn=Math.PI*.5
const paver={kind:'stone',color:0xaf8471}

// A coffered passage through the old school to the tennis club. It supports
// a classroom wing above the open centre, with two brick gatehouses below.
function passage(p,x,z,depth,top,r) {
  const n=12
  const at=(t,q,off=0)=>[(r+off)*Math.cos(t),top-r+(r+off)*Math.sin(t),q]
  p.solid(x,top-.2,z,2*r,.42,depth)
  for (const sign of [-1,1]) p.solid(x+sign*r*.895,top-.768,z,.21*r,1.53,depth)
  p.draw(Infinity,b=>{
    b.push(x,0,z)
    const d=depth*.5
    for (let i=0;i<n;i++) {
      const a=i*Math.PI/n,c=(i+1)*Math.PI/n
      b.quad(at(a,-d),at(c,-d),at(c,d),at(a,d),shade)
      for (const q of [-d,d]) b.quad(at(a,q),at(c,q),[Math.cos(c)*r,top,q],[Math.cos(a)*r,top,q],stone)
    }
    b.pop()
  })
  p.draw(110,b=>{
    b.push(x,0,z)
    const d=depth*.5
    for (let i=0;i<n;i++) {
      const a=i*Math.PI/n,c=(i+1)*Math.PI/n
      for (const t of [-d-.13,d+.13]) b.quad(at(a,t,-.06),at(c,t,-.06),at(c,t,.56),at(a,t,.56),i%2?sill:stone)
      for (let j=0;j<=4;j++) {
        const q=d*(j/2-1)
        b.quad(at(a,q-.12,-.045),at(c,q-.12,-.045),at(c,q+.12,-.045),at(a,q+.12,-.045),bronze)
      }
    }
    for (const sign of [-1,1]) {
      b.box(sign*r,top-r,0,.51,.45,depth+.74,sill)
      b.box(sign*r,top-r-.31,0,.33,.19,depth+.54,bronze)
      b.box(0,top-.05,sign*d,.71,1.36,.77,sill)
      b.box(0,top-.05,sign*(d+.37),.45,.73,.142,copper)
    }
    for (const q of [-d*.5,0,d*.5]) {
      b.box(0,top-.24,q,.075,.53,.089,bronze)
      b.box(0,top-.52,q,.66,.19,.71,iron)
      b.box(0,top-.87,q,.47,.56,.47,ribbon)
      b.box(0,top-1.19,q,.51,.13,.53,bronze)
    }
    b.pop()
  })
  p.draw(57,b=>{
    const d=depth*.5
    b.push(x,0,z)
    for (let i=0;i<=n;i++) {
      const a=i*Math.PI/n
      b.quad(at(a-.014,-d,-.03),at(a+.014,-d,-.03),at(a+.014,d,-.03),at(a-.014,d,-.03),gilt)
    }
    for (const sign of [-1,1]) {
      for (const q of [-d*.5,0,d*.5]) for (const h of [-1,1]) {
        b.box(sign*.23,top-.864,q+h*.23,.046,.61,.049,iron)
      }
    }
    b.pop()
  })
}

function gate(p) {
  const plain={kind:'brick',roof:false,mural:false}
  const top=-10.99
  for (const x of [20.95,35.35]) p.mass(x-3.65,1.5,x+3.65,18,top,'arc',0x99514b,{...plain,ledge:false})
  const lock=p.mass(17.3,1.5,39,18,22.2,'arc',0xa35149,{...plain,base:top})
  passage(p,28.15,9.75,16.5,top,3.55)
  vault(p,lock,6.8)
}

export function courts(p) {
  const id=p.k*100+p.n
  if (id===708) {
    rose(p,28,25.5,3.82)
    p.draw(114,b=>{
      for (const sign of [-1,1]) {
        pad(b,28+4.34*sign,y+.023,27,.54,53.4,paver)
        pad(b,28+4.02*sign,y+.026,27,.091,53.4,bronze)
        for (const q of [4,15.8,35,50]) {
          pad(b,28+6.11*sign,y+.03,q,3.64,.39,shade)
          pad(b,28+6.11*sign,y+.03,q+.27,3.64,.074,stone)
        }
      }
    })
    for (const sign of [-1,1]) {
      const x=28+5.35*sign
      bed(p,x,10.4,6.1,true,sign<0?5.32:6.25,1)
      bed(p,x,39.6,5.15,true,0,sign<0?3:0)
      bench(p,x,20.3,-sign*quarterTurn,sign>0)
      bench(p,x,31.9,-sign*quarterTurn,false,y,sign>0)
    }
    easel(p,33.4,y,46.9,.57,2)
  } else if (id===609) {
    // An outdoor drawing class. The second easel has swivelled to study
    // the sycamore, leaving the other facing the casting.
    p.draw(118,b=>{
      for (const q of [21.9,32.1]) {
        pad(b,16.5,y+.024,q,32.84,.33,paver)
        pad(b,16.5,y+.028,q+.23,32.84,.086,bronze)
      }
    })
    rose(p,18.5,27.1,3.28)
    sculpture(p,18.5,27.1)
    bed(p,7.4,20.7,6.8,false,5.5,0)
    bed(p,8.5,33.6,5.1,false,4.75,3)
    bed(p,25.4,20.2,7.2,false,0,2)
    bench(p,16.1,20.3,0,true)
    bench(p,16.1,34,halfTurn)
    easel(p,11.2,y,26.2,-1.68,1)
    easel(p,11.6,y,28,2.83,2)
    table(p,11.9,y,31.2,-.12,true)
  } else if (id===612) {
    bed(p,50.4,8.3,5.4,true,6.91,1)
    bench(p,50,15.6,-quarterTurn,true)
    bed(p,34.6,28.7,7,false,0,2)
    bed(p,14.7,25.4,5.9,false,0,3)
    bench(p,7.3,25.3)
  } else if (id===613) {
    bed(p,21.4,26.7,8,true,5,1)
    bed(p,34.9,26.7,8,true,5,0)
    bench(p,23.5,26.7,quarterTurn)
    bench(p,32.8,26.7,-quarterTurn,true)
    gate(p)
  } else if (id===615) {
    bed(p,21,27.3,4.4,true,4.7,3)
    bench(p,25.6,31.25,halfTurn,true)
    table(p,29.1,y,24.8,.073)
    easel(p,26.8,y,25.3,1.54,2)
  }
}
