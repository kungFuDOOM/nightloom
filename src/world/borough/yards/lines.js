import {rng} from '../../batch.js'
import {both,far,grade,middle,near,ink,steel,pick} from './ink.js'

// Crossed strips keep a fine dark line against the sky even seen from above.
function cable(b,at,width) {
  let p=at(0)
  for (let i=1;i<=8;i++) {
    const q=at(i/8)
    b.quad(p,q,[q[0],q[1]-width,q[2]],[p[0],p[1]-width,p[2]],ink)
    b.quad(p,q,[q[0],q[1],q[2]+width],[p[0],p[1],p[2]+width],ink)
    p=q
  }
}

function pendant(b,pass,at,color,drop) {
  const [x,y,z]=at(.5)
  b.push(x,y-drop,z)
  if (pass===far) {
    if (drop) b.rod([0,0,0],[0,drop,0],.03,ink,5,.03,false)
    b.rod([0,-.32,0],[0,-.16,0],.265,{kind:'iron',color},8,.071,false)
    b.rod([0,-.4,0],[0,-.29,0],.057,{color:0xffcf7c,glow:1.74},6,.116)
  } else if (pass===middle) {
    b.rod([0,-.195,0],[0,.026,0],.048,ink,5,.042,false)
    b.rod([0,-.326,0],[0,-.297,0],.277,steel,8,.269,false)
  } else {
    for (const s of both) {
      b.beam([s*.18,drop+.012,0],[0,drop-.142,0],.018,.018,steel)
      if (drop) b.beam([s*.134,-.31,0],[s*.059,-.43,0],.011,.011,ink)
    }
    if (drop) {
      b.rod([0,-.431,0],[0,-.41,0],.075,steel,8,.076,false)
      b.rod([0,drop-.18,0],[0,drop+.047,0],.046,steel,6,.06)
      b.rod([0,.017,0],[0,.072,0],.048,steel,6)
    }
    b.rod([0,-.315,0],[0,-.275,0],.232,{color:0xffab62,glow:-1.13},8,.052,false)
  }
  b.pop()
}

// Short reflections in the seams of the paving beneath a warm pendant.
function sheen(b,gap,r) {
  const film={kind:'glass',color:0x795b55,ao:.81,glow:-.24}
  const glint={kind:'glass',color:0xffb765,glow:-.45}
  for (let i=0;i<4;i++) {
    const x=gap*.5-.39+r()*.5, z=i*.252-.417
    const length=.12+.485*r(), d=.074+.082*r()
    b.quad([x-length*.33,.014,z],[x+.11,.014,z+d],[x+length,.014,z+.044],
      [x+length*.6,.014,z-.036],film)
    b.tri([x-.019,.026,z+.032],[x+length*.43,.026,z+.011],[x+length*.16,.026,z+.05],glint)
    if (i===1 || i===2) b.tri([x-.079,.024,z+.066],[x,.024,z+.085],[x+.056,.024,z+.057],film)
  }
}

function pair(b,pass,at,red) {
  const [x,y,z]=at(.5)
  const sole=0xf7ddbc
  const profile=[[-.061,.01],[-.017,-.269],[.015,-.287],[.041,-.262],
    [.027,-.17],[.07,-.083],[.081,-.014],[.034,.023]]
  for (const s of both) {
    const h=s>0?.49:.372
    b.push(x+s*.098,y-h,z+s*.051,.17+s*.46)
    if (pass===middle) {
      b.beam([-s*.068,h,-s*.055],[.027,-.024,0],.012,.012,0xe9c99c)
      for (let i=0;i<profile.length;i++) {
        const [u,v]=profile[i],[p,q]=profile[(i+1)%profile.length]
        b.quad([u,v,.047],[p,q,.047],[p,q,-.047],[u,v,-.047],i===7?ink:i<3?sole:red)
        for (const side of both) {
          const d=side*.047
          b.tri([u,v,d],[p,q,d],[.007,-.131,d],red)
        }
      }
      b.beam([-.076,.011,0],[-.029,-.275,0],.031,.111,sole,[0,0,1])
    } else if (pass!==far) {
      for (let i=0;i<4;i++) b.box(.055-i*.009,-.078-i*.021,0,.037,.009,.103,sole)
      for (const side of both) {
        const d=side*.053
        b.tri([-.017,-.237,d],[.04,-.251,d],[0,-.289,d],sole)
        b.quad([-.048,-.044,d],[.071,-.046,d],[.073,-.063,d],[-.045,-.056,d],ink)
      }
    }
    b.pop()
  }
}

// Shirts dry outside the flats, small relief prints outside the art school.
// The two sides of each fold catch the light independently. A wind off the
// river lifts one corner and pushes the wash in a consistent direction.
function laundry(b,pass,line,site,random,prints) {
  const {gap,yaw}=site, breeze=Math.sin(yaw)+.35*Math.cos(yaw)
  const tones=[0xe5be99,0x6b879c,0xc66256,0xddae6f,0xffe1b8,0x657057]
  const n=Math.max(1,Math.floor((gap-1.4)/(prints?.8:1.02)))
  const step=(gap-1.4)/n
  for (let i=0;i<n;i++) {
    const x=.7+step*(i+.47+random()*.06)
    const shirt=!prints && random()<.49
    const w=prints?.58:shirt?.53:Math.min(step-.13,.47+random()*.73)
    const h=prints?.71:shirt?.69:.46+random()*.61
    const color=prints?0xffdbac:pick(random,tones)
    const shift=.06+random()*.09, lift=(prints?.17:.48)*breeze
    const A=line((x-w/2)/gap), B=line((x+w/2)/gap)
    function at(t,v) {
      const fold=prints?0:4*t*(1-t)
      return [A[0]+w*t+v*shift,A[1]+(B[1]-A[1])*t-v*(h-.04*fold-(prints?0:.045)*t)-.031*fold,
        lift*v+v*(fold-.48)*shift]
    }
    if (pass===far) {
      const linen={color,kind:prints?'paper':'cloth'}
      b.quad(A,at(.5,0),at(.5,1),at(0,1),linen)
      b.quad(at(.5,0),B,at(1,1),at(.5,1),{...linen,ao:.86})
      if (shirt) for (const d of [0,1]) {
        const q=at(d,0), p=at(d,.37), sleeve=d?.175:-.175
        b.quad(q,[q[0]+sleeve,q[1]-.129,q[2]+.04],
          [p[0]+sleeve*.59,p[1]-.052,p[2]+.055],p,linen)
      }
    } else if (pass===middle) {
      if (prints) {
        const block=[0x207d82,0xb34a44,0x445e89][i%3]
        for (const s of both) {
          function mark(t,v) {
            const p=at(t,v)
            p[2]+=s*.014
            return p
          }
          const peak=.32+.14*(i%3), moon=i%3===2?.245:.72
          b.tri(mark(.08,.78),mark(peak,.21),mark(.84,.78),block)
          b.quad(mark(.08,.79),mark(.91,.79),mark(.91,.875),mark(.08,.875),0x465974)
          b.tri(mark(moon-.116,.165),mark(moon+.13,.18),mark(moon,.396),0xdf873e)
        }
      } else if (!shirt) {
        for (const u of [0,.5]) {
          const top=at(u,.81), end=at(u+.5,.81)
          for (const s of both) b.quad([top[0],top[1],top[2]+s*.021],[end[0],end[1],end[2]+s*.021],
            [end[0],end[1]-.062,end[2]+s*.021],[top[0],top[1]-.062,top[2]+s*.021],0xfcd391)
        }
      }
    } else {
      for (const t of [.06,.94]) {
        const p=at(t,0)
        b.box(p[0],p[1],p[2],.029,.118,.051,{kind:'wood',color:0xeaa858})
      }
    }
  }
}

// A few of the old work lights are still in use above the press, loading
// doors and print tables. Only these contribute a pool of light on the ground.
const lit=new Set(['-11,8','-4,8','-7,1','-11,2','-9,3','-5,1','-8,5','6,10','11,11','7,5'])

export function rig(p,site) {
  const {a,b,gap,types,seed,yaw}=site, {district}=p
  const random=rng(seed)
  const home=types.includes('home') || types.includes('stack')
  const studio=district==='college' && random()<.41
  const clothes=studio || home && random()<.71
  const loose=!clothes && random()<(district==='mint'?.09:.23)
  const lamp=!clothes && !loose && random()<.64
  const sag=.04*gap+(lamp?.36:clothes?.26:.15)+random()*.23
  let drop=0
  if (lamp && lit.has(p.k+','+p.n)) {
    const x=site.x+gap*.5*Math.cos(yaw), z=site.z-gap*.5*Math.sin(yaw)
    const height=(a+b)/2-sag-.36
    drop=Math.max(0,Math.min(1.67,height-5.84))
    const pool=height-drop-1.08
    p.light(x,grade+pool,z,pool+2.93,0xffac63,1.23)
  }
  Object.assign(site,{studio,clothes,loose,lamp,sag,drop,pattern:Math.floor(random()*0x40000000)})
}

export function span(b,pass,site) {
  const {a,gap,studio,clothes,loose,lamp,sag,drop}=site
  const random=rng(site.pattern)
  const line=t=>[t*gap,a+(site.b-a)*t-4*sag*t*(1-t),0]
  if (pass===far) cable(b,line,.026)
  if (pass===middle) {
    for (const t of [0,1]) {
      const [x,y]=line(t), dir=t?-1:1
      b.box(x+.071*dir,y,0,.175,.19,.148,ink)
    }
    if (!clothes) cable(b,t=>[t*gap,line(t)[1]+.038-.83*t*(1-t),.063],.017)
  }
  if (clothes) laundry(b,pass,line,site,random,studio)
  else if (loose) pair(b,pass,line,pick(random,[0xbc493d,0x6094a0,0x4a536d]))
  else if (lamp) {
    pendant(b,pass,line,pick(random,[0x337977,0xbc673c,0x435570]),drop)
    if (drop && pass===near) sheen(b,gap,random)
  }
}
