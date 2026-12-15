import {rng} from '../../batch.js'
import {deck,edge,gold,iron,line,paint,salt,sides,tar} from './shop.js'

const vermilion=paint(0xef512d), rubber=iron(0x251f35), leather=paint(0x783933)

function wheel(n,x) {
  const ring=(i,r,z)=>[x+r*Math.cos(i*Math.PI/10),.342+r*Math.sin(i*Math.PI/10),z]
  for(let i=0;i<20;i++) {
    n.quad(ring(i,.34,-.024),ring(i+1,.34,-.024),ring(i+1,.34,.024),ring(i,.34,.024),rubber)
    for(const s of sides) {
      const z=.024*s
      n.quad(ring(i,.34,z),ring(i+1,.34,z),ring(i+1,.298,z),ring(i,.298,z),rubber)
      n.quad(ring(i,.298,z),ring(i+1,.298,z),ring(i+1,.282,z),ring(i,.282,z),edge)
    }
    n.tri([x,.342,.02*(i%2?1:-1)],ring(i,.292,0),ring(i+.094,.292,0),edge)
  }
  n.rod([x,.342,-.083],[x,.342,.083],.039,gold,6)
  n.quad([x-.106,.005,-.027],[x-.09,.005,.042],[x+.103,.005,.026],[x+.093,.005,-.026],tar)
}

// A delivery bike between the rail and the lamp. A box of late marigolds
// rides on the carrier, with the rear wheel chained through the post.
export function bicycle(n) {
  const random=rng(513)
  n.push(-65.64,deck,-134.36)
  const drive=[-.071,.303,0], seat=[-.215,.867,0], head=[.39,.85,0]
  const tube=(a,b,r=.025,c=vermilion)=>line(n,a,b,r,c)
  for(const x of [-.54,.54])wheel(n,x)
  tube(drive,seat,.034)
  tube(drive,[.421,.709,0],.039)
  tube(seat,head,.028)
  tube([.421,.709,0],[.349,1.021,0],.031,salt)
  tube(seat,[-.239,.996,0],.021,edge)
  n.sphere(-.224,1.003,0,.156,.05,.101,leather,7,3)
  for(const s of sides) {
    const rear=[-.54,.342,s*.061]
    tube(rear,seat,.016)
    tube(rear,drive,.014,tar)
    tube([.54,.342,s*.059],[.419,.73,0],.021)
    tube([.349,1.021,0],[.303,1.062,s*.174],.019,edge)
    tube([.303,1.062,s*.174],[.201,1.067,s*.192],.026,leather)
    tube(rear,[-.657,.727,.081*s],.014,edge)
    tube(drive,[-.071+.125*s,.303+.1*s,.083*s],.018,edge)
    n.box(-.071+.125*s,.303+.1*s,.119*s,.081,.029,.093,tar)
  }
  n.rod([-.071,.303,.038],[-.071,.303,.063],.104,tar,10)
  n.rod([-.071,.303,.063],[-.071,.303,.067],.081,edge,10)
  n.rod([.398,.918,0],[.49,.918,0],.059,tar,7,.047)
  n.rod([.49,.918,0],[.51,.918,0],.047,salt,7,.041)
  n.box(-.574,.729,0,.458,.037,.267,tar)
  n.box(-.587,.827,0,.361,.194,.251,leather)
  for(const y of [.768,.855,.929])n.box(-.587,y,0,.381,.043,.274,gold)
  for(let i=0;i<12;i++) {
    const x=-.743+random()*.321,z=(random()-.5)*.231
    const tip=[x+random()*.064-.032,.979+random()*.158,z]
    n.tri([x-.053,.913,0],[x+.017,.923,z],tip,0x4f8861)
    const hue=[0xff8544,0xffce56,0xe64a31][i%3]
    n.sphere(...tip,.053,.041,.052,hue,5,3)
    n.tri([x-.097,tip[1]-.013,z+.032],[x-.061,.926,z*.58],tip,0x72a06a)
    n.tri([x+.091,tip[1]+.021,z-.046],[x+.031,.939,z*.6],tip,0x59915d)
  }
  const lock=[[-.4,.63,-.083],[-.172,.49,-.045],[-.162,.487,.224],
    [-.378,.476,.447],[-.567,.561,.19],[-.4,.63,-.083]]
  for(let i=1;i<lock.length;i++)tube(lock[i-1],lock[i],.019,tar)
  n.box(-.172,.49,.102,.054,.083,.093,gold)
  // Leaves lodged against the plinth and blown across the first brick courses.
  for(let i=0;i<67;i++) {
    const x=random()*4.32-2.58,z=random()**3*1.19-.19
    const r=.045+random()*.064,theta=random()*Math.PI*2
    const dx=Math.cos(theta)*r,dz=Math.sin(theta)*r
    const a=[x-dx,.009,z-dz],b=[x+dx,.023,z+dz]
    n.tri(a,b,[x-dz*.72,.028,z+dx*.72],i%3?0xd8692e:0xb74927)
    n.tri(a,b,[x+dz*.69,.017,z-dx*.69],i%3?0xe99237:0xd96438)
  }
  n.pop()
}
