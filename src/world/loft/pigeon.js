import { BufferGeometry, Float32BufferAttribute, Vector3 } from 'three'

// In centimetres, bill along +Z. Sections are [height, depth, half width,
// half depth]. A collar concealed under the chin lets the head swivel
// through a whole preening arc without corkscrewing the neck plumage.
const profile = [
  [4.2,-1.8,.35,.4], [4.65,-1.5,2.6,4.5], [5.65,-1.4,4.3,7.3],
  [7.25,-1.5,5.17,9.65], [9.5,-1,5.85,10.6], [11.8,-.05,5.92,10.6],
  [13.7,1.3,5.52,9.55], [15.1,3.38,4.96,7.44], [16.35,5.19,4.26,5.51],
  [17.7,6.15,3.72,4.37], [18.95,6.96,3.19,3.92], [20.08,7.97,2.81,3.07],
  [20.82,8.31,1.63,1.73], [21.12,8.48,.05,.11]
]
const head = [
  [18.04,8.1,.33,.62],[18.48,8,1.71,1.93], [19.19,7.86,2.57,2.82], [20.2,7.78,2.99,3.45],
  [21.6,8.46,2.94,3.37], [22.7,8.68,2.66,3.05], [23.65,8.57,2.16,2.32],
  [24.26,8.72,1.14,1.45], [24.46,8.78,.05,.08]
]

// Each strip describes the wing's two edges and its camber at rest, and
// the corresponding station in flight. The wrist falls at the second bar.
const wing = [
  [3.61,10.63,6.91, 3.8,14.18,6.72,1.39, 2.4,13.5,4.2,-7.2],
  [4.2,8.44,4.22, 2.7,15.98,4.87,2.69, 5.9,13.91,5.8,-10.8],
  [4.22,7.63,1.41, 1.56,16.37,2.13,3.77, 8.9,14.4,6.4,-11.4],
  [3.86,7.02,-2.44, .74,15.94,-1.23,4.44, 11.9,14.95,6.5,-12.2],
  [3.43,7.16,-5.46, .68,14.96,-4.17,4.19, 14.1,15.18,7.14,-12.4],
  [3.61,7.24,-7.67, .58,13.5,-7.15,3.58, 16.7,15.41,7.6,-12.52],
  [3.32,7.11,-9.38, .52,12.46,-8.94,2.61, 18.8,15.43,7.3,-12.73],
  [3.2,6.84,-10.88, .44,11.47,-10.67,1.82, 21.3,15.17,6.55,-12.83]
]
const fingers = [[35.88,3.42],[37.12,.15],[36.63,-2.48],[34.57,-5.93],
  [31.95,-8.48],[29.08,-10.2],[26.41,-11.56],[23.78,-12.74],[21.28,-13.14]]
const {sin,cos,PI} = Math
const mix = (a,b,t)=>a+(b-a)*t
const flat = [496,25]

export function pigeon(small=false) {
  const positions=[], colors=[], surfaces=[], uv=[], indices=[], spread=[], open=[]
  const vertex=(p, c=0xffffff, [u,v]=flat, part=0, f=p) => {
    positions.push(...p)
    spread.push(...f)
    open.push(...f,part)
    uv.push(u/1024,1-v/1024)
    surfaces.push(0,0,1)
    colors.push((c>>16)/255,((c>>8)&255)/255,(c&255)/255)
    return positions.length/3-1
  }
  const quad=(a,b,c,d,side=1)=>{
    if(side>0) indices.push(a,b,c,a,c,d)
    else indices.push(a,c,b,a,d,c)
  }
  // Successive rings form a smooth surface except at cut edges.
  const bands=(m,n,fn,side=1) => {
    let prior
    for(let j=0;j<=n;j++){
      const row=[]
      for(let i=0;i<=m;i++){
        row.push(fn(i/m,j/n,i,j))
        if(i*j) quad(prior[i-1],prior[i],row[i],row[i-1],side)
      }
      prior=row
    }
  }
  function hull(sections,part){
    bands(small?6:20,sections.length-1,(u,v,i,j)=>{
      const [y,z,w,d]=sections[j], a=u*2*PI
      return vertex([sin(a)*w,y,z+cos(a)*d],0xffffff,[16+440*Math.min(u,1-u),240-8.9*y],part)
    })
  }
  hull(small?[0,3,5,7,9,11,13].map(i=>profile[i]):profile,0)
  hull(small?[0,3,5,8].map(i=>head[i]):head,5)
  // The upper mandible curves down past the lower one. The pale bump
  // above the hinge is the cere.
  const bill=[[11,20.71,1.11,1.08],[12,20.84,.95,.88],[12.83,20.78,.74,.65],
    [13.89,20.58,.53,.54],[14.73,20.26,.31,.37],[14.94,19.89,.08,.04]]
  if(!small){
    bands(10,bill.length-1,(u,v,i,j)=>{
      const [z,y,w,h]=bill[j],a=u*PI*2
      const c= i===3||i===7?0x14102b:i<3||i>7?0x665872:0x43374c
      return vertex([w*sin(a),y+h*cos(a),z],c,flat,5)
    },-1)
    const cere=[[11.2,21.23,1.15,.77],[11.98,21.43,.94,.73],[12.68,21.41,.76,.51],[13.14,21.18,.25,.19]]
    bands(8,cere.length-1,(u,v,i,j)=>{
      const [z,y,w,h]=cere[j],a=u*PI*2
      return vertex([w*sin(a),y+h*cos(a),z],j===1&&(i===2||i===6)?0x63566d:0xffefd4,flat,5)
    },-1)
  } else {
    const p=vertex([0,20,15],0xb38c8a,flat,5)
    const a=vertex([-1.3,20,10],0x8d7783,flat,5), b=vertex([1.3,20,10],0x8d7783,flat,5), c=vertex([0,22,11],0xfff0e5,flat,5)
    indices.push(a,b,p,b,c,p,c,a,p)
  }

  // A tiny tapered cylinder for the hock and splayed toes.
  function bone(a,b,r,q,col) {
    const start=new Vector3(...a), end=new Vector3(...b)
    const axis=end.clone().sub(start).normalize()
    const side=new Vector3(1,0,0).cross(axis).normalize()
    const fwd=axis.clone().cross(side)
    bands(4,1,(u,v)=>{
      const p=(v?end:start).clone()
      const radius=v?q:r
      p.addScaledVector(side,radius*cos(u*PI*2)).addScaledVector(fwd,radius*sin(u*PI*2))
      return vertex(p.toArray(),col,flat,2)
    })
  }

  for(const s of [-1,1]) {
    if(!small) {
      // Dark ink socket, copper iris, almost black pupil and a wet glint.
      // Ring normals aim slightly forward along the bill.
      const rings=[[.833,2.64,0x201c37],[.715,2.8,0x16162e],[.63,2.9,0xf29954],
        [.415,3,0xffae42],[.359,3.04,0x100e2a],[.012,3.16,0x0c0a21]]
      bands(12,rings.length-1,(u,v,i,j)=>{
        const [r,d,c]=rings[j],a=u*PI*2
        return vertex([s*(d-.27*r*sin(a)),21.49+r*cos(a),9.51+r*sin(a)],c,flat,3)
      },s)
      const glint=(x,y,z)=>vertex([x*s,y,z],0xfff9df,flat,3)
      quad(glint(3.15,21.65,9.37),glint(3.13,21.85,9.38),
        glint(3.08,21.8,9.59),glint(3.12,21.59,9.55),s)
      const x=s*1.9,z=s*.54,ankle=[x,.34,z]
      bone([x,6.36,-.94],[x,3.19,-1.67],.78,.41,0xb24f52)
      bone([x,3.22,-1.65],ankle,.43,.32,0xe17265)
      bone([x,.59,z-.1],[x,.13,z+.36],.43,.27,0xe87766)
      // Aluminium registration band with a small enamel strip.
      if(s>0) {
        bone([x,3.01,-1.55],[x,2.11,-1.03],.58,.56,0x7ac9c6)
        bone([x,2.29,-1.09],[x,2.12,-1],.58,.56,0xffca70)
      }
      for(const [dx,dz] of [[-1.62,2.2],[.14,3.35],[1.85,2.21],[-.3,-1.92]]){
        const knuckle=[x+s*dx*.77,.24,z+dz*.74],tip=[x+s*dx,.17,z+dz]
        bone(ankle,knuckle,.28,.19,0xe5836d)
        bone(knuckle,tip,.2,.137,0xcf515e)
        bone(tip,[x+s*dx*1.12,.046,z+dz*1.13],.15,.02,0x3c273e)
      }
    }

    function quill(row,t){
      const [a,b,c,d,e,f,curve,x,y,front,rear]=wing[row]
      const h=Math.sin(t*PI)
      const p=[s*(mix(a,d,t)+h*curve),mix(b,e,t)+.79*h,mix(c,f,t)-.28*h]
      const extended=[x*s,y+1.46*h-.74*t,mix(front,rear,t)]
      return [p,extended]
    }
    const rows=small?[0,2,5,7]:[0,1,2,3,4,5,6,7]
    bands(rows.length-1,small?2:8,(u,v,i)=>{
      const j=rows[i], [p,f]=quill(j,v)
      return vertex(p,0xffffff,[19+39*j,474-215*v],1,f)
    },s)
    // Individually tapered primaries. In flight the tips lag the carpus,
    // opening a fine sawtooth silhouette against the sky.
    const n=small?4:8
    for(let i=0;i<n;i++){
      const [x1,z1]=fingers[i*(8/n)], [x2,z2]=fingers[(i+1)*(8/n)]
      bands(small?1:4,small?1:2,(u,v)=>{
        const k=(i+v)/n, [a,b]=quill(7,k)
        const h=small?u:[0,.46,.71,.92,1][u*4]
        const inset=small?0:u===1?.53:u>.7?.046:0
        const vtip=mix(v,.5,inset), t=(i+vtip)/n
        const tip=[s*(2.66-2.24*t),5.01+3.13*t,-19.93+7.3*t*t]
        const end=[mix(x1,x2,vtip)*s,14.6-.91*t,mix(z1,z2,vtip)]
        const p=a.map((v,j)=>mix(v,tip[j],h))
        const f=b.map((v,j)=>mix(v,end[j],h))
        f[1]+=.58*sin(h*PI)
        if(u===1 && v===.5) { p[2]-=.21; f[0]+=.37*s }
        return vertex(p,0xffffff,[292+177*u,474-215*k],1,f)
      },s)
    }
  }
  // White-edged tail, each spoke opens sideways on the braking stroke.
  const n=small?3:10
  for(let i=0;i<n;i++){
    const t=(i+.5)/n*2-1
    bands(small?1:2,small?1:2,(u,v)=>{
      const q=(i+v)/n*2-1
      const p=[q*(2+1.49*u),9.65-5.49*u-.46*q*q,-6.91-u*(14.69-.86*t*t)]
      const f=[q*(2+7*u),p[1]-1.8*q*q*u,p[2]+t*t*1.94*u]
      if(u===1 && v===.5) { p[2]-=.32; f[2]-=.32 }
      return vertex(p,0xffffff,[277+q*92+92,18+177*u],4,f)
    },-1)
  }
  const geo=new BufferGeometry()
  const attribute=(array,size=3)=>new Float32BufferAttribute(array,size)
  geo.setAttribute('position',attribute(positions))
  geo.setAttribute('color',attribute(colors))
  geo.setAttribute('surface',attribute(surfaces))
  geo.setAttribute('uv',attribute(uv,2))
  geo.setAttribute('feather',attribute(open,4))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const extended=new BufferGeometry()
  extended.setIndex(geo.index)
  extended.setAttribute('position',attribute(spread))
  extended.computeVertexNormals()
  geo.setAttribute('extendedNormal',extended.getAttribute('normal'))
  return geo
}
