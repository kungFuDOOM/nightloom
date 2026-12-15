import {ShapeUtils, Vector2} from 'three'
import {rng} from '../../batch.js'

const paint=color=>({kind:'paint',color})
const navy=paint(0x1b2a42), mint=paint(0x66b59e), bone=paint(0xffedbd)
const gold=paint(0xffb837), orange=paint(0xf57126), coral=paint(0xb63d24)
const tau=2*Math.PI

// Cut the old signwriter's shapes into the floor. Near the parapet the
// same lettering is stencilled on the canvas attached to the backstop.
function shape(b,point,style,pts,holes=[]){
  const verts=pts.concat(...holes)
  const contour=ps=>ps.map(p=>new Vector2(...p))
  for(const [i,j,k] of ShapeUtils.triangulateShape(contour(pts),holes.map(contour))){
    b.tri(point(...verts[i]),point(...verts[k]),point(...verts[j]),style)
  }
}
const letters=[
  [[8,0],[1,0],[0,1],[0,9],[1,10],[8,10],[8,7],[6,7],[6,8],[2.7,8],[2.7,2],[6,2],[6,3],[8,3]],
  [[0,0],[5,0],[5,1.7],[3.85,1.7],[3.85,8.3],[5,8.3],[5,10],[0,10],[0,8.3],[1.15,8.3],[1.15,1.7],[0,1.7]],
  [[0,0],[8,0],[8,3.1],[6.4,3.1],[6.4,1.85],[5.35,1.85],[5.35,10],[2.65,10],[2.65,1.85],[1.6,1.85],[1.6,3.1],[0,3.1]],
  [[0,0],[6.7,0],[8,1.3],[8,5],[6.8,6],[8.36,10],[5.31,10],[4,6.3],[2.74,6.3],[2.74,10],[0,10]],
  [[0,0],[2.7,0],[2.7,7.94],[5.3,7.94],[5.3,0],[8,0],[8,8.6],[6.6,10],[1.4,10],[0,8.6]],
  [[8,3],[5.6,3],[5.6,2],[2.7,2],[2.7,3.5],[6.95,4.55],[8,5.62],[8,8.79],[6.79,10],[1.21,10],[0,8.79],[0,7],[2.5,7],[2.5,8],[5.3,8],[5.3,6.46],[1,5.42],[0,4.38],[0,1.21],[1.21,0],[6.79,0],[8,1.21]]
]
export function citrus(b,place,colour=bone){
  for(let i=0;i<letters.length;i++){
    const letter=(u,v)=>place((i*9.41+(i===1?1.43:0)+u-27.52)+(5-v)*.117,v-5)
    shape(b,letter,colour,letters[i],i===3?[[[2.7,2],[5.33,2],[5.33,4.37],[2.7,4.37]]]:[])
  }
}

function emblem(b){
  const centre=3.586
  const point=(x,z,h)=>[x*1.112,h,centre+z*1.112]
  const cut=(y,c,pts)=>shape(b,(x,z)=>point(x,z,y),c,pts)
  const disc=(r,h,c)=>{
    const ring=[]
    for(let i=0;i<32;i++)ring.push([r*Math.cos(tau*i/32),r*Math.sin(tau*i/32)])
    cut(h,c,ring)
  }
  // Swept feather tips, clipped shadows and a short stripe in each wing.
  for(const j of [-1,1]){
    const wing=(h,c,...pairs)=>cut(h,c,pairs.map(([x,z])=>[x*j,z]))
    wing(.029,navy,[.69,-.578],[3.386,-.955],[3.054,-.422],[2.754,-.384],
      [2.571,-.061],[2.251,-.035],[2.01,.317],[1.715,.33],[1.431,.68],[.638,.618])
    for(let k=0;k<4;k++){
      const a=.126*k*k-.865*k+3.23,h=-.548+k*.289
      wing(.035,bone,[.743,h],[a,h-(a-.74)*.128],[a-.215,h+.263-(a-.74)*.126],[.815,h+.229])
    }
    wing(.04,mint,[.849,-.31],[2.603,-.544],[2.334,-.375],[.91,-.197])
    wing(.04,mint,[.88,.074],[1.917,.016],[1.681,.137],[.848,.237])
    wing(.034,gold,[3.393,.01],[3.492,.176],[3.693,.207],[3.513,.288],[3.384,.496],
      [3.298,.321],[3.095,.296],[3.281,.193])
    wing(.034,bone,[2.169,.533],[3.107,.473],[2.898,.616],[2.134,.644])
  }
  // The ellipse is split where the ball occludes it, so the tail runs
  // behind the wings while the leading stroke cuts across the leather.
  function sweep(start,end,h,r,t,c,n){
    const arc=(i,s)=>{
      const a=(start+(end-start)*i/n)*Math.PI
      const x=(1.969+s)*Math.cos(a)
      return point(x,(.502+s)*Math.sin(a)-.316*x,h)
    }
    for(let i=0;i<n;i++){
      const a=r+(t-r)*i/n,z=r+(t-r)*(i+1)/n
      b.quad(arc(i,-a),arc(i+1,-z),arc(i+1,z),arc(i,a),c)
    }
  }
  sweep(.956,1.985,.041,.036,.102,gold,26)
  disc(1.079,.042,navy)
  disc(1.012,.046,bone)
  disc(.956,.05,orange)
  const crescent=[]
  for(let i=0;i<=15;i++){
    const a=-.125+i*.194
    crescent.push([.947*Math.cos(a),.947*Math.sin(a)])
  }
  crescent.push([-.621,.589],[-.371,.685],[-.02,.69],[.38,.57],[.755,.264])
  cut(.053,coral,crescent)
  cut(.054,gold,[[-.862,-.198],[-.706,-.536],[-.482,-.735],[-.11,-.862],[.295,-.846],
    [-.226,-.667],[-.596,-.429]])
  // Four leather seams, rotated a few degrees off the axis of the court.
  const seam=(curve,width,n)=>{
    const path=(i,side)=>{
      const [x,z]=curve(i/n,side*width)
      return point(.948*x+.317*z,.948*z-.317*x,.057)
    }
    for(let i=0;i<n;i++)b.quad(path(i,1),path(i+1,1),path(i+1,-1),path(i,-1),navy)
  }
  seam((t,s)=>[1.917*(t-.5),s-.173*Math.sin(Math.PI*t)],.044,12)
  seam((t,s)=>[.133*Math.sin(Math.PI*t)-s,1.917*(t-.5)],.041,12)
  for(const j of [-1,1])seam((t,s)=>[j*(.819-.336*Math.sin(t*Math.PI))-s,1.007*(t-.5)],.042,10)
  cut(.056,navy,[[.33,-.845],[.511,-1.064],[.957,-1.288],[1.401,-1.254],[1.104,-.921],[.728,-.824]])
  cut(.06,mint,[[.456,-.902],[.832,-1.184],[1.247,-1.213],[1.021,-.98],[.804,-.902]])
  cut(.062,navy,[[.514,-.872],[.91,-1.089],[1.118,-1.131],[.72,-.867]])
  sweep(-.012,1.027,.061,.147,.039,navy,28)
  sweep(-.012,1.027,.065,.086,.021,gold,28)
  sweep(.021,.58,.068,.022,.005,bone,14)

  const text=(x,z)=>[x*.075,.042,5.416+z*.071]
  citrus(b,(x,z)=>[x*.075+.037,.034,5.47+z*.071],navy)
  citrus(b,text)
  for(const j of [-1,1]){
    cut(.038,orange,[[j*2.12,1.509],[j*3.74,1.606],[j*2.17,1.694]])
    cut(.038,bone,[[j*2.117,1.762],[j*3.181,1.778],[j*2.084,1.837]])
  }
}

export function courtPaint(b){
  const random=rng(85747)
  const blue={kind:'asphalt',color:0x1b5765}, deep={kind:'asphalt',color:0x253f51}
  const key=paint(0xce5127),teal=paint(0x227977),old=paint(0xe0884c)
  function patch(x,y,z,w,d,c){
    const l=x-w*.5,r=x+w*.5,t=z-d*.5,f=z+d*.5
    b.quad([l,y,f],[r,y,f],[r,y,t],[l,y,t],c)
  }
  function bow(z,r,h,w,start,length,n,colour,skip=false){
    const point=(k,dr)=>{
      const a=start+length*k/n
      return [(r+dr)*Math.sin(a),h,z+(r+dr)*Math.cos(a)]
    }
    for(let i=0;i<n;i++){
      if(skip&&i%3===0)continue
      b.quad(point(i,-w),point(i,w),point(i+1,w),point(i+1,-w),colour)
    }
  }
  // The apron, the three point paint, then the faded lane left over from
  // the previous summer's narrower key.
  patch(0,.017,0,13.6,12.8,deep)
  patch(0,.022,0,12.95,12.11,blue)
  patch(0,.027,-5.29,12.04,1.517,teal)
  const at=i=>[6.02*Math.sin(i*Math.PI/54),.027,6.02*Math.cos(i*Math.PI/54)-4.54]
  for(let k=-27;k<27;k++)b.tri(at(k),at(k+1),[0,.027,-4.54],teal)
  patch(0,.034,-3.287,4.298,5.502,key)
  patch(0,.039,-4.451,3.223,3.165,paint(0xde632f))
  const stripe=.052
  for(const j of [-1,1]){
    patch(j*6.483,stripe,0,.087,12.184,bone)
    patch(0,stripe,j*6.053,12.907,.087,bone)
    patch(j*6.697,.032,0,.075,12.745,orange)
    patch(0,.032,j*6.303,13.304,.082,orange)
    patch(j*6.014,stripe,-5.302,.091,1.465,bone)
    patch(j*2.153,stripe,-3.284,.092,5.495,bone)
    patch(j*1.722,.046,-3.885,.038,3.996,old)
    for(let k=0;k<4;k++)patch(j*2.309,stripe,-4.845+k*1.162,.212,k?.089:.291,bone)
    for(let k=0;k<3;k++)patch(j*6.157,.039,4.837+k*.284,.317,.104,k===1?bone:gold)
  }
  patch(0,stripe,-.534,4.301,.1,bone)
  bow(-4.54,6.014,stripe,.046,-Math.PI/2,Math.PI,54,bone)
  bow(-.534,1.728,stripe,.047,-Math.PI/2,Math.PI,25,bone)
  bow(-.534,1.728,.048,.034,Math.PI/2,Math.PI,24,old,true)
  bow(-4.54,1.231,stripe,.043,-Math.PI/2,Math.PI,21,bone)
  bow(-4.54,1.116,.047,.019,-Math.PI/2,Math.PI,21,gold)
  emblem(b)

  // Worn brush ends, shoe rubber and flakes in the high-traffic strips.
  // The longest marks follow a change of direction at either elbow.
  const repairs=[[4.643,-2.272,.86,.517],[-4.6,3.437,1.651,.926],[-3.58,-4.152,1.597,.306],
    [5.55,2.035,.804,.266],[1.327,-1.21,.473,.347]]
  for(const [x,z,w,d] of repairs){
    const a=x-w/2,c=z-d/2
    const surface=x===1.327?key:z<0?teal:blue
    const c1={...surface,ao:.86}
    patch(x,.043,z,w,d,c1)
    for(let i=0;i<6;i++){
      const u=a+random()*w*.84,v=c+(i%2?d:0)
      patch(u,.044,v,w*.226,d*random()*.314,c1)
    }
  }
  function skid(x,z,angle,length,width,colour,y=.059){
    const c=Math.cos(angle),s=Math.sin(angle)
    const p=(u,v)=>[x+u*c+v*s,y,z+u*s-v*c]
    b.tri(p(0,0),p(length,0),p(length*.246,width),colour)
  }
  for(const [x,z,a] of [[-2.54,-.047,-.822],[-1.03,-3.66,1.14],[.734,-.64,.262],[4.07,.084,.57],
    [-4.821,-3.61,-1.052],[-6.08,1.35,-.335],[5.069,3.323,-1.012]]){
    for(let j=0;j<9;j++){
      skid(x+random()*.45,z+random()*.48,a+random()*.14,.091+random()*.467,.036+random()*.047,
        j%4===0?paint(0xb1a282):j%3?paint(0x384b53):paint(0x536d6c))
    }
  }
  for(let i=0;i<95;i++){
    const edge=i%3===0
    const x=(random()-.5)*12.9
    const z=edge?(i%2?6.06:-6.06):random()*11.66-5.83
    skid(x,z,random()*.282-.141,.043+random()**3*.368,.015+random()*.051,
      edge||i%3?paint(0x38555a):paint(0x71807b),.069)
  }
}
