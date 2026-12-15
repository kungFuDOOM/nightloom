export const brass={kind:'zinc',color:0xecac55,glow:.44}
export const bronze={kind:'zinc',color:0xab6550,glow:.16}
export const velvet={kind:'cloth',color:0x811739,glow:.25}
export const ink={kind:'iron',color:0x281833,ao:.8}
export const pearl={kind:'glass',color:0xffd886,glow:1.68}
export const teal={kind:'paint',color:0x195260,glow:.32}
export const ruby={kind:'paint',color:0x561436,glow:.31}
export const milk={kind:'glass',color:0xffc681,glow:1.1}
export const sides=[-1,1]

export function panel(b,x,y,w,h,z,style) {
  const l=x-w/2,r=x+w/2,t=y+h
  b.quad([l,y,z],[r,y,z],[r,t,z],[l,t,z],style)
}

// Miter the corners of successive sections of a moulding. The depth of
// each inside edge matches the print, glass or wood set into the recess.
export function frame(b,x,y,w,h,profile) {
  let old
  for(const [inset,z,finish] of profile) {
    const l=x-w/2+inset,r=x+w/2-inset,base=y+inset,t=y+h-inset
    const edge=[[l,base,z],[r,base,z],[r,t,z],[l,t,z]]
    if(old)for(let i=0;i<4;i++) {
      const j=(i+1)%4
      b.quad(old[i],old[j],edge[j],edge[i],finish)
    }
    old=edge
  }
}

export function marque(b,x,y,w,h,z,label,title,light=.87) {
  frame(b,x,y,w,h,[[0,0],[0,z,ink],[.022,z+.016,brass],[.042,z,bronze]])
  label(title,x,y+.04,w-.08,h-.08,z,light)
}

export function pin(b,x,y,z,r=.034,style=pearl) {
  b.rod([x,y,z-.003],[x,y,z+.022],r,style,7,0,false)
}

// Thin gilding on the glazing, with a steep upper point to catch light.
export function fan(b,x,y,z,w,h,count,color) {
  for(let i=-count;i<=count;i++) {
    const a=i*1.37/count,c=Math.cos(a),s=Math.sin(a)
    const at=(r,d)=>[x+w*r*s+c*d,y+h*r*c-s*d,z]
    b.quad(at(.035,-.012),at(.035,.012),at(1,.035),at(1,-.035),color)
  }
}

export function handles(b,x,y,z,span) {
  for(const side of sides) {
    const u=x+side*span
    for(const h of [y,y+.384])
      b.rod([u,h,z-.025],[u,h,z+.07],.047,bronze,7,.025,false)
    b.rod([u,y-.028,z+.064],[u,y+.412,z+.064],.023,brass,8)
  }
}

export function bill(b,label,x,y,w,h,key) {
  frame(b,x,y,w,h,[[0,0],[0,.105,ink],[.018,.132,bronze],[.044,.136,brass],
    [.071,.122,ruby],[.089,.129,brass],[.105,.107,bronze]])
  label(key,x,y+.104,w-.208,h-.208,.107,.95)
  for(const s of sides) {
    for(const u of [x-w/2+.06,x+w/2-.06])
      pin(b,u,y+(s<0?.064:h-.064),.129,.022,brass)
  }
  // Pediment, the lock and a narrow brass lip to keep the paper dry.
  const tip=[x,y+h+.131,.065],left=[x-.31*w,y+h,.065],right=[x+.31*w,y+h,.065]
  b.tri(left,right,tip,bronze)
  b.quad(left,tip,[x,y+h+.131,0],[left[0],y+h,0],brass)
  b.quad(tip,right,[right[0],y+h,0],[x,y+h+.131,0],brass)
  b.box(x,y+h+.022,.089,w+.034,.048,.178,brass)
  b.box(x,y-.016,.075,w+.018,.04,.15,bronze)
  pin(b,x,y+.04,.132,.03,bronze)
}
