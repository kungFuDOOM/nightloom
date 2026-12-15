import {brass,chalk,coat,door,iron,lamp,lead,orient,pane,patina,pier,plane,rails,shade,sill,solid,wall} from './craft.js'

const marl=coat(0xc5a084,'stone'), pearl=coat(0xe8cc98,'ceramic')
const teal=coat(0x447277,'ceramic'), blue=coat(0x284957,'iron'), red=coat(0xbf4634)
const terracotta=coat(0xaa6452,'brick'), radius=5.229
const sillY=3.41, floor=3.37, roof=sillY+floor*8, gallery=roof+floor*2, lookout=gallery+floor

// Keep the same sweep from the ticket windows to the admiral's bridge.
// The painted whale and the office storefront occupy the two straights.
export function quayFront(f) {
  if(f.dir!=='+z'&&f.dir!=='-x')return f
  const shift=f.dir==='+z'?radius*.5:-radius*.5
  const street={...f.r.street,'+z':false,'-x':false}
  return {...f,x:f.x+f.nz*shift,z:f.z-f.nx*shift,width:f.width-radius,r:{...f.r,street}}
}

function port(b,x,y,r,z=.134) {
  const p=(i,k,v)=>[x+r*k*Math.cos(i*Math.PI/6),y+r*k*Math.sin(i*Math.PI/6),v]
  for(let i=0;i<12;i++) {
    const j=i+1
    b.tri([x,y,z],p(i,1,z),p(j,1,z),blue)
    b.quad(p(i,.813,z+.056),p(i,1,z+.041),p(j,1,z+.041),p(j,.813,z+.056),
      i<6?brass:pearl)
  }
  plane(b,x,y-.032,r*1.75,.064,z+.052,teal)
}

function base(d,i,w,near) {
  const {b}=d
  const side=i===3,clear=i!==1,first=clear?0:3
  wall(d,w,-19.27,sillY,side?terracotta:marl)
  const count=i===0?3:Math.round(w/3.91),pitch=(w-1.24)/count
  for(let end of [-1,1]) {
    const x=end*(w*.5-.339)
    pier(b,x,-14.73,.459,18.02,.249,marl)
    plane(b,x,-14.574,.117,17.72,.278,teal)
    if(side)continue
    b.box(x,2.471,.174,.588,1.32,.431,pearl)
    b.box(x,2.471,.379,.206,.872,.089,lamp)
  }
  if(!side) {
    for(let j=0;j<count;j++) {
      const x=(j+.5-count*.5)*pitch
      const centre=i===0&&Math.abs(x)<pitch*.599
      if(centre) {
        pier(b,x,-14.52,pitch-.34,17.768,.232,teal,blue)
        for(const k of [-1,0,1]) {
          const u=x+k*.832
          pier(b,u,-13.61,.334,15.719,.435,marl,teal)
          plane(b,u,-13.351,.089,15.024,.473,brass)
        }
        port(b,x,2.22,.745,.502)
        continue
      }
      for(let k=first;k<5;k++) {
        const y=-14.62+3.551*k
        if(k===4 && i===0) {
          port(b,x,y+1.603,.917)
          continue
        }
        pane(d,x,y+.659,pitch-.703,2.474)
        sill(b,x,y+.653,pitch-.431,.259,teal,marl)
        plane(b,x,y+.255,pitch-.65,.146,.101,teal)
      }
      if(j!==count-1) {
        const u=x+.5*pitch
        pier(b,u,-14.61,.217,17.717,.174,chalk,marl)
        if(i===0)near(b=>{
          for(const t of [-10.832,-3.72]) {
            b.box(u,t,.197,.461,.472,.196,blue)
            plane(b,u,t-.073,.272,.145,.307,brass)
          }
        })
      }
    }
  }
}

function tickets(d,i,span) {
  const {b}=d
  wall(d,span,-19.27,sillY,teal)
  if(i===6)door(b,0,-19.05,red)
  else {
    pane(d,0,-18.227,span-.171,1.812,'home',.081,'bright')
    sill(b,0,-18.269,span+.018,.343,brass)
    plane(b,0,-16.989,span-.041,.092,.15,blue)
  }
  plane(b,0,-15.581,span-.064,.549,.063,blue)
  for(let side of [-1,1]) {
    const u=side*(span*.5-.061)
    plane(b,u,-18.947,.062,2.768,.153,brass)
    plane(b,u,-15.593,.039,.591,.099,brass)
  }
  plane(b,0,-15.355,span-.062,.052,.115,brass)
  b.quad([-.236,-15.334,.144],[0,-15.519,.144],[.236,-15.334,.144],[0,-15.142,.144],lamp)
  for(let j=0;j<4;j++)
    pane(d,0,-13.917+3.551*j,span-.145,2.411,'home',.083,j===1?'soft':undefined)
  pier(b,-span/2+.029,-14.57,.12,17.153,.129,marl,teal)
  port(b,0,1.213,.473)
}

// The three short tangents let a wall run follow the quarter circle.
// Split the two wings at its spring points to avoid an invisible corner.
function shell(d,x,z,w,depth,r,y,high) {
  const cx=x-w/2+r,cz=z+depth/2-r
  solid(d,x,y,z-r*.5,w,high-y,depth-r)
  solid(d,x+r*.5,y,cz+r*.5,w-r,high-y,r)
  const n=r>4.6?3:2,a=Math.PI/(4*n)
  const length=2*r*Math.sin(a),reach=r*Math.cos(a)
  for(let j=0;j<n;j++) {
    const yaw=-Math.PI/2+(j*2+1)*a
    solid(d,cx+Math.sin(yaw)*reach*.5,y,cz+Math.cos(yaw)*reach*.5,
      length,high-y,reach,{yaw})
  }
}

// Cross section through a single rounded corner. Normals on the four
// straights meet at 45 degrees so the returns line up even on the decks.
function bow(d,x,z,w,depth,r,y,count,level) {
  const {b,kit}=d
  const high=level<0?sillY:y+count*floor,l=x-w/2,a=x+w/2,p=z+depth/2,q=z-depth/2
  const curve=l+r,centre=p-r,n=level===2?4:5
  const outline=[[curve,p,0,1],[a,p,1,1],[a,q,1,-1],[l,q,-1,-1]]
  for(let i=0;i<n;i++) {
    const t=i*Math.PI/(2*n),u=-Math.cos(t),v=Math.sin(t)
    outline.push([curve+r*u,centre+r*v,u,v])
  }
  const pt=(i,Y,R)=>{
    const [u,v,A,B]=outline[i%outline.length]
    return [u+R*A,Y,v+R*B]
  }
  function band(Y,profile,opening=false) {
    for(let j=1;j<profile.length;j++) {
      const [y0,v]=profile[j-1],[y1,t,paint]=profile[j]
      for(let i=0;i<outline.length;i++) {
        const L=pt(i,Y+y0,v),R=pt(i+1,Y+y0,v),T=pt(i+1,Y+y1,t),U=pt(i,Y+y1,t)
        if(i===1 && opening) {
          const zz=q+1.5*depth/Math.max(2,Math.round(depth/3.56))
          b.quad(L,[L[0],L[1],zz+.74],[U[0],U[1],zz+.74],U,paint)
          b.quad([L[0],L[1],zz-.74],R,T,[U[0],U[1],zz-.74],paint)
        } else b.quad(L,R,T,U,paint)
      }
    }
  }
  for(let i=0;i<outline.length;i++) {
    const arc=i>3,L=pt(i,y,0),R=pt(i+1,y,0)
    const dx=R[0]-L[0],dz=R[2]-L[2],span=Math.hypot(dx,dz)
    const yaw=Math.atan2(-dz,dx)
    orient(d,(L[0]+R[0])/2,(L[2]+R[2])/2,yaw,(near,block)=>{
      if(level<0) {
        if(arc)tickets(d,i,span)
        else base(d,i,span,near)
        return
      }
      wall(d,span,y,high,arc||level===2?blue:level===1?teal:marl,5)
      const num=arc?1:Math.max(2,Math.round(span/3.56)),step=span/num
      for(let row=0;row<count;row++) {
        const low=y+row*floor
        if(!arc)plane(b,0,low+.52,span,2.461,.033,blue)
        for(let j=0;j<num;j++) {
          const u=step*(j+.5-num*.5)
          if(level && !arc && i===1 && row===0 && j===num-2) {
            door(b,u,low,red)
            continue
          }
          const lit=level===2||level===1&&row===0&&arc?'bright':
            (row===4||row===1)&&i===0?'soft':undefined
          pane(d,u,low+.657,step-(arc?.085:level?.144:.36),2.219,
            arc?'home':'steel',.077,lit)
        }
      }
      if(!arc) {
        for(let j=1;j<num;j++) {
          const u=(j-num*.5)*step
          if(level!==2 && (!level || j===num-1)) {
            pier(b,u,y,.164,high-y-.31,.119,level?brass:marl,shade)
          }
        }
        if(i===1||i===2) {
          // Slip a stair shaft between office bays on the party-wall side.
          const u=i===1?-span/2+.477:span/2-.477
          pier(b,u,y,.955,high-y,.238,marl)
          plane(b,u,y+.24,.287,high-y-.52,.269,teal)
          if(!level)for(let k=0;k<count;k++)plane(b,u,y+k*floor+.441,.123,1.233,.291,lamp)
        }
      }
      block(0,high,-.165,span,.404,.324,{tag:'parapet',grip:false})
      if(!arc)near(b=>rails(b,0,high+.327,-.179,span-.079,.436,lead,1.553))
      else {
        b.rod([-span*.5,high+.803,-.144],[span*.5,high+.803,-.144],.053,lead,4,.053,false)
        b.rod([0,high+.371,-.144],[0,high+.803,-.144],.047,lead,3,.047,false)
      }
    })
  }
  if(level<0) {
    band(-16.194,[[0,0],[.155,.506,blue],[.232,.513,brass],[.362,.482,teal],[.41,0,marl]])
    band(-14.845,[[0,0],[.051,.278,blue],[.188,.353,brass],[.343,.287,teal],[.361,0,marl]])
    band(sillY,[[-.469,0],[-.416,.524,blue],[-.276,.52,teal],[-.237,.415,brass],
      [-.108,.526,marl],[0,.547,pearl],[0,0,marl]])
    kit.cut()
    return
  }
  // Continuous glazed-tile aprons. A broad shade cap marks each setback.
  for(let k=0;k<count;k++) {
    band(y+k*floor,[[.278,0],[.344,.257,blue],[.498,.274,level===2?red:teal],
      [.517,.387,marl],[.61,.403,pearl],[.626,0,chalk]],level>0&&!k)
    if(k===count-1 || k===2)band(y+k*floor,[[2.941,0],[2.978,.25,shade],[3.042,.259,brass],[3.074,0,marl]])
  }
  band(high,[[-.269,0],[-.26,.604,blue],[-.142,.67,teal],[-.046,.674,pearl],
    [.047,.425,marl],[.317,.425,marl],[.417,.462,pearl],[.429,-.306,chalk],
    [.278,-.306,zincPaint],[.278,-.262,blue],[-.002,-.262,blue]])
  for(let i=0;i<outline.length;i++) {
    const uv=kit.washed.tiles[7],texture=({0:coat(0x776b67,'tar'),1:lead,2:patina})[level]
    const map=([u,,v])=>[uv[0][0]+(uv[1][0]-uv[0][0])*(u-l)/w,uv[0][1]+(uv[3][1]-uv[0][1])*(p-v)/depth]
    const c=[x,high,z],u=pt(i,high,0),v=pt(i+1,high,0)
    kit.matte.tri(c,u,v,texture,[map(c),map(u),map(v)])
  }
  shell(d,x,z,w,depth,r,level===0?-19.27:y,high)
  kit.cut()
}
const zincPaint=coat(0x817d81,'zinc')

function mast(d) {
  const {b}=d,x=-3.793,z=6.633
  const point=y=>[x,y,z]
  b.rod(point(lookout),point(lookout+.535),.448,blue,10,.327)
  b.rod(point(lookout+.484),point(45.662),.169,pearl,8,.063)
  b.rod(point(45.581),point(45.768),.184,iron,8)
  b.rod(point(45.731),point(46),.132,coat(0xff643a,'glass',-1.99),8,.077)
  b.box(x,43.452,z,4.981,.092,.119,blue)
  for(const s of [-1,1]) {
    const u=x+2.36*s
    b.beam(point(45.25),[u,43.456,z],.035,.041,iron)
    b.beam([u,43.456,z],point(lookout+.378),.035,.044,iron)
    b.box(u,43.597,z,.184,.222,.17,s===1?lamp:patina)
  }
  solid(d,x,lookout,z,.379,46-lookout,.379)
  // Commission pennant in the same enamel colors as the decks below.
  const pennant=[[x+.14,45.244,z],[x+.87,45.12,z+.473],[x+1.86,45.128,z+.706],[x+3.209,44.775,z+.764]]
  for(let j=0;j<3;j++) {
    const a=pennant[j],c=pennant[j+1]
    const low=([u,y,v],i)=>[u-.046,y-.831+i*.244,v-.042]
    const l=low(a,j),r=low(c,j+1),paint=[red,pearl,blue][j]
    b.quad(l,r,c,a,paint)
    b.quad(a,c,r,l,paint)
  }
}

function deckGear(d) {
  const {b}=d
  // Vents face down into the lee of the bridge. One return has a
  // replacement enamel guard and a hand-painted red inspection stripe.
  for(let i=0;i<3;i++) {
    const x=6.776,z=-8.71+i*2.199,p=i===1?teal:marl
    b.rod([x,roof,z],[x,roof+.244,z],.769,blue,9)
    b.rod([x,roof+.196,z],[x,roof+2.145,z],.537,p,9)
    b.rod([x,roof+1.247,z],[x,roof+1.405,z],.561,i===1?red:brass,9)
    b.rod([x,roof+2.059,z],[x+.717,roof+2.03,z],.611,p,9,.702)
    b.rod([x+.672,roof+2.03,z],[x+.767,roof+2.031,z],.601,blue,9)
    solid(d,x+.107,roof,z,1.249,2.483,1.231)
  }
  // Bleached benches for the dispatchers on the south side.
  for(const x of [-5.17,-1.025,3.029]) {
    const z=-9.569
    b.box(x,roof+.484,z,2.608,.137,.627,coat(0xb37359,'wood'))
    b.box(x,roof+.903,z-.312,2.608,.369,.102,coat(0xb37359,'wood'))
    for(const s of [-1,1]) {
      b.box(x+.889*s,roof+.37,z-.283,.081,.763,.121,iron)
      b.box(x+.889*s,roof+.224,z+.198,.081,.445,.118,iron)
    }
    solid(d,x,roof,z,2.608,.747,.618,{grip:false,tag:'bench'})
  }
}

export function ferry(d) {
  const {r}=d
  bow(d,0,0,r.w,r.d,radius,-19.27,0,-1)
  bow(d,0,0,r.w,r.d,radius,sillY,8,0)
  bow(d,-1.48,2.143,13.565,16.411,4.183,roof,2,1)
  bow(d,-2.443,4.664,9.489,8.176,2.775,gallery,1,2)
  mast(d)
  deckGear(d)
}
