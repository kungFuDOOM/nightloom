// The limestone carries ochre inclusions. Down at hand height the stone
// gives way to vitreous tile, dark enamel, bronze and rubbed brass.
export const rose = {kind:'stone',color:0xa16d5e}
export const buff = {kind:'stone',color:0xc2906a}
export const chalk = {kind:'stone',color:0xe1b486}
export const plinth = {kind:'stone',color:0x75505a}
export const slate = {kind:'stone',color:0x4c3f54}
export const iron = {kind:'iron',color:0x443444}
export const pitch = {kind:'iron',color:0x252339,ao:.67}
export const blue = {kind:'iron',color:0x40495e}
export const green = {kind:'iron',color:0x355a60}
export const copper = {kind:'zinc',color:0x58807c}
export const brass = {kind:'zinc',color:0xc88755}
export const gold = {kind:'paint',color:0xf9bc68,glow:.29}
export const milk = {kind:'light',color:0xffd49b,glow:1.14}
export const amber = {kind:'light',color:0xff9952,glow:1.28}
export const tile = {kind:'ceramic',color:0x638a87}
export const glass = {kind:'glass',color:0x465269}
export const both = [-1,1]

// Flat inlays, viewed from +Z in a facade's own coordinate system.
export function inset(b,x,y,z,w,h,style) {
  b.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],style)
}

export function slash(b,x,y,u,v,z,w,style,tip=w) {
  const len = Math.hypot(v-y,u-x)*2
  if (!len) return
  const dx=(y-v)/len, dy=(u-x)/len
  b.quad([x-w*dx,y-w*dy,z],[u-tip*dx,v-tip*dy,z],
    [u+tip*dx,v+tip*dy,z],[x+w*dx,y+w*dy,z],style)
}

export function ring(b,x,y,z,r,bore,c,n=24) {
  const point=(k,h)=>[x+h*Math.cos(k*2*Math.PI/n),y+h*Math.sin(k*2*Math.PI/n),z]
  for (let i=0; i<n; i++) {
    if (bore) b.quad(point(i,bore),point(i,r),point(i+1,r),point(i+1,bore),c)
    else b.tri([x,y,z],point(i,r),point(i+1,r),c)
  }
}

// A folded heron. Facets in the wing repeat in the copper hoods outside.
export function heron(d,x,y,z,h,mirror=1,light=chalk,shade=brass) {
  const at=(u,v,dz=0)=>[x+u*h*mirror,y+v*h,z+dz]
  d.tri(at(-1.32,-.12),at(.46,.12),at(.18,-.28),shade)
  d.tri(at(-.68,.18),at(.1,-.2),at(.45,.13),light)
  d.tri(at(-.18,-.02,.01),at(-.6,1,.01),at(.29,.11,.01),light)
  d.tri(at(-.18,-.02,.01),at(-1.1,.71,.01),at(-.6,1,.01),shade)
  d.tri(at(-.18,-.02,.01),at(-1.3,.44,.01),at(-.8,.56,.01),light)
  d.tri(at(.16,-.25),at(.43,.43),at(.61,.42),light)
  d.tri(at(.39,.26),at(.61,.42),at(1.16,.23),shade)
  d.tri(at(.14,-.22),at(-.96,-.54),at(.02,-.11),light)
  d.tri(at(.45,.33,.02),at(.54,.36,.02),at(.52,.28,.02),iron)
}

// Draw the cut ends of the letters square, the way the sign shop did.
const type = {
  A:['00 28 40','13 33'], B:['00 08 38 47 45 34 04','34 43 41 30 00'],
  E:['48 08 00 40','04 34'], F:['48 08 00','04 34'],
  I:['08 48','28 20','00 40'], K:['00 08','48 04 40'],
  L:['08 00 40'], N:['00 08 40 48'], O:['01 07 18 38 47 41 30 10 01'],
  P:['00 08 38 47 45 34 04'], R:['00 08 38 47 45 34 04','24 40'],
  S:['47 38 18 07 05 14 34 43 41 30 10 01'], T:['08 48','28 20'],
  Y:['08 24 48','24 20']
}

export function lettering(d,word,x,y,z,height,ink,tracking=.84) {
  const unit=height/8
  for (let j=0; j<word.length; j++) {
    const u=x+(j-(word.length-1)*.5)*height*tracking
    for (const path of type[word[j]] || []) {
      const pts=path.split(' ').map(p=>[u+(+p[0]-2)*unit,y+(+p[1]-4)*unit])
      for (let i=1;i<pts.length;i++) slash(d,...pts[i-1],...pts[i],z,unit*.94,ink)
    }
  }
}
