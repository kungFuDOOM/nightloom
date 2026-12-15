export const brass={color:0xbe8851,kind:'zinc'}
export const gold={color:0xffcf82,kind:'zinc'}
export const copper={color:0x885044,kind:'iron'}
export const patina={color:0x4d8180,kind:'iron'}
export const charcoal={color:0x332936,kind:'iron'}
export const bronze={color:0x594047,kind:'iron'}
export const oyster={color:0xccb697,kind:'stone'}
export const jade={color:0x275157,kind:'ceramic'}
export const slate={color:0x474058,kind:'stone'}
export const pearl={color:0xd4cad0,kind:'zinc'}
export const umber={color:0x886353,kind:'stone'}
export const lit={color:0xffc57c,glow:-1.16,kind:'glass'}
export const glint={color:0xffdb98,glow:1.38,kind:'glass'}
export const pane={color:0x464159,glow:-.38,kind:'glass'}
export const signal={color:0xff635d,glow:1.61}
export const signs={color:0xffe8cd,glow:-.8,kind:'ceramic'}
export const clockface={color:0xfff3e4,glow:-1.08,kind:'ceramic'}

// Vertical print and inlays, seen from outside (+Z).
export function panel(b,x,y,z,w,h,c,uv) {
  const l=x-w/2,r=x+w/2,a=y-h/2,t=y+h/2
  b.quad([l,a,z],[r,a,z],[r,t,z],[l,t,z],c,uv)
}

// A stroke on a vertical painted or engraved surface.
export function mark(b,x,y,u,v,z,width,c,end=width) {
  const w=(v-y)/(2*Math.hypot(v-y,u-x))
  const h=(x-u)/(2*Math.hypot(v-y,u-x))
  b.quad([x+w*width,y+h*width,z],[u+w*end,v+h*end,z],
    [u-w*end,v-h*end,z],[x-w*width,y-h*width,z],c)
}
