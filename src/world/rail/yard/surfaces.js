export const iron=(color,ao=1)=>({kind:'iron',color,ao})
export const brick=color=>({kind:'brick',color})
export const stone=color=>({kind:'stone',color})
export const timber=color=>({kind:'wood',color})
export const light=(color,glow)=>({kind:'light',color,glow})
export const paper={kind:'paper',color:0xffffff}
export const steel=iron(0x465365), ink=iron(0x302c42), rust=iron(0x944739)
export const teal=iron(0x396262), copper=iron(0xa66448), warm=light(0xffba75,-1.73)
export const north=Math.PI, east=Math.PI*.5
export const both=[-1,1]

// Centre of face, normal along +Z, then rotate about the vertical.
export function panel(b,x,y,z,w,h,finish,uv,yaw=0) {
  const a=w*.5,c=h*.5
  b.push(x,y,z,yaw)
  b.quad([-a,-c,0],[a,-c,0],[a,c,0],[-a,c,0],finish,uv)
  b.pop()
}

export function top(b,x,y,z,w,d,finish,uv) {
  const a=x-w*.5, c=x+w*.5, l=z+d*.5, r=z-d*.5
  b.quad([a,y,l],[c,y,l],[c,y,r],[a,y,r],finish,uv)
}

export function railing({trim:b,edge},x,y,z,width,across=false) {
  b.push(x,y,z,across?east:0)
  const n=Math.ceil(width/2.15)
  for(let i=0;i<=n;i++)b.box(width*(i/n-.5),.5,0,.048,1,.048,steel)
  for(const h of [.52,1])b.box(0,h,0,width+.08,.05,.058,h===1?teal:steel)
  b.pop()
  edge(x,y+.5,z,across ? .08 : width,1.04,across ? width : .08)
}
