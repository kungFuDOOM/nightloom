import { BufferGeometry, Float32BufferAttribute } from 'three'

// A silver mantle, two white mirrors on ink-black primaries and the
// narrow ochre band just behind a ring-bill's hook. Forward is +Z.
const ink=0x262239, slate=0x777b99, cream=0xffecd2, oyster=0xebdecd
const body=[
  // depth, rise, half width, half height, crown, keel
  [-.223,.007,.022,.016,slate,oyster],
  [-.141,.005,.057,.047,slate,0xad9baa],
  [-.046,.002,.081,.068,0x7c839a,0xd1bfc3],
  [.06,.006,.076,.067,0x8b96aa,oyster],
  [.136,.022,.055,.05,0xd8d5d4,oyster],
  [.182,.045,.041,.047,0xd4d6e3,0xccc0c7],
  [.225,.063,.045,.046,cream,oyster],
  [.257,.064,.033,.029,cream,0xe7ccaf],
  [.267,.059,.023,.017,0xeaad52,0xe18b4a],
  [.303,.058,.01,.011,ink,0x6b4142],
  [.309,.057,.01,.012,ink,0x794541],
  [.323,.051,.003,.004,0xffb240,0xd55439]
]
const mantles=[
  // distance from spine, camber, leading and trailing edges, flecks
  [.014,.036,.084,-.154,0x8287a2,slate,oyster],
  [.155,.062,.057,-.166,0x969db4,0x848aa4,cream],
  [.259,.075,.062,-.142,0xa8adc4,0x9197ae,oyster],
  [.388,.089,.078,-.111,0xc0bbbf,0x9094af,cream],
  [.474,.088,.064,-.106,0x9da5c2,0x787895,0xc0bcc0],
  [.531,.064,.031,-.123,0x8688a6,0x585976,0x493e55],
  [.587,.039,.003,-.133,0x4a506a,0x373650,0x383854],
  [.671,-.003,-.053,-.16,ink,0x353047,ink],
  [.713,-.021,-.091,-.167,0x6f6780,0xb3a9b2,ink],
  [.733,-.033,-.12,-.164,ink,0x4c435d,ink],
  [.751,-.041,-.151,-.159,oyster,0xf4e6d6,0x9497b7]
]

export function gull() {
  const p=[],uv=[],colors=[],index=[],surface=[]
  function vertex(x,y,z,c,wing=0){
    p.push(x,y,z)
    colors.push((c>>16)/255,((c>>8)&255)/255,(c&255)/255)
    uv.push(wing,0)
    surface.push(0,0,1)
    return p.length/3-1
  }
  function quad(a,b,c,d,side=1){
    if(side>0)index.push(a,b,c,a,c,d)
    else index.push(a,c,b,a,d,c)
  }
  // Rings of the keel turn into the white cheek, then the bill.
  for(let j=0;j<body.length;j++){
    const [z,y,w,h,top,base]=body[j]
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4
      const n=vertex(w*Math.cos(a),y+h*Math.sin(a),z,i>0&&i<4?top:base)
      if(j) {
        const next=i===7?n-7:n+1
        quad(n-8,next-8,next,n)
      }
    }
  }
  for(let i=1;i<7;i++){
    const end=body.length*8-8
    index.push(0,i+1,i,end,end+i,end+i+1)
  }
  for(const side of [-1,1]){
    const eye=vertex(.047*side,.065,.222,ink)
    const brow=vertex(.045*side,.078,.233,ink)
    const tip=vertex(.044*side,.064,.239,ink)
    index.push(eye,brow,tip)
    // A short squared fan trails under the tips of the secondaries.
    const a=vertex(.011*side,.028,-.126,slate)
    const b=vertex(.052*side,.019,-.15,0x93919f)
    const c=vertex(.1*side,.005,-.298,cream)
    const d=vertex(0,.013,-.315,0xe8e0dc)
    quad(a,b,c,d,side)

    // Three strips give a curved pressure surface. The pale selvedge
    // disappears at the wrist and comes back at the very last feather.
    for(let j=0;j<mantles.length;j++){
      const [x,y,front,rear,rim,wash,edge]=mantles[j]
      const mid=front+.41*(rear-front)
      const n=vertex(side*x,y,front,rim,1)
      vertex(side*x,y+.015,mid,wash,1)
      vertex(side*x,y-.004,rear+.019, wash,1)
      vertex(side*x,y-.014,rear,edge,1)
      if(j)for(let i=0;i<3;i++)quad(n+i-4,n+i,n+i+1,n+i-3,side)
    }
    // Two separated flight feathers cut into the trailing edge.
    for(const [x,y,z,c] of [[.683,-.023,-.197,ink],[.617,.007,-.183,0x403650]]){
      const a=vertex((x-.062)*side,y+.017,z+.064,c,1)
      const b=vertex((x+.008)*side,y+.005,z+.048,c,1)
      const d=vertex((x+.022)*side,y-.014,z,0x756879,1)
      const e=vertex((x-.01)*side,y-.009,z+.009,c,1)
      quad(a,b,d,e,side)
    }
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(p,3))
  g.setAttribute('color',new Float32BufferAttribute(colors,3))
  g.setAttribute('surface',new Float32BufferAttribute(surface,3))
  g.setAttribute('uv',new Float32BufferAttribute(uv,2))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

export const bendDecl=/* glsl */`
  attribute vec4 stroke;
  mat2 liftWing(float a){
    return mat2(cos(a),sin(a),-sin(a),cos(a));
  }
`

export const bend=/* glsl */`
  vec3 p=position;
  vec3 n=normal;
  if(uv.x>.5){
    float side=sign(p.x);
    float outer=smoothstep(.22,.491,abs(p.x));
    mat2 wrist=liftWing(side*outer*stroke.y);
    mat2 arm=liftWing(side*stroke.x+stroke.z);
    vec2 elbow=vec2(.37*side,.088), shoulder=vec2(side*.028,.04);
    p.xy=wrist*(p.xy-elbow)+elbow;
    p.xy=arm*(p.xy-shoulder)+shoulder;
    p.z-=.046*outer*abs(stroke.x);
    n.xy=arm*wrist*n.xy;
  }
  wp=(instanceMatrix*vec4(p,1.)).xyz;
  norm=normalize(mat3(instanceMatrix)*n);
  vec3 toGull=wp-cameraPosition;
  float counter=smoothstep(.45,.98,dot(normalize(toGull),sun));
  pigment*=mix(vec3(1.),vec3(.51,.49,.63),counter*(1.-night))*stroke.w;
`
