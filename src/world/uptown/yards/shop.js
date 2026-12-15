export const signs=[-1,1]
export const ink={kind:'iron',color:0x323348}, rim={kind:'zinc',color:0xc4b79c}
export const iron={kind:'iron',color:0x486076}, sea={kind:'paint',color:0x34717c}
export const yellow={kind:'paint',color:0xf5b745}, red={kind:'paint',color:0xd44f37}
export const bulb={kind:'light',color:0xffbc6d,glow:-1.7}
export const pine={kind:'wood',color:0xb47754}
export const paper={kind:'paint',color:0xffffff}

export function face(b,x,y,z,w,h,style,uv) {
  const a=x-w*.5,c=x+w*.5,d=y-h*.5,e=y+h*.5
  b.quad([a,d,z],[c,d,z],[c,e,z],[a,e,z],style,uv)
}

export function flat(b,x,y,z,w,d,style,uv) {
  const l=x-w*.5,r=x+w*.5,a=z+d*.5,c=z-d*.5
  b.quad([l,y,a],[r,y,a],[r,y,c],[l,y,c],style,uv)
}
