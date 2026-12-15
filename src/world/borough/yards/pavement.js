import {rng} from '../../batch.js'
import {both,brass,contact,face,far,ink,middle,near,pad,paper,pick,rubber,steel} from './ink.js'

// A few glints of light in the shallow water beside the ironwork.
function wet(b,x,z,r) {
  b.push(x,0,z)
  const film={kind:'glass',color:0x514959,ao:.77}
  const scale=.41+r()*.33
  let a,bottom
  for (let i=-5;i<=5;i++) {
    const t=i/5, f=(1-t*t)
    const top=[scale*t,.016,-(.07+.139*r())*f], low=[scale*t,.016,(.1+.21*r())*f]
    if (a) {
      if (i===-4) b.tri(a,low,top,film)
      else if (i===5) b.tri(a,bottom,top,film)
      else b.quad(a,bottom,low,top,film)
    }
    a=top
    bottom=low
  }
  const glint=pick(r,[0x976a67,0x916e8d,0x668392])
  for (let i=0;i<6;i++) {
    const u=(r()-.5)*scale*.9, v=i*.024-.044
    b.tri([u-.058,.027,v],[u+.024,.027,v-.004],[u+.127,.027,v+.011],
      {kind:'glass',color:i===2?0xc38879:glint})
  }
  b.tri([scale+.03,.015,.02],[scale-.076,.015,.103],[scale+.101,.015,.085],film)
  b.pop()
}

function leaves(b,r,district,start,grate=0) {
  const hues=district==='college' ? [0xdf683a,0x9d4631,0xd99445,0xffbf4c] :
    [0xe69c39,0xd66128,0xb94832,0x875239,0xb88736]
  const count=5+Math.floor(r()*(district==='press'?13:9))
  for (let i=0;i<count;i++) {
    const t=r(), x=(t-.5)*2.58, z=start+r()*r()*.83+.14*t
    const s=.041+.057*r()
    const color=pick(r,hues)
    const over=grate && Math.abs(x)<grate*.5+.09 && z>(grate>1.5?.2:.34) && z<1.09
    b.push(x,over?.054:.021,z,r()*5.9)
    const p=[0,.021,-s], q=[-.32*s,.003,.81*s]
    b.tri(p,[-s*.77,.012,.22*s],q,{kind:'leaf',color})
    b.tri(p,q,[s*.55,.007,.41*s],{kind:'leaf',color,ao:.78})
    if (i%3) {
      for (const d of both) {
        b.tri([-.13*s,.011,-.29*s],[s*d*.95,.024,-s*.39],[.35*d*s,.01,.37*s],color)
      }
      b.tri([-.26*s,.009,.27*s],[-.4*s,.01,.35*s],[-.53*s,.005,1.3*s],0xc0834e)
    }
    b.pop()
  }
}

export function footprints(b,s,district) {
  const r=rng(s.seed^0xbf37)
  leaves(b,r,district,.23)
  // A few cuts in the pavement meet the feet of the sawhorse or wheels.
  const wear={kind:'stone',color:s.paving,ao:.64}
  for (let i=0;i<6;i++) {
    const x=r()*2.28-1.14,z=.39+r()*.47
    b.tri([x-.11,.01,z],[x+.03,.01,z+.012],[x+r()*.15,.01,z+.038],wear)
  }
}

export function drift(b,pass,s,district) {
  if (pass!==near) return
  const r=rng(s.seed)
  leaves(b,r,district,.19)
  b.push((r()-.5)*1.14,.019,1+r()*.43,r()*3)
  if (r()<(district==='college'?.54:.14)) {
    // A failed flight between classes.
    const tip=[0,.015,-.22], a=[0,.012,.14], c=[0,.082,.12]
    for (const d of both) {
      b.tri(tip,c,[d*.146,.125,.14],d>0?paper:0xffe7c5)
      b.tri(tip,a,[.005*d,.079,.12],d>0?0xcd9e72:0xb37b61)
      b.tri([d*.04,.082,.003],[d*.137,.127,.132],[d*.08,.104,.124],0xd15e45)
    }
    b.tri([-.105,0,.14],[.124,0,.148],[-.022,0,-.146],0x655363)
  } else if (r()<.69) {
    // The crease lifts one end of a discarded ticket.
    pad(b,0,0,0,.137,.184,paper)
    pad(b,0,.008,-.063,.121,.031,district==='mint'?0x588190:0xb45c53)
    for (let i=0;i<3;i++) pad(b,-.014,.009,-.02+i*.026,.079,.009,ink)
    b.quad([-.069,0,.092],[.069,0,.092],[.071,.042,.128],[-.051,.065,.123],paper)
  }
  b.pop()
}

// Paired steel cellar doors sit nearly flush with the paving. Worn edges,
// hinges, a dark slot for each lift ring and cuts in the old enamel.
function cellar(b,pass,r,district) {
  const color=pick(r,[0x5c7175,0x665663,0x725346,0x58606d])
  const steelwork={kind:'iron',color}
  if (pass===middle) {
    b.box(0,.012,.842,1.777,.028,1.182,ink)
    for (const d of both) pad(b,d*.431,.039,.842,.827,1.106,steelwork)
  } else if (pass===near) {
    for (const d of both) {
      pad(b,d*.429,.05,.314,.79,.029,steel)
      pad(b,d*.831,.052,.849,.016,1.067,ink)
      for (const z of [.48,1.192]) {
        pad(b,d*.804,.055,z,.154,.107,ink)
        b.rod([d*.835,.054,z-.074],[d*.835,.054,z+.074],.022,steel,5)
      }
      pad(b,d*.145,.052,.95,.154,.136,rubber)
      pad(b,d*.145,.063,.958,.117,.026,brass)
      for (let i=0;i<6;i++) {
        const z=i*.13+.419
        const u=.19+r()*.49
        b.tri([d*(u-.16),.055,z],[d*(u-.146),.055,z+.036],[d*(u+.124),.055,z+.106],ink)
      }
    }
    leaves(b,r,district,.07,1.82)
  }
}

export function drain(b,pass,s,district) {
  const r=rng(s.seed)
  if (r()< (s.type==='mill'?.74:district==='mint'?.48:.14)) return cellar(b,pass,r,district)
  const length=.58+r()*.43, color=pick(r,[0x765155,0x505461,0x63616b])
  if (pass===middle) {
    pad(b,0,.017,.71,length+.119,.57,{kind:'iron',color})
    pad(b,0,.028,.71,length,.44,rubber)
  } else if (pass===near) {
    if (r()<.58) wet(b,r()-.5,1.34,r)
    const count=Math.ceil(length/.08)
    for (let i=1;i<count;i++) {
      const x=(i/count-.5)*length
      pad(b,x,.04,.71,.035,.44,{kind:'iron',color})
      pad(b,x-.013,.047,.668,.008,.321,steel)
    }
    for (const d of both) pad(b,0,.043,.71+d*.243,.22,.032,brass)
    leaves(b,r,district,.094,length)
  }
}

// Service fittings stay between window piers, below the continuous belt.
export function meter(b,pass,s,district) {
  const r=rng(s.seed)
  const pipes=s.type==='mill' || r()<.43
  const enamel={kind:'iron',color:pick(r,[s.color,0x4d776f,0xb0614b,0x8b8882])}
  const valve={kind:'paint',color:pick(r,[0xd45738,0xf3ae44,0x47978c])}
  const height=2.7+r()*.54
  // A few cellar vents reach out beneath these piers. Keep both risers
  // clear of the louvres and clamp them back to the brick above the vent.
  const riser=.224
  if (pass===far) {
    if (!pipes) b.box(0,1.29,.147,.48,.77,.288,enamel)
    b.rod([-.093,0,riser],[-.093,height,riser],.066,ink,6,.066,false)
    if (pipes) b.rod([.145,0,.208],[.145,1.29,.208],.045,enamel,6,.045,false)
  } else if (pass===middle) {
    b.box(-.093,height,.147,.151,.156,.308,enamel)
    if (pipes) {
      b.rod([.145,1.31,.236],[.145,1.31,0],.067,steel,6)
      b.rod([-.093,.82,riser],[-.093,.82,.342],.069,brass,7)
      b.rod([-.093,.724,riser],[-.093,.916,riser],.082,enamel,7,.082,false)
    } else {
      face(b,0,1.29,.299,.422,.706,ink)
      face(b,.01,1.29,.309,.387,.68,enamel)
      b.rod([.007,1.418,.3],[.007,1.418,.369],.135,steel,9)
      b.rod([.114,0,.185],[.114,1,.185],.026,steel,5,.026,false)
    }
  } else {
    contact(b,.012,.218,.449,.319,s.paving)
    for (const h of [.16,.662,2.37]) {
      b.rod([-.093,h,riser],[-.093,h+.059,riser],.084,enamel,7,.084,false)
      if (h>.6) b.box(-.093,h+.021,.096,.19,.064,.192,ink)
    }
    if (pipes) {
      wet(b,.05,.63,r)
      // Painted handwheel, brass spindle and worn lip.
      for (let i=0;i<10;i++) {
        const p=(a,t)=>[-.093+Math.cos(a*.628319)*t,.82+Math.sin(a*.628319)*t,.354]
        b.quad(p(i,.145),p(i+1,.145),p(i+1,.115),p(i,.115),valve)
        if (i%2===0) b.tri(p(i,.01),p(i+.14,.128),p(i-.14,.128),valve)
      }
      b.rod([-.093,.82,.326],[-.093,.82,.371],.034,brass,6)
      b.rod([.145,.39,.208],[.145,.478,.208],.063,brass,6)
    } else {
      b.rod([.007,1.418,.365],[.007,1.418,.386],.099,paper,9)
      const angle=.26+r()*2.6
      const vx=Math.cos(angle), vy=Math.sin(angle)
      b.tri([.007-.013*vy,1.418-.013*vx,.393],[.007+.013*vy,1.418+.013*vx,.393],
        [.007-.081*vx,1.418+.081*vy,.393],ink)
      for (let i=0;i<4;i++) face(b,.021,1.028+i*.037,.32,.234,.018,ink)
      face(b,-.088,1.214,.328,.122,.056,valve)
      b.box(.185,1.238,.338,.038,.16,.077,brass)
    }
    leaves(b,r,district,.42)
  }
}
