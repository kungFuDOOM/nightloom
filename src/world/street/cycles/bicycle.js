import {Vector3} from 'three'
import {frame,rear,front,drive,bars,thigh,pedal,radius,axle,crankX,crankY,throwR,sides,
  ink,iron,chrome,dark,reflective,enamel,leather} from './cut.js'
import {cargo} from './cargo.js'

const warm=0xffebac,red=0xff493d
function wheel(b,joint){
  // The spoke crossings and reflector turn on the same hub as the tread.
  const r=radius*1.011
  b.patch(joint,0xded7e2,[[-r,-r,0],[r,-r,0],[r,r,0],[-r,r,0]],'wheel',4)
  // Even in the distance the tyre has a tread. It remains visible end-on
  // while the spokes and painted rim narrow to a line.
  const profile=b.near?[
    [.3,-.011,0x8b7a78],[.314,-.015,0x685359],[.323,-.021,ink],[radius,0,ink],
    [.323,.021,ink],[.314,.015,0x685359],[.3,.011,0x8b7a78]
  ]:[[radius,-.024,ink],[radius,.024,ink]]
  const first=b.pos.length/3,n=b.near?28:14,m=profile.length,point=new Vector3(),normal=new Vector3()
  for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n,u=Math.cos(a),v=Math.sin(a)
    for(const [rad,z,c] of profile){
      normal.set(u*(rad-.32),v*(rad-.32),z).normalize()
      b.vertex(point.set(rad*u,rad*v,z),normal,c,joint,undefined,1,c===ink?7:4)
    }
    for(let j=0;j<m-1;j++){
      const l=first+i*m+j,p=first+(i+1)%n*m+j
      b.index.push(l,p,p+1,l,p+1,l+1)
    }
  }
  if(!b.near)return
  b.tube(joint,chrome,[0,0,-.068],[0,0,.068],.026,7,.024,5,true)
  b.tube(joint,iron,[0,0,-.019],[0,0,.019],.037,7,.037,4,true)
}

function mudguard(b,j,x,from,to){
  const at=(a,z)=>[x+.371*Math.cos(a),radius+.371*Math.sin(a),z]
  let start=at(from,-.031),back=at(from,.031)
  for(let i=1;i<=11;i++){
    const a=from+(to-from)*i/11,end=at(a,-.031),rim=at(a,.031)
    b.patch(j,i===11?leather:iron,[start,back,rim,end],null,4)
    const edge=(a,z)=>[x+.364*Math.cos(a),radius+.364*Math.sin(a),z]
    b.patch(j,chrome,[back,rim,edge(a,.031),edge(a-(to-from)/11,.031)],null,5)
    start=end;back=rim
  }
  for(const s of sides)b.tube(j,iron,[x,radius,.047*s],at(to-.21,.029*s),.006,3)
}

function fork(b,d){
  const rise=d.bar,reach=d.reach
  for(const s of sides){
    const p=[axle,radius,.053*s],q=[.415,.751,.039*s]
    b.tube(bars,enamel,p,q,.014,5,.022,3)
    if(b.near){
      b.tube(bars,chrome,p,[.513,.439,.049*s],.016,5,.017,5)
      b.tube(bars,chrome,[.446,.663,.042*s],[.429,.714,.04*s],.0234,5,.024,5)
      b.tube(bars,iron,q,[.412,.746,0],.025)
    }
  }
  b.tube(bars,iron,[.387,.873,0],[.354,rise,0],.017,5)
  b.tube(bars,chrome,[.35,rise,0],[.448,rise-.017,0],.018,5)
  b.tube(bars,chrome,[.441,rise-.017,-.123],[.441,rise-.017,.123],.014,6)
  for(const s of sides){
    b.tube(bars,chrome,[.441,rise-.017,s*.118],[reach,rise,s*.179],.014,5)
    b.tube(bars,leather,[reach,rise,s*.166],[reach,rise,s*.27],.021,6,.022,9,true)
    if(!b.near)continue
    b.tube(bars,iron,[reach,rise,s*.16],[reach+.061,rise-.034,s*.183],.011,4)
    b.tube(bars,chrome,[reach+.061,rise-.034,s*.183],[reach+.041,rise-.047,s*.256],.008,4)
    const cable=[[reach+.029,rise-.016,s*.157],[.492,rise-.078,s*.109],[.498,.837,s*.046],[.413,.766,.029*s]]
    for(let i=1;i<cable.length;i++)b.tube(bars,ink,cable[i-1],cable[i],.004,3)
  }
  if(!b.near)return
  b.oval(bars,0xe2ab56,.438,rise+.019,-.092,.034,.027,.034,6,5)
  b.tube(bars,ink,[.439,rise+.008,-.09],[.388,rise+.017,-.116],.009,4)
  if(!d.basket)mudguard(b,bars,axle,1.34,3.32)
}

function chain(b){
  b.tube(drive,iron,[0,0,.045],[0,0,.067],.097,12,.097,4,true)
  b.tube(drive,0xaca89e,[0,0,.066],[0,0,.07],.083,10,.084,4,true)
  b.tube(drive,ink,[0,0,.07],[0,0,.072],.064,8,.063,4,true)
  b.tube(drive,iron,[0,0,-.081],[0,0,.081],.022,5)
  b.tube(frame,iron,[-axle,radius,.047],[-axle,radius,.068],.056,8,.056,4,true)
  for(const s of sides){
    b.tube(frame,ink,[-axle-.015,radius+s*.056,.056],[crankX,crankY+s*.098,.056],.008,4)
    b.tube(drive,chrome,[0,0,s*.079],[s*throwR,0,s*.085],.018,5,.013,5,true)
    const p=s===1?pedal:thigh(s)+2
    b.box(p,ink,0,-.012,0,.09,.026,.102)
    b.box(p,0xf9a241,0,-.01,s*.052,.055,.012,.006,5)
  }
}

export function bicycle(b,d){
  wheel(b,rear);wheel(b,front)
  const bb=[crankX,crankY,0],seat=[-.225,.835,0]
  b.tube(frame,enamel,bb,seat,.022,6,.02,3)
  b.tube(frame,chrome,seat,[-.253,.947,0],.015,5)
  b.tube(frame,enamel,bb,[.432,.746,0],.026,6,.03,3)
  b.tube(frame,enamel,d.step?[-.12,.434,0]:[-.221,.797,0],[.394,.844,0],.019,5,.018,3)
  b.tube(frame,enamel,[.427,.729,0],[.387,.892,0],.032,6,.03,3)
  for(const s of sides){
    const drop=[-axle,radius,.047*s]
    b.tube(frame,enamel,drop,[-.212,.795,.025*s],.011,4,.014,3)
    b.tube(frame,iron,drop,[crankX,crankY,.036*s],.013,4,.012)
  }
  fork(b,d)
  cargo(b,d)
  const nose=d.basket ? .843 : .488,tail=d.rack ? -.852 : -.302,tailY=d.rack ? .753 : .884
  if(!b.near){
    b.box(bars,warm,nose,.85,0,.043,.061,.063,5,-2.45)
    b.box(frame,red,tail,tailY,0,.043,.061,.063,5,1.63)
    return
  }
  b.tube(frame,chrome,[.432,.724,0],[.424,.753,0],.034,6,.033,5)
  b.tube(frame,chrome,[.395,.861,0],[.385,.893,0],.033,6,.033,5)
  b.tube(frame,reflective,[.198,.542,0],[.26,.597,0],.03,6,.031,3)
  b.tube(frame,iron,[.222,.564,0],[.236,.576,0],.031,6,.032)
  b.tube(frame,chrome,[-.217,.8,0],[-.225,.846,0],.022,5,.023,5)
  b.loft(frame,leather,8,[
    [.918,-.247,.074,.048],[.955,-.226,.146,.089],[.987,-.232,.117,.079]
  ],{top:true,bottom:true,shape(p,i,u){if(u>0)p.z*=.51}})
  if(d.bottle){
    b.tube(frame,chrome,[.023,.45,.014],[-.056,.606,.014],.037,7,.032,5,true)
    b.tube(frame,ink,[-.054,.601,.014],[-.068,.63,.014],.031,6,.019,4,true)
    b.tube(frame,leather,[.007,.482,.015],[-.011,.517,.015],.04,6)
  }
  chain(b)
  if(d.step||d.rack)mudguard(b,frame,-axle,.73,3.19)
  b.tube(bars,ink,[nose-.081,.85,0],[nose,.85,0],.018,7,.044)
  b.tube(bars,chrome,[nose-.019,.85,0],[nose,.85,0],.043,8,.046,5)
  b.box(bars,warm,nose+.006,.85,0,.018,.05,.056,5,-2.45)
  b.box(frame,ink,tail+.017,tailY,0,.059,.059,.078)
  b.box(frame,red,tail-.015,tailY+.003,0,.015,.044,.062,5,1.63)
}
