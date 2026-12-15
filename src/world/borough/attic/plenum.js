import {rng} from '../../batch.js'
import {ink,mix,sides,flat,panel,stroke,wire,casing,iron,steel,rust,brass,pitch,glint,black} from './common.js'

// The supply turns through two folded elbows before entering the slab.
// Cross-breaks and seams follow the turns instead of stopping halfway
// across a sheet. A smaller return pipe clips on to the far side.
export function plenum(b,r,j,range) {
  const {w,h,d}=j
  const z=d*.5,x=w*.5,u=x-h*.91
  const paint=ink(mix(0x7b8289,r.m.cornice,.31),'zinc')
  const trim=ink(mix(0xb5a3a0,r.m.accent,.29),'zinc')
  const tint=ink(mix(0x6b5e5a,r.m.accent,.47))
  const panelCount=Math.ceil(u*2/1.27)
  const random=rng(j.seed^0x61b2)
  const seam=.152
  if (range===240) return
  if (range===Infinity) {
    flat(b,0,h,0,2*u,d,paint)
    for (const s of sides) {
      panel(b,0,(h+seam)*.5,s*z,2*u,h-seam,paint)
      const a=[s*u,h],t=[s*(x-.226*h),h*.73],q=[s*x,h*.21]
      const skin=(i,z)=>[i[0],i[1],z]
      const strip=(p,t)=>b.quad(skin(p,z),skin(t,z),skin(t,-z),skin(p,-z),paint)
      strip(a,t)
      strip(t,q)
      strip(q,[s*x,0])
      for (const k of sides) {
        b.quad(skin(a,k*z),skin(t,k*z),skin(q,k*z),skin([s*u,0],k*z),paint)
        b.tri(skin(q,k*z),skin([s*x,0],k*z),skin([s*u,0],k*z),paint)
      }
    }
  } else if (range===135) {
    flat(b,0,.042,0,w+.611,d+.716,r.shade)
    flat(b,0,seam,0,u*2,d,iron)
    for (const s of sides) {
      const a=(u+x)*.5
      casing(b,s*a,0,0,x-u+.214,.176,d+.247,pitch,iron)
      b.box(s*(u-.05),h*.5+.072,0,.118,h-.035,d+.192,tint)
      for (let k=1;k<panelCount;k++) {
        const p=(k/panelCount-.5)*2*u
        panel(b,p,(h+seam)*.5,s*(z+.043),.068,h-seam+.037,iron)
        if (s>0) flat(b,p,h+.036,0,.077,d+.092,steel)
      }
      panel(b,0,seam+.022,s*(z+.022),2*u,.071,tint)
      panel(b,0,h-.029,s*(z+.022),2*u,.052,trim)
    }
  } else if (range===68) {
    for (const s of sides) {
      const a=(u+x)*.5
      b.box(s*a,.173,0,x-u+.231,.054,d+.27,steel)
      for (let k=0;k<panelCount;k++) {
        const left=(k/panelCount-.5)*2*u+.052
        const right=left+2*u/panelCount-.104
        stroke(b,[left,seam+.056,s*(z+.026)],[right,h-.041,s*(z+.026)],0,.024,0,trim)
        stroke(b,[right,seam+.056,s*(z+.026)],[left,h-.041,s*(z+.026)],0,.029,0,tint)
      }
      b.box(s*u*.487,.114,0,.239,.228,d+.101,tint)
      const t=[s*(x-h*.219),h*.756]
      wire(b,[...t,z],[...t,-z],.073,trim)
    }
    const a=x-.347*h, btm=h*.447
    b.rod([-a,btm,-z-.145],[a,btm,-z-.145],.108,steel,6)
    for (const s of sides) {
      b.rod([s*a,btm,-z-.14],[s*a,btm,-z+.036],.109,tint,6)
      b.rod([s*(u-.087),btm,-z-.145],[s*u,btm,-z-.145],.143,brass,7,.143,false)
    }
  } else {
    for (let i=0;i<=panelCount;i++) {
      const a=(i/panelCount-.5)*u*2
      for (const s of sides) {
        flat(b,a,h+.058,s*(z-.076),.041,.054,glint)
        panel(b,a,h-.129,s*(z+.061),.038,.039,rust)
      }
      if (i<panelCount) {
        const t=2*u/panelCount-.174
        flat(b,a+t*.51,h+.011,0,t,d-.177,random()<.5?paint:trim)
        flat(b,a+.165,h+.027,-z+.188,.128,.028,iron)
        for (const s of sides) {
          const z0=s*(z+.022)
          const v=.017+.051*random(), k=.096+random()*.307
          b.tri([a+.057,h-.078,z0],[a+v+.061,h-.078,z0],[a+.053,h-k,z0],tint)
        }
      }
    }
    for (const s of sides) {
      b.push(0,0,0,s*Math.PI*.5)
      for (const k of sides) {
        b.box(k*(z-.127),.17,x+.107,.061,.074,.058,brass)
        panel(b,k*(z-.188),.303,x-.029,.072,.044,black)
      }
      b.pop()
    }
    for (let k=-1;k<=1;k++) b.box(k*u*.624,h*.434,-z-.154,.064,.249,.341,iron)
  }
}
