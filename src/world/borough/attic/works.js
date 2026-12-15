import {rng} from '../../batch.js'
import {ink,mix,pick,sides,tau,flat,panel,wire,stroke,casing,disc,vent,
  steel,iron,brass,black,pitch,rust,glint} from './common.js'

function fan(b,x,y,r,range,reverse) {
  b.push(x,y,0)
  if (range===135) {
    disc(b,0,.043,0,r,iron,10)
    disc(b,0,.063,0,r*.86,black,10)
  } else if (range===68) {
    for (let k=0; k<7; k++) {
      b.push(0,0,0,k*tau/7)
      const v=reverse?-1:1
      b.quad([-.063*v,.084,.074],[.087*v,.084,.068],[.126*v,.082,r*.79],[-.253*v,.097,r*.674],steel)
      b.pop()
    }
    disc(b,0,.118,0,.18*r,iron,7)
    for (let k=-4; k<=4; k++) {
      const t=k*.2
      flat(b,r*t*.87,.151,0,.026,r*1.689*Math.sqrt(1-t*t),iron)
    }
    flat(b,0,.162,0,r*1.64,.042,steel)
  } else {
    for (let k=-3; k<=3; k++) {
      const t=k*.268
      flat(b,0,.158,r*t*.85,r*1.69*Math.sqrt(1-t*t),.013,steel)
    }
    b.rod([0,.027,0],[0,.157,0],r,steel,10,r,false)
    for (let k=0; k<10; k++) {
      const a=k*tau/10, t=(k+1)*tau/10
      b.quad([r*Math.cos(a),.157,r*Math.sin(a)],[r*Math.cos(t),.157,r*Math.sin(t)],
        [r*.863*Math.cos(t),.157,r*.863*Math.sin(t)],[r*.863*Math.cos(a),.157,r*.863*Math.sin(a)],steel)
    }
    for (let k=0; k<5; k++) {
      const a=k*tau/5
      flat(b,r*.927*Math.cos(a),.168,r*.927*Math.sin(a),.046,.061,rust)
    }
    disc(b,0,.179,0,.079,brass,5)
  }
  b.pop()
}

function plant(b,r,j,range) {
  const {m}=r,{w,d,h}=j, random=rng(j.seed ^ 0x550a)
  const x=w*.5,z=d*.5, vents=w>5.62?3:2
  const body=ink(mix(m.cornice,pick(random,[0x938478,0xb5a798,0x697681,0x9b9393]),.72),'zinc')
  const trim=ink(mix(m.accent,0x5a616c,.52))
  if (range===Infinity) {
    casing(b,0,0,0,w,h,d,body,body)
    return
  }
  if (range===240) {
    for (const s of sides) panel(b,0,h*.505,s*(z+.065),w-.239,h*.576,black)
    return
  }
  for (let i=0; i<vents; i++) {
    fan(b,(i+.5-vents*.5)*w/vents,h,Math.min(z*.744,.37*w/vents),range,random()<.5)
  }
  if (range===135) {
    flat(b,0,.053,0,w+.626,d+.716,r.shade)
    b.box(0,.114,0,w+.123,.229,d+.158,pitch)
    for (const s of sides) {
      panel(b,0,h-.117,s*(z+.038),w,.14,trim)
      for (let i=0; i<5; i++) panel(b,0,h*(.277+i*.113),s*(z+.092),w-.314,.039*h,body)
      for (let k=1; k<vents; k++) panel(b,w*(k/vents-.5),h*.505,s*(z+.126),.167,h*.604,body)
      b.push(0,0,0,s*Math.PI*.5)
      panel(b,0,h*.568,x+.031,d-.42,h*.61,trim)
      b.pop()
    }
  } else if (range===68) {
    for (const s of sides) {
      panel(b,0,h*.839,s*(z+.076),w-.206,.036,glint)
      for (let k=0; k<5; k++) {
        flat(b,0,h*(.295+k*.113),s*(z+.086),w-.309,.112,steel)
      }
      b.push(0,0,0,s*Math.PI*.5)
      if (s<0) {
        vent(b,0,h*.568,x+.059,d-.607,.52*h,8)
        b.box(0,h*.884,x+.079,d-.379,.082,.172,trim)
      } else {
        b.box(z*.21,h*.566,x+.087,.664,.57*h,.149,body)
        panel(b,z*.21,h*.667,x+.173,.401,.138,pitch)
        panel(b,z*.21,h*.667,x+.193,.261,.074,glint)
        for (let k=0;k<2;k++) {
          const a=-z*.481+k*.173
          b.box(a,h*.378,x+.209,.071,h*.756,.068,steel)
          b.box(a,h*.755,x+.131,.075,.084,.216,steel)
        }
      }
      b.pop()
    }
  } else {
    for (const s of sides) {
      const q=s*(z+.02)
      for (let k=0;k<vents;k++) {
        const a=(k+.5-vents*.5)*w/vents
        panel(b,a,.237,q,w/vents-.17,.03,steel)
        panel(b,a-.17,h*.87,s*(z+.083),.173,.038,brass)
        for (let v=0;v<7;v++) {
          const u=a-w/vents*.331+v*.107
          const y=h*(.277+((k+v)%5)*.113), len=.038+random()**2*.067
          panel(b,u,y,s*(z+.107),len,.023,rust)
          panel(b,u+.021,y+.008,s*(z+.112),len*.472,.019,trim)
        }
      }
      for (let k=0;k<4;k++) {
        const a=-x+.235+k*.086
        panel(b,a,h-.135,s*(z+.061),.041,.043,iron)
      }
    }
    b.push(0,0,0,Math.PI*.5)
    const x0=z*.21
    for (const s of sides) {
      b.box(x0+s*.282,h*.572,x+.157,.024,.424*h,.035,steel)
      panel(b,x0+s*.132,h*.667,x+.212,.032,.041,iron)
      panel(b,x0+s*.036,h*.461,x+.184,.046,.051,s>0?brass:rust)
    }
    panel(b,x0,h*.416,x+.174,.247,.091,trim)
    b.box(-z*.481,.294,x+.187,.226,.098,.137,trim)
    b.box(-z*.481,.123,x+.192,.309,.246,.241,pitch)
    b.pop()
  }
}

// Keep the two slopes in sync with the walkable faces, including the
// off-centre ridge. The glazing uses the next draws from this stream.
export function monitorProfile(j) {
  const random=rng(j.seed ^ 0x2224)
  const eave=j.h-(.286+.113*random())
  const ridge=j.d*(random()-.5)*.27
  return {eave,ridge,random}
}

function monitor(b,r,j,range) {
  const {w,d,h}=j, {eave:k,ridge:g,random}=monitorProfile(j)
  const a=w*.5,t=d*.5,n=Math.round(w/.872)
  const warm=random()<.52
  const glass=warm?{color:0xe09754,kind:'glass',glow:-1.13}:ink(0x61839b,'glass')
  const frame=ink(mix(r.m.accent,0xa4a5a1,.37),'zinc')
  if (range===Infinity) {
    casing(b,0,0,0,w,k,d,iron,pitch)
    for (const s of sides) {
      b.quad([-a,k,t*s],[a,k,t*s],[a,h,g],[-a,h,g],glass)
      b.tri([s*a,k,-t],[s*a,h,g],[s*a,k,t],frame)
    }
  } else if (range===240) {
    flat(b,0,h+.044,g,w+.093,.15,frame)
    for (const s of sides) panel(b,0,k-.046,s*(t+.066),w+.088,.153,frame)
  } else if (range===135) {
    flat(b,0,.041,0,w+.687,d+.586,r.shade)
    for (const s of sides) {
      panel(b,0,.113,s*(t+.054),w+.086,.226,pitch)
      for (let i=0; i<=n; i++) {
        const x=w*(i/n-.5)
        stroke(b,[x,h+.055,g],[x,k+.058,s*(t+.057)],.075,0,0,frame)
      }
      for (let i=0; i<n; i++) {
        const x=-a+i*w/n
        if (random()>.36) continue
        const c=warm?ink(0x714855,'glass'):ink(0x59788c,'glass')
        b.quad([x,k+.026,t*s],[x+w/n,k+.026,t*s],
          [x+w/n,h+.023,g],[x,h+.023,g],c)
      }
    }
  } else if (range===68) {
    b.box(0,h+.029,g,w+.113,.104,.179,steel)
    for (const s of sides) {
      b.box(0,k-.024,s*(t+.032),w+.123,.117,.148,steel)
      const z=t*s*.48+g*.52, y=k*.48+h*.52
      wire(b,[-a,y+.067,z],[a,y+.067,z],.042,iron)
      for (let i=0;i<n;i++) {
        const x=w*((i+.5)/n-.5)
        b.tri([x-.239,h+.039,g],[x+.041,h+.039,g],
          [x+.28,y-.028,z+(t*s-g)*.267],warm?ink(0xe69a65,'glass'):ink(0x8d949c,'glass'))
        panel(b,x,k-.183,t*s+s*.031,w/n-.061,.078,pitch)
      }
      b.push(0,0,0,s*Math.PI*.5)
      vent(b,0,k*.535,a+.037,d*.547,k*.552,4)
      b.pop()
    }
  } else {
    for (const s of sides) {
      for (let i=0;i<n;i++) {
        const x=w*((i+.267)/n-.5)
        panel(b,x,k-.081,t*s+s*.127,.16,.055,iron)
        panel(b,x,k-.068,t*s+s*.14,.084,.033,brass)
        const p=[x+.047,k+.042,s*t], q=[x-.132,h+.052,g]
        stroke(b,p,q,.017,0,0,glint)
      }
      for (let i=0;i<=n;i++) {
        const x=w*(i/n-.5)
        b.beam([x,k+.011,t*s],[x,h+.018,g],.044,.066,iron)
      }
    }
  }
}

function hatch(b,r,j,range) {
  if (range>135 && range!==Infinity) return
  const {w,d,h}=j,x=w*.5,z=d*.5
  const light=r.old && (j.seed&3)===2
  const color=ink(mix(r.m.cornice,0x7f838a,.64),'zinc')
  const sheet=light?{color:0xd79663,kind:'glass',glow:-.86}:color
  if (range===Infinity) {
    flat(b,0,h,0,w,d,sheet)
  } else if (range===135) {
    flat(b,0,.042,0,w+.463,d+.51,r.shade)
    for (const s of sides) {
      panel(b,0,h*.5,z*s,w,h,pitch)
      b.push(0,0,0,s*Math.PI*.5)
      panel(b,0,h*.5,x,d,h,pitch)
      b.pop()
    }
    for (const s of sides) flat(b,0,h+.023,z*s-s*.044,w,.098,iron)
    flat(b,0,h+.026,0,.095,d,iron)
  } else if (range===68) {
    for (const s of sides) {
      flat(b,x*s-s*.044,h+.023,0,.098,d-.16,iron)
      if (light) {
        flat(b,x*.5*s,h+.031,0,.034,d,iron)
        flat(b,x*.5*s,h+.028,0,x-.114,.047,iron)
      } else {
        for (let k=1;k<4;k++) flat(b,x*s*k*.25,h+.018,0,.047,d-.17,steel)
      }
      panel(b,0,h-.042,z*s+s*.021,w,.087,steel)
    }
  } else {
    for (const s of sides) {
      for (const k of sides) {
        b.box(x*s-s*.097,h+.037,k*.261,.185,.067,.114,iron)
        flat(b,x*s-s*.133,h+.079,k*.261,.031,.049,glint)
      }
    }
    b.box(.124,h+.081,0,.037,.041,.212,brass)
    for (const s of sides) panel(b,.121,h+.072,s*.091,.044,.118,iron)
  }
}

export function works(b,r,j,range) {
  if (range===430) return
  if (j.type==='hatch') hatch(b,r,j,range)
  else if (j.type==='light') monitor(b,r,j,range)
  else plant(b,r,j,range)
}
