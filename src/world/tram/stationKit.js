// Vitreous signs and architectural metals common to both ends of the line.
// Draw in the plane of the wall, reading from +Z. All dimensions in metres.
export const sides=[-1,1], ground=-19.05
export const ink={kind:'iron',color:0x1d2035,ao:.79}
export const navy={kind:'paint',color:0x203253}
export const steel={kind:'iron',color:0x4e586c}
export const nickel={kind:'zinc',color:0xa9a5a2}
export const brass={kind:'zinc',color:0xc8884f}
export const gold={kind:'paint',color:0xfbb85c,glow:.29}
export const red={kind:'paint',color:0xed492f,glow:.14}
export const oxide={kind:'iron',color:0x934338}
export const cream={kind:'paint',color:0xffe7bd,glow:.41}
export const teal={kind:'iron',color:0x356563}
export const copper={kind:'zinc',color:0x549790}
export const mint={kind:'paint',color:0x98cfb9}
export const glass={kind:'glass',color:0x405173}
export const sky={kind:'glass',color:0x6886a1,glow:.17}
export const warm={kind:'glass',color:0xf9ac6a,glow:-.83}
export const lamp={kind:'light',color:0xffce86,glow:1.22}
export const neon={kind:'light',color:0x87fff3,glow:1.31}
export const dot={kind:'light',color:0xff4c22,glow:1.71}
export const clay={kind:'brick',color:0x9c4d38}
export const stone={kind:'stone',color:0xdab38c}
export const granite={kind:'stone',color:0x7b6162}

export function plate(b,x,y,z,w,h,c,skew=0) {
  b.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],
    [x+w/2+skew,y+h/2,z],[x-w/2+skew,y+h/2,z],c)
}

export function tread(b,x,y,z,w,d,c) {
  b.quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],
    [x+w/2,y,z-d/2],[x-w/2,y,z-d/2],c)
}

export function pin(b,x,y,z,r,c,n=16) {
  const at=i=>[x+r*Math.cos(2*Math.PI*i/n),y+r*Math.sin(2*Math.PI*i/n),z]
  for(let i=1;i<n-1;i++)b.tri(at(0),at(i),at(i+1),c)
}

// A condensed grotesque for firing onto enamel. Squared curves, sloping
// middle bars on the digits, and slightly wider advances in the capitals.
const loop='020729698782602002'
const forms={
  A:'00395980 1363', B:'00095988765505 5584825000', C:'8769290702206082',
  D:'00094987824000', E:'79090070 0565', F:'790900 0565', G:'87692907022060828555',
  H:'0900 8980 0585', I:'1979 4940 1070', J:'298982602002',
  K:'0009 8903 3580', L:'090080', M:'0009 094389 8980', N:'0009 0980 8089',
  O:loop, P:'000969878664 0464', Q:loop+' 4380',
  R:'000969878664 0464 4480', S:'876929070625658382602002', T:'0989 4940',
  U:'090220608289', V:'0940 4089', W:'0920 2044 4460 6089', X:'0980 0089', Y:'094589 4540',
  Z:'0989 8900 0080',
  0:loop, 1:'174940 1070', 2:'0729698786 8600 0080',
  3:'096987765583826000 2555', 4:'60690383', 5:'890905658382602001',
  6:'8769290702206082652514', 7:'0989 8930', 8:'256586876929070625 256583826020020325',
  9:'846424060729698782602001', '-':'1575'
}
// Mitre the corners so the two edges of the stroke stay continuous.
function stroke(b,path,x,y,z,w,h,half,c) {
  const points=[]
  for(let i=0;i<path.length;i+=2) {
    points.push([x+(path[i]/8-.5)*w,y+(path[i+1]/9-.5)*h])
  }
  const end=points.length-1
  const closed=path.slice(0,2)===path.slice(-2)
  function dir(j) {
    const dx=points[j+1][0]-points[j][0],dy=points[j+1][1]-points[j][1]
    const k=1/Math.hypot(dx,dy)
    return [dx*k,dy*k]
  }
  let l,r
  for(let i=0;i<=end;i++) {
    const [u,v]=points[i]
    const [a,t]=dir(i===0?closed?end-1:0:i-1)
    const [d,f]=dir(i===end?closed?0:end-1:i)
    const k=half/Math.max(.68,1+a*d+t*f)
    const dx=k*(t+f),dy=k*(a+d)
    const cap=closed?0:i===0?-half:i===end?half:0
    const p=[u+cap*a+dx,v+cap*t-dy,z],q=[u+cap*a-dx,v+cap*t+dy,z]
    if(i)b.quad(l,p,q,r,c)
    l=p;r=q
  }
}

export function type(b,str,x,y,z,width,height,c,weight=.144) {
  const pitch=width/str.length
  const w=pitch*.594,h=height*.86,t=.5*Math.min(height*weight,pitch*.207)
  for(let i=0;i<str.length;i++) {
    const glyph=forms[str[i]]
    if(!glyph)continue
    const u=x+(i+.5-str.length*.5)*pitch
    for(const path of glyph.split(' '))stroke(b,path,u,y,z,w,h,t,c)
  }
}
