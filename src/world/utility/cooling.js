import { Batch } from '../batch.js'
import { enamel, ink, iron, ox, pipe, radial, rubber, rust, steel, tin, turn, zinc } from './sheet.js'

function propeller(b, r) {
  // Slight pitched cup and swept tips.
  for (let i=0; i<5; i++) {
    b.push(0,0,0,i*turn/5)
    const p = (d,a,h)=>radial(r*d,a,h)
    b.quad(p(.1,-.2,-.029), p(.1,.24,.016), p(.6,.37,.02), p(.64,-.27,-.025), steel)
    b.quad(p(.64,-.27,-.025), p(.6,.37,.02), p(.94,.21,.03), p(.95,-.34,-.013), iron(0x5a6574))
    b.tri(p(.6,.37,.02), p(.9,.29,.024), p(.94,.21,.03), iron(0x5a6574))
    b.pop()
  }
  pipe(b,-.039,.042,r*.21,iron(0x515361),r*.17,true,16)
}

function fan(ctx, b, x, y, z, r, rpm) {
  // Top plate painted dark down into the recess. The spun lip rises above it.
  pipe(b,-.082,-.078,r,ink,r,true,36)
  pipe(b,-.078,.013,r,steel,r,false,36)
  pipe(b,.013,.025,r,tin,r-.021,false,36)
  pipe(b,.025,-.078,r-.021,iron(0x343847),r-.045,false,36)
  if (rpm) {
    const wheel = new Batch()
    propeller(wheel,r-.045)
    const mesh = wheel.build(ctx,{dynamic:true,name:'Condenser • fan'})
    mesh.position.set(x,y-.037,z)
    ctx.tick(t=>{mesh.rotation.y = t*turn*rpm/60})
  } else {
    b.push(0,-.037)
    propeller(b,r-.045)
    b.pop()
  }

  // Pressed steel wire basket. In profile a shallow cone with a rainproof hub.
  for (let j=0; j<9; j++) {
    const d = r * (.89 - j*.092), h = .036 + (r - d)*.095
    pipe(b,h-.002,h+.003,d+.006,j===0 ? tin : steel,d-.005,false,32)
    pipe(b,h-.007,h-.002,d+.006,ink,d+.006,false,32)
  }
  for (let j=0;j<8;j++) {
    const a=j*turn/8+.177
    b.beam(radial(.095,a,.087),radial(r-.011,a,.027),.017,.014,j%2 ? steel : tin)
    b.rod(radial(r-.011,a,.032),radial(r-.011,a,.044),.012,j%2 ? steel : ox,6)
  }
  pipe(b,.07,.086,.123,steel,.123,true)
  pipe(b,.086,.107,.123,zinc(0x627481),.095,true)
  pipe(b,.107,.117,.039,tin,.028,true,8)
}

function louver(b,w,h,coat) {
  b.box(0,0,0,w,h,.029,ink)
  const count = Math.round(h/.069)
  for (let i=1; i<count; i++) {
    const y = h*(i/count - .5)
    b.quad([-w/2,y-.022,.053],[w/2,y-.022,.053],[w/2,y+.015,.015],[-w/2,y+.015,.015],i%7===0?iron(0x565661):steel)
    b.quad([-w/2,y-.029,.053],[w/2,y-.029,.053],[w/2,y-.022,.053],[-w/2,y-.022,.053],coat)
  }
  for (const k of [-1,1]) {
    b.box(w*k/2,0,.029,.036,h+.05,.064,coat)
    b.box(0,h*k/2,.026,w+.046,.035,.064,coat)
  }
}

function disconnect(b,labels,dh) {
  const y = dh*.082
  b.box(.007,y-.012,.098,.294,.411,.167,steel)
  b.box(0,y,.184,.266,.366,.034,enamel(0x7e7b7c))
  b.box(0,y+.192,.117,.32,.037,.217,tin)
  b.box(0,y+.164,.216,.32,.031,.021,steel)
  b.box(-.162,y-.004,.106,.034,.124,.037,ink)
  b.box(-.182,y+.047,.114,.035,.041,.086,rust)
  labels.flat('triangle',0,y+.063,.207,.134,.134)
  labels.flat('drip',-.081,y-.064,.206,.087,.246)
  for (const k of [-1,1]) {
    const x=.068*k
    b.push(x,0,.092)
    pipe(b,y-.217,y-.193,.039,ink,.036,true,8)
    pipe(b,y-.267,y-.217,.032,tin,.033,true,8)
    const floor=-.24-dh/2
    pipe(b,floor+.025,y-.243,.022,k>0?steel:iron(0x805242),.022,false,10)
    pipe(b,floor+.012,floor+.091,.041,ox,.036,true,10)
    pipe(b,floor-.004,floor+.031,.061,rubber,.054,true,10)
    b.box(0,y-.441,-.033,.065,.024,.124,steel)
    b.pop()
  }
}

// Two service doors, louvred coil, tar-capped sleepers and folded rim.
export function condenser(ctx,labels,b,x,y,z,w,h,d,coat,spin) {
  b.push(x,y,z)
  labels.push(x,y,z)
  for (const k of [-1,1]) {
    b.box(.36*w*k,.054,0,.28,.119,d+.051,rubber)
    b.box(.36*w*k,.14,0,.23,.076,d+.066,ox)
  }
  b.box(0,.185,0,w+.018,.097,d+.018,steel)
  b.box(0,(h+.126)/2,0,w,h-.306,d,iron(0x343346))
  b.box(0,h-.185,0,w+.023,.014,d+.023,steel)

  for (const k of [-1,1]) {
    b.push(0,0,k*d/2,k===1 ? 0 : Math.PI)
    labels.push(0,0,k*d/2,k===1 ? 0 : Math.PI)
    b.box(0,h-.086,-.009,w+.046,.161,.082,coat)
    b.box(0,h-.006,-.011,w+.052,.012,.093,tin)
    b.box(0,h-.143,.033,w+.048,.022,.008,steel)
    const dh = h-.415
    for (const j of [-1,1]) {
      b.box(j*w*.247,.24+dh/2,.012,w*.48,dh,.028,coat)
      labels.flat(j<0?'nick':'scrape',j*w*.235,.324,.031,.438*w,.169)
      if (j===k && d>2) labels.flat('drip',j*w*.33,h-.299,.031,.237*w,.237)
      else labels.flat('chip',j*w*.29,h-.225,.031,.322*w,.081)
      for (const ix of [-1,1]) for (const iy of [-1,1]) {
        const px = j*w*.247 + ix*(w*.24-.044), py=.24+dh/2 + iy*(dh/2-.043)
        b.rod([px,py,.025],[px,py,.037],.013,iy===1 ? steel : rust,6)
      }
    }
    b.push(-.25*w,.24+dh/2,.026)
    louver(b,w*.36,dh*.67,coat)
    b.pop()
    b.box(w*.083,.24+dh*.49,.042,.037,.172,.035,ink)
    b.box(w*.083,.24+dh*.49,.059,.033,.14,.026,tin)
    if(k>0) {
      b.box(w*.342,.24+dh*.77,.036,.268,.116,.024,steel)
      labels.flat('wings',w*.342,.24+dh*.77,.05,.251,.102)
      if(d<2.95) labels.flat('service',w*.37,.24+dh*.42,.032,.132,.159,-.067)
      labels.flat(d>2.95 ? 'seven' : 'volts',w*.209,.24+dh*.356,.032,.129,d>2.95 ? .102 : .069,.013)
    } else {
      labels.flat('patina',w*.46,.24+dh*.5,.032,.084,dh*.75)
      labels.flat('dot',w*.14,.24+dh*.889,.032,.067,.067)
    }
    labels.pop()
    b.pop()

    b.push(k*w/2,0,0,k*Math.PI/2)
    labels.push(k*w/2,0,0,k*Math.PI/2)
    b.box(0,h-.086,-.009,d-.032,.161,.082,coat)
    b.box(0,h-.006,-.049,d-.118,.012,.173,tin)
    b.box(0,h-.143,.033,d-.024,.022,.008,steel)
    if(d>2.9) labels.flat('stripe',0,h-.066,.037,d-.141,.073)
    labels.flat('drip',d*.32,h-.076,.039,.421,.117)
    const bays = d>1.95 ? 3 : 2
    for (let j=0;j<bays;j++) {
      const pos = (j-(bays-1)/2)*d/bays
      b.push(pos,.24+dh/2,.012)
      labels.push(pos,.24+dh/2,.012)
      b.box(0,0,0,d/bays-.018,dh,.031,coat)
      labels.flat(j%2?'scrape':'nick',0,-dh/2+.061,.02,d/bays-.055,.122)
      if (j===0 && k>0) labels.flat('drip',-.057,dh/2-.141,.02,.431,.284)
      else if(j%2) labels.flat('chip',.012,dh/2-.105,.02,-.493,.163)
      else labels.flat('patina',.21,dh/2-.041,.02,.383,.121)
      if (k=== (d>1.95?-1:1)) louver(b,d/bays-.152,dh-.129,coat)
      else {
        b.box(d/bays*.5-.046,0,.027,.012,dh-.014,.014,steel)
        for (const p of [-1,1]) b.box(d/bays*.5-.046,.32*dh*p,.036,.031,.082,.033,tin)
        if(j===0 && d>1.95) {
          disconnect(b,labels,dh)
          if(d>2.9) labels.flat('service',.343,.153,.026,.136,.172,-.03)
          else labels.flat('volts',.26,.207,.024,.147,.079)
        }
      }
      labels.pop()
      b.pop()
    }
    labels.pop()
    b.pop()
  }
  const count = d>2.1?2:1
  for (let j=0;j<count;j++) {
    const pos = (j-(count-1)/2)*d/count
    b.push(0,h-.089,pos)
    fan(ctx,b,x,y+h-.089,z+pos,Math.min(w,d/count)*.425,j===0 ? spin : 0)
    b.pop()
  }
  labels.pop()
  b.pop()
  ctx.contact(x,y,z,w*.94,d*.8,.82)
  ctx.solid(x,y+h/2,z,w+.06,h+.008,d+.06,{tag:'condenser'})
}
