import {rng} from '../../batch.js'
import {ink,mix,sides,panel,flat,wire,casing,disc,steel,iron,pitch,black,glint,brass,rust} from './common.js'

// Low equipment is step-height. These are grouped in the same maintenance
// strips as the roof hatches, never in front of the stairwell doors.
function pipes(b,r,j,range) {
  const a=j.w*.5-.307,tint=ink(mix(0x6e5047,r.m.accent,.31))
  const n=Math.ceil(j.w/2.17)
  if (range===135) {
    flat(b,0,.035,0,j.w+.133,1.104,r.shade)
    for (const s of sides) {
      const x=a*s
      casing(b,x,0,0,.61,.17,.92,iron,pitch)
      b.rod([-a,.267,s*.181],[a,.267,s*.181],.133,s>0?tint:steel,7)
      for (const k of sides) b.rod([x,.146,k*.181],[x,.26,k*.181],.136,k>0?tint:steel,6,.135,false)
    }
  } else if (range===68) {
    for (let k=1;k<n;k++) {
      const x=(k/n-.5)*2*a
      casing(b,x,0,0,.198,.182,.736,pitch,iron)
      for (const s of sides) {
        b.rod([x-.049,.267,s*.181],[x+.047,.267,s*.181],.158,iron,6,.158,false)
      }
    }
    for (const s of sides) {
      for (const v of sides) {
        b.rod([s*(a-.344),.267,v*.181],[s*(a-.263),.267,v*.181],.15,brass,7,.15,false)
      }
      flat(b,s*a,.189,0,.593,.904,steel)
    }
  } else {
    for (const s of sides) {
      b.box(s*a,.231,0,.634,.197,.19,steel)
      for (let k=0;k<5;k++) {
        const x=(k/4-.5)*1.47*a+.11*s
        panel(b,x,.276,s*.325,.089,.161,iron)
        panel(b,x,.268,s*.333,.032,.121,glint)
        flat(b,x,.41,s*.181,.087,.214,iron)
      }
    }
    wire(b,[-a+.15,.293,0],[a,.295,0],.043,black)
    b.box(0,.31,0,.392,.151,.204,rust)
  }
}

function wells(b,r,j,range) {
  const random=rng(j.seed ^ 0x2d0a),x=j.w*.5,z=j.d*.5
  const pv=j.mode==='solar', n=Math.round(j.w/(pv?1.37:2.216)), w=j.w/n
  const pane=pv?ink(0x324865,'glass'):random()<.54?{color:0xd4956c,kind:'glass',glow:-.86}:ink(0x69728a,'glass')
  const frame=pv?steel:ink(mix(0x495865,r.m.accent,.32))
  const y=u=>pv?.289-.094*u/z:.216
  if (range===135) {
    flat(b,0,.054,0,j.w+.484,j.d+.472,r.shade)
    if (!pv) casing(b,0,0,0,j.w,.194,j.d,pitch,iron)
    for (let k=0;k<n;k++) {
      const u=-x+k*w+.05,v=u+w-.1
      b.quad([u,y(z),z],[v,y(z),z],[v,y(-z),-z],[u,y(-z),-z],pane)
      const a=pv?0:.105
      b.quad([u,y(z)+.016,z],[u-.087,y(z)+.016,z],
        [u-.087,y(-z)+.016,-z],[u,y(-z)+.016,-z],frame)
      if (!pv) panel(b,(u+v)*.5,.122,z+.029,v-u-a,.067,frame)
    }
    for (const s of sides) {
      panel(b,0,y(z*s)-.037,s*(z+.032),j.w+.072,.134,frame)
      flat(b,0,y(z*s)+.046,s*(z-.033),j.w+.061,.106,steel)
    }
  } else if (range===68) {
    for (let k=0;k<n;k++) {
      const u=-x+k*w+.06
      for (const s of sides) {
        if (pv) {
          const depth=s*(z-.219), leg=y(depth)
          b.box(u,leg*.5,depth,.096,leg,.086,iron)
        }
        else flat(b,u+w*(.41+.236*s),.235,0,.07,j.d,frame)
      }
      const a=pv?3:1
      for (let i=-a;i<=a;i++) {
        const a0=i*z/(a+1)
        flat(b,u+w*.5-.071,y(a0)+.022,a0,w-.143,pv?.017:.036,pv?steel:iron)
      }
      if (pv) {
        for (let t=1;t<5;t++) {
          const v=t*w/5+u
          b.quad([v,y(z)+.014,z],[v+.014,y(z)+.014,z],[v+.014,y(-z)+.014,-z],[v,y(-z)+.014,-z],steel)
        }
      }
    }
  } else {
    for (const s of sides) {
      for (let k=0;k<n;k++) {
        const u=(k+.5)*w-x
        panel(b,u,y(z*s)-.056,s*(z+.039),.163,.038,iron)
        flat(b,u-.125,y(z*s)+.059,s*(z-.019),.136,.026,glint)
        if (!pv) {
          const t=z*s-.088*s
          b.tri([u-.406,.257,t],[u-.137,.256,t],[u+.253,.256,.18*s],ink(0xb19286,'glass'))
        }
      }
      for (const k of sides) {
        const a=y(z*s)*.5
        b.box(k*(x-.051),a+.023,z*s,.085,2*a+.046,.09,steel)
      }
    }
    for (let k=0;k<n;k++) {
      const x0=(k+.243)*w-x
      if (!pv) b.box(x0,.244,-z+.036,.192,.064,.159,iron)
      else {
        wire(b,[x0,.16,.476],[x0+.182,.093,.381],.036,iron)
        wire(b,[x0+.182,.093,.381],[x0+w*.673,.143,.473],.029,iron)
      }
    }
  }
}

function vents(b,r,j,range) {
  const k=j.w>5.61?3:2, step=j.w/k
  for (let i=0;i<k;i++) {
    const x=step*(i+.5-.5*k)
    if (range===135) {
      flat(b,x,.032,0,1.35,1.379,r.shade)
      casing(b,x,0,0,.943,.118,.897,iron,pitch)
      b.rod([x,.109,0],[x,.286,0],.218,black,6,.238,false)
      b.rod([x,.243,0],[x,.403,0],.356,steel,8,.254)
    } else if (range===68) {
      b.rod([x,.216,0],[x,.261,0],.369,iron,8,.352,false)
      disc(b,x,.414,0,.229,ink(0x92949b,'zinc'))
      for (const s of sides) {
        panel(b,x,.074,.469*s,.897,.049,steel)
        flat(b,x,.138,.373*s,.762,.087,rust)
      }
    } else {
      for (const s of sides) {
        b.box(x+s*.263,.17,0,.038,.189,.08,iron)
        flat(b,x+.263*s,.14,.387,.074,.071,glint)
      }
      disc(b,x,.421,0,.05,iron,6)
    }
  }
}

// A small area has been re-felted. The last rolls are still on the skids,
// their cut edges, sealing compound and a brick holding down one corner.
function repair(b,r,j,range) {
  const x=j.w*.5,z=j.d*.5, ironwood=ink(0x886054,'wood')
  if (range===135) {
    flat(b,x*.37,.046,z*.67,x*1.368,z*.57,ink(mix(r.m.tar,0x8d6762,.52),'tar'))
    casing(b,-x*.51,0,0,1.33,.129,1.211,ironwood)
    for (const s of sides) {
      b.rod([-x*.51-.64,.262,s*.261],[-x*.51+.592,.262,s*.261],.146,pitch,7)
    }
    casing(b,x-.292,.078,z-.228,.274,.142,.178,rust)
  } else if (range===68) {
    for (let k=0;k<5;k++) flat(b,-x*.51,.148,k*.234-.489,1.278,.196,ironwood)
    for (const s of sides) {
      b.rod([-x*.51-.671,.262,s*.261],[-x*.51-.654,.262,s*.261],.074,brass,6)
      b.rod([-x*.51+.594,.262,s*.261],[-x*.51+.61,.262,s*.261],.073,ironwood,6)
      b.rod([-x*.51-.383,.262,s*.261],[-x*.51-.266,.262,s*.261],.159,rust,7,.159,false)
    }
    b.rod([.79,.059,-.26],[.79,.393,-.26],.161,steel,7,.183)
    disc(b,.79,.404,-.26,.151,pitch)
    flat(b,0,.064,z-.136,1.163,.064,brass)
  } else {
    b.rod([.79,.19,-.26],[.79,.287,-.26],.184,ink(0x99433b,'paint'),7,.184,false)
    b.box(.58,.094,.173,.256,.066,.094,ironwood,-.473)
    b.box(.447,.098,.103,.098,.079,.133,iron,-.473)
    b.box(.378,.095,.068,.126,.071,.123,pitch,-.473)
    disc(b,1.09,.062,.041,.166,steel,8)
    disc(b,1.09,.071,.041,.132,black,7)
  }
}

export function service(b,r,j,range) {
  if (range===Infinity) {
    if (j.mode==='wells'||j.mode==='solar') {
      const sun=j.mode==='solar'
      const lit=rng(j.seed^0x2d0a)()<.54
      const pane=sun?ink(0x293849,'glass'):lit?{kind:'glass',color:0xe49c60,glow:-1.13}:steel
      flat(b,0,.128,0,j.w,j.d,pane)
    } else if (j.mode==='repair') {
      flat(b,0,.031,0,j.w,j.d,ink(mix(r.m.tar,0x302b39,.84),'tar'))
    }
    return
  }
  if (range===430) {
    if (j.mode==='pipes') flat(b,0,.207,0,j.w-.482,.58,steel)
    return
  }
  if (range===240) {
    if (j.mode==='vents') {
      const n=j.w>5.61?3:2
      for (let i=0;i<n;i++) {
        const x=(i+.5-n*.5)*j.w/n
        flat(b,x,.097,0,.94,.89,pitch)
        flat(b,x,.381,0,.461,.468,steel)
      }
    } else if (j.mode==='pipes') {
      for (const s of sides) flat(b,0,.29,s*.181,j.w-.552,.239,s>0?rust:steel)
    } else if (j.mode==='repair') {
      flat(b,-j.w*.245,.105,0,1.38,1.21,black)
    }
    return
  }
  if (range>135) return
  if (j.mode==='pipes') pipes(b,r,j,range)
  else if (j.mode==='vents') vents(b,r,j,range)
  else if (j.mode==='repair') repair(b,r,j,range)
  else wells(b,r,j,range)
}
