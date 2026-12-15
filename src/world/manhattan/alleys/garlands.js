import {brass, bronze, ember, far, ink, ivory, middle, pick, post, sides, wire} from './materials.js'

const shirts=[0xf0ceb1,0x508185,0xb5495a,0x9784a3,0xe3b674,0x495882]
const flags=[0xeca159,0xb44350,0xf6c98c,0x537784]
const lanterns=[0xffba69,0xff7c4e,0xffc798,0xf29972]

function towel(b,at,x,w,h,cloth,across,out,shirt) {
  const l=at(x-w*.5), r=at(x+w*.5), c=at(x)
  const hem=(u,push)=>[c[0]+w*u+h*across*.24,c[1]-h-h*.053*u,out*h*.228+push]
  const d=hem(-.55,.023), e=hem(.54,.071), mid=hem(.03,-.047)
  b.quad(l,d,mid,c,cloth)
  b.quad(c,mid,e,r,{...cloth,ao:.83})
  if (shirt) {
    for (const s of sides) {
      const a=s<0?l:r, u=s<0?d:e
      b.quad(a,[a[0]+w*s*.269,a[1]-.062,.016],[a[0]+w*s*.216,a[1]-.314,out*.077],
        [a[0]*.62+u[0]*.38,a[1]*.62+u[1]*.38,u[2]*.38],cloth)
    }
  } else {
    for (const [a,q] of [[l,d],[c,mid]]) {
      const side=q===d?mid:e, end=q===d?c:r
      const mix=(p,t,w)=>[p[0]+(t[0]-p[0])*w,p[1]+(t[1]-p[1])*w,p[2]+(t[2]-p[2])*w+.009]
      b.quad(mix(q,a,.065),mix(side,end,.065),mix(side,end,.112),mix(q,a,.112),ivory)
    }
  }
}

export function garland(b,pass,{low,high,gap,yaw,district,seed},random) {
  const laundry=district==='seaport' && seed%3!==0
  const festival=district!=='battery' && (seed%3===0 || district==='orchestra')
  const count=Math.max(4,Math.floor(gap/(laundry?1.17:1.07)))
  const width=gap-.472, step=width/count
  const sag=Math.min(1.25,width*.098)
  // Project the waterfront breeze (+X and a little +Z) onto this line.
  const c=Math.cos(yaw), s=Math.sin(yaw), across=c-.35*s, out=s+.35*c
  function at(x) {
    const t=x/width, v=x/step-Math.floor(x/step)
    // Match the straight run between each pair of suspension points.
    const arch=t*(1-t)-v*(1-v)/(count*count)
    return [x+.236,low+t*(high-low)-sag*4*arch,0]
  }
  if (pass===far) {
    for (let j=0;j<count;j++) wire(b,at(j*step),at((j+1)*step),.015,ink)
  }
  if (pass===middle) {
    for (const s of sides) {
      const x=s===1?0:gap, y=s===1?low:high
      b.box(x+s*.061,y,0,.179,.309,.186,bronze)
      wire(b,[x,y,0],[x+s*.27,y,0],.039,brass)
    }
  }
  for (let j=1;j<count;j++) {
    const x=j*step,[u,y]=at(x)
    if (laundry) {
      const h=.51+random()*.585, w=Math.min(step*.862,.467+random()*.668)
      const shirt=h<.779
      const cloth={kind:'cloth',color:pick(random,shirts)}
      if (random()<.18) continue
      if (pass===far) towel(b,at,x,w,h,cloth,across,out,shirt)
      else if (pass===middle) for (const s of sides) {
        const a=at(x+s*w*.39)
        b.box(a[0],a[1]-.008,0,.038,.103,.054,brass)
      }
    } else if (festival && j%3!==1) {
      // Advance the same sequence in both passes so that the brass
      // collars of the following lantern always meet its paper shade.
      const cloth={kind:'cloth',color:pick(random,flags)}
      const h=.563+.225*random()
      if (pass!==far) continue
      const p=at(x-.336), q=at(x+.336)
      const e=[u+across*.143,y-h,out*h*.199]
      b.tri(p,e,[u,y,-.064],cloth)
      b.tri(e,q,[u,y,-.064],{...cloth,ao:.76})
      b.tri(p,q,[u,y,-.064],cloth)
    } else {
      const h=.214+random()*.231
      const tint={color:pick(random,lanterns),glow:1.12}
      if (pass===far) {
        wire(b,[u,y,0],[u,y-h+.045,0],.015,ink)
        if (festival) {
          post(b,u,0,y-h-.156,y-h+.096,.137,tint,.117)
          post(b,u,0,y-h-.213,y-h-.156,.063,tint,.137)
          post(b,u,0,y-h+.096,y-h+.142,.117,tint,.065)
        } else {
          b.sphere(u,y-h,0,.078,.107,.078,ember,5,3)
        }
      } else if (pass===middle) {
        const top=y-h+(festival?.132:.084)
        post(b,u,0,top,top+.069,.061,bronze,.04,5)
        if (festival) post(b,u,0,y-h-.257,y-h-.21,.046,brass,.067,5)
      }
    }
  }
}
