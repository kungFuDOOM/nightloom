import {rng} from '../../batch.js'
import {intake} from './steam.js'
import {ink,mix,pick,sides,tau,casing,flat,panel,stroke,disc,wire,
  black,pitch,iron,steel,brass,glint,rust,cable} from '../../borough/attic/common.js'

const signal={color:0xff7e39,kind:'light',glow:-1.16}

// Rolled copper throat. The weather side of each sheet catches a narrow
// pale stroke where the skin curls back around the fan opening.
function bell(b,j,range,s,metal,edge) {
  const random=rng(j.seed ^ (s*0xa146))
  const r=j.d*.358
  const n=10, lip=.757
  b.push(j.w*.246*s,j.h,0)
  const at=(i,y,d=1)=>[r*d*Math.sin(tau*i/n),y,r*d*Math.cos(tau*i/n)]
  if (range===240) {
    b.rod([0,0,0],[0,.39,0],r*.974,metal,n,r*.813,false)
    b.rod([0,.39,0],[0,lip,0],r*.813,edge,n,r,false)
    disc(b,0,.377,0,r*.819,black,n)
  } else if (range===135) {
    for (let i=0;i<n;i++) {
      b.quad(at(i,lip,1.062),at(i+1,lip,1.062),at(i+1,lip,.891),at(i,lip,.891),edge)
      b.quad(at(i,.392,.781),at(i,lip,.891),at(i+1,lip,.891),at(i+1,.392,.781),iron)
    }
    b.rod([0,lip-.101,0],[0,lip,0],r*1.04,iron,n,r*1.062,false)
    b.rod([0,0,0],[0,.134,0],r*1.035,iron,n,r*.993,false)
  } else if (range===68) {
    // Raked vanes under the guard. Each rotor has its own handedness.
    for (let i=0;i<7;i++) {
      b.push(0,.478,0,i*tau/7)
      b.quad([-.094*s,.027,.049],[.073*s,0,.045],[.267*s,.032,r*.733],[-.066*s,.093,r*.695],metal)
      b.pop()
    }
    b.rod([0,.412,0],[0,.592,0],.171,iron,7,.12)
    for (let i=-4;i<=4;i++) {
      const a=.181*i
      flat(b,a*r,lip-.033,0,.029,r*1.747*Math.sqrt(1-a*a/.772),edge)
    }
    flat(b,0,lip-.024,0,r*1.794,.056,steel)
    b.rod([0,.273,0],[0,.331,0],r*.925,iron,n,r*.906,false)
    for (let i=0;i<n;i++) {
      stroke(b,at(i,.106,.966),at(i,.389,.844),.032*Math.cos(tau*i/n),0,-.032*Math.sin(tau*i/n),edge)
    }
  } else if (range===40) {
    for (let i=-4;i<=4;i++) {
      const a=.182*i
      flat(b,0,lip-.041,a*r,r*1.736*Math.sqrt(1-a*a/.778),.022,steel)
    }
    for (let i=0;i<n;i++) {
      const t=at(i,lip+.014,.96)
      flat(b,t[0],t[1],t[2],.058,.047,i%2?brass:rust)
      const a=at(i,.659,1.046),u=at(i+1,.659,1.046)
      const q=.09+.74*random()
      const point=v=>[a[0]+(u[0]-a[0])*v,.708,a[2]+(u[2]-a[2])*v]
      stroke(b,point(q),point(q+.147),0,.028,0,glint)
      b.tri(point(q),point(q+.121),[a[0]*.94,.528+random()*.099,a[2]*.94],rust)
    }
  }
  b.pop()
}

function controls(b,j,range,trim) {
  const {h,w,d}=j, a=d*.5
  b.push(w*.5,0,0,Math.PI*.5)
  const paint=ink(0x9f5742,'paint')
  if (range===135) {
    b.box(.128,h*.534,.09,d*.447,h*.652,.234,trim)
    panel(b,.128,h*.571,.221,d*.41,h*.514,iron)
    panel(b,.129,h*.683,.244,d*.315,h*.158,black)
    for (const s of sides) {
      wire(b,[s*a*.704,0,.231],[s*a*.704,h*.866,.231],.113,steel)
      wire(b,[s*a*.704,h*.866,.231],[s*a*.704,h*.866,0],.116,steel)
    }
  } else if (range===68) {
    for (const s of sides) {
      const x=.127+s*d*.082
      b.rod([x,h*.668,.233],[x,h*.668,.258],.092,glint,8)
      stroke(b,[x-.029*s,h*.701,.266],[x+.062*s,h*.629,.266],.018,.011,0,paint)
      b.rod([s*a*.704,.031,.231],[s*a*.704,h*.883,.231],.066,steel,6)
      flat(b,s*a*.704,.116,.221,.278,.269,iron)
      for (const y of [.22,h*.591]) {
        b.rod([s*a*.704,y,.231],[s*a*.704,y+.074,.231],.098,brass,6)
      }
    }
    panel(b,.111,h*.391,.24,.413,.12,paint)
    panel(b,-.177,h*.529,.247,.06,.053,signal)
  } else if (range===40) {
    for (let i=0;i<5;i++) {
      panel(b,.083,h*.36+i*.017,.251,i===4?.159:.278,.009,glint)
    }
    for (const s of sides) {
      b.box(.131+s*.437,h*.459,.233,.051,.139,.058,brass)
      panel(b,.131+s*.437,h*.434,.273,.02,.036,black)
      wire(b,[-.118+s*.072,h*.216,.151],[-.18+s*.072,.138,.156],.038,cable)
    }
  }
  b.pop()
}

export function cooler(b,r,j,range) {
  const {w,h,d}=j, z=d*.5
  const random=rng(j.seed ^ 0x52a2)
  const color=pick(random,[0x557575,0x867773,0x7e6b5f,0x676f7e,0x93928c,0x986a56])
  const body=ink(mix(r.m.cornice,color,.73),'zinc')
  const edge=ink(mix(color,0xb8b7aa,.51),'zinc')
  const trim=ink(mix(color,0x434450,.49))
  if (range===Infinity) {
    casing(b,0,0,0,w,h,d,body,trim)
    return
  }
  for (const s of sides) bell(b,j,range,s,body,edge)
  if (range===240) {
    for (const s of sides) panel(b,0,h*.527,s*(z+.067),w-.264,h*.633,black)
    return
  }
  controls(b,j,range,trim)
  intake(b,j,range,trim)
  if (range===135) {
    flat(b,0,.044,0,w+.661,d+.59,r.shade)
    casing(b,0,0,0,w+.161,.221,d+.16,iron)
    b.box(0,h-.079,0,w+.192,.163,d+.19,trim)
  }
  for (const s of sides) {
    b.push(0,0,s*z,s<0?Math.PI:0)
    if (range===135) {
      for (let i=0;i<5;i++) panel(b,0,h*(.276+i*.123),.098,w-.321,.072,body)
      for (let i=-2;i<=2;i++) panel(b,(w*.25-.112)*i,h*.519,.119,.136,h*.684,trim)
      panel(b,0,h-.052,.113,w+.188,.071,edge)
    } else if (range===68) {
      for (let i=0;i<5;i++) {
        const y=h*(.276+i*.123)+.04
        b.quad([-w*.48,y,.05],[w*.48,y,.05],[w*.48,y-.063,.162],[-w*.48,y-.063,.162],trim)
        panel(b,0,y-.064,.163,w*.96,.033,edge)
      }
      panel(b,-w*.32,h-.068,.131,.604,.077,brass)
      panel(b,w*.207,.16,.092,.261,.045,rust)
    } else if (range===40) {
      for (let i=-2;i<=2;i++) {
        const x=(w*.25-.112)*i
        panel(b,x,h-.076,.131,.048,.049,iron)
        panel(b,x,.229,.152,.056,.044,brass)
        for (let k=0;k<3;k++) {
          const u=x-.062+random()*.097
          b.tri([u,h*.819,.143],[u+.032,h*.819,.143],[u+.018,h*.763-random()*.35,.143],rust)
        }
      }
      for (let i=0;i<3;i++) panel(b,-w*.32,h-.083+i*.016,.141,i===1?.272:.43,.009,iron)
      for (let i=0;i<6;i++) flat(b,(w-.25)*(i/5-.5),h+.026,-.093,.074,.146,steel)
    }
    b.pop()
  }
}
