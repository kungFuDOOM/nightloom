// The drawn line lies on the work surface. Use the intersection of the
// two edges at a corner so a pen can turn without any overlapping faces.
export function stroke(b,y,width,style,points) {
  let a,c,nx,nz
  for(let i=0;i<points.length;i++){
    const [x,z]=points[i]
    const [u,v]=points[i+1]??points[i]
    const span=Math.hypot(u-x,v-z)
    const dx=span?(v-z)/span:nx, dz=span?(x-u)/span:nz
    nx??=dx
    nz??=dz
    const scale=width*.5/Math.max(.55,1+nx*dx+nz*dz)
    const rx=(nx+dx)*scale, rz=(nz+dz)*scale
    const l=[x-rx,y,z-rz],r=[x+rx,y,z+rz]
    if(i)b.quad(a,l,r,c,style)
    a=l
    c=r
    nx=dx
    nz=dz
  }
}

const figures=[
  [[0,0],[.77,.02],[.82,1.51],[.13,1.53],[0,0]],
  [[.04,.42],[.46,0],[.52,1.54]],
  [[.04,.31],[.28,.02],[.68,.05],[.79,.54],[.02,1.49],[.91,1.5]],
  [[0,.08],[.81,.03],[.35,.71],[.8,.8],[.79,1.26],[.58,1.52],[.06,1.44]],
  [[.78,1.51],[.72,0],[0,1.01],[.99,.98]],
  [[.89,.04],[.12,0],[.04,.7],[.7,.68],[.84,1.3],[.58,1.5],[0,1.42]],
  [[.72,0],[.28,.31],[.04,.9],[.19,1.44],[.74,1.52],[.88,.94],[.66,.72],[.03,.88]],
  [[0,.01],[.85,0],[.28,1.5]],
  [[.11,.04],[.73,0],[.8,.42],[.04,1.13],[.18,1.51],[.77,1.4],[.77,.98],[.05,.48],[.11,.04]]
]

export function numeral(b,x,y,z,digit,size,style) {
  stroke(b,y,size*.165,style,figures[digit].map(([u,v])=>[x+size*(u-.42),z+size*(v-.75)]))
}
