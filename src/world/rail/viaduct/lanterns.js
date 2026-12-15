import { Box3, Matrix4, Vector3 } from 'three'
const iron=color=>({kind:'iron',color})
const seal=iron(0x241f31), steel=iron(0x394353), blue=iron(0x425667), copper=iron(0xa75c45)
const brass=iron(0xdf9965)

function enamel(b,z,y,angle,tint) {
  // A shallow enamel shade over a two-part lens. Turn the light into
  // the cutting, leaving the back of the pole in silhouette.
  b.push(new Matrix4().makeTranslation(0,y,z).multiply(new Matrix4().makeRotationX(angle)))
  const bulb=(color,glow)=>({kind:'light',color,glow})
  const band=(a,r,c,s,style,cap=false)=>b.rod([0,a,0],[0,c,0],r,style,8,s,cap)
  band(.225,.041,.168,.073,seal,true)
  band(.168,.074,.121,.085,blue)
  band(.121,.084,.087,.152,steel)
  band(.089,.152,.018,.23,seal)
  band(.023,.237,.003,.238,copper,true)
  band(.005,.222,-.011,.21,bulb(tint,.78))
  band(.002,.163,-.068,.153,bulb(tint,1.67))
  band(-.068,.158,-.081,.157,brass)
  band(-.081,.151,-.154,.12,bulb(tint,2.65))
  band(-.154,.12,-.188,.047,bulb(0xffd6a9,1.75))
  band(-.171,.076,-.203,.047,seal,true)
  for(let i=0;i<5;i++) {
    const a=2*Math.PI*i/5+.37, c=Math.cos(a), s=Math.sin(a)
    const p=(r,y,d)=>[r*c-d*s,y,r*s+d*c]
    const guard=(r,y,h,w)=>b.quad(p(r,y,-.009),p(h,w,-.009),p(h,w,.009),p(r,y,.009),steel)
    guard(.19,.003,.157,-.127)
    guard(.157,-.127,.033,-.2)
  }
  b.pop()
}

function bracket(b,wall,tint) {
  const y=wall?1.42:.268, arm=wall?1.482:.52
  if(wall){
    b.box(0,y+.32,0,.195,.862,.23,steel)
    for(const a of [-.018,.635]) b.box(0,y+a,-.124,.126,.047,.068,brass)
  }else{
    b.rod([0,-5.64,0],[0,y+.37,0],.047,steel,6,.032,false)
    b.rod([0,-5.612,0],[0,-4.43,0],.074,blue,6,.063)
    for(const v of [-5.57,-4.85,-4.62]) b.box(0,v,-.077,.135,.08,.197,blue)
    b.box(0,-4.53,0,.141,.049,.14,copper)
    b.rod([0,y+.34,0],[0,y+.439,0],.062,seal,6,.038)
  }
  const angle=wall?.995:.659, neck=arm-.187*Math.sin(angle)
  b.beam([0,y+.345,-.009],[0,y+.399,-neck+.067],.055,.055,steel)
  b.beam([0,y+.4,-neck+.094],[0,y+.187*Math.cos(angle),-neck],.059,.056,blue)
  b.beam([0,y+.018,0],[0,y+.377,-neck*.812],.039,.034,steel)
  for(const side of [-1,1]){
    const x=.027*side
    b.tri([x,y+.36,0],[x,y+.16,0],[x,y+.375,-.19],blue)
  }
  enamel(b,-arm,y,angle,tint)
}

// Stagger shallow bulkheads between the two bars of the handrail.
// Each lens sits on an existing post and stays inside the rail profile.
const peg=i=>-44+(i+.5)*82/84
const pins=[4,15,25,36,46,57,67,78].map((i,j)=>[peg(i),j%2?-1:1])

export function markers(b,near) {
  const lens={kind:'light',color:0xff8036,glow:1.86}
  for(const [x,d] of pins) {
    b.push(x,-4.751,d*6.09,d<0?Math.PI:0)
    b.quad([-.141,-.054,-.054],[.141,-.054,-.054],[.141,.056,-.054],[-.141,.056,-.054],lens)
    if(near){
      b.box(0,0,0,.342,.151,.095,seal)
      b.box(0,.058,-.047,.338,.024,.018,blue)
      for(const a of [-.054,.054])
        b.quad([a-.009,-.061,-.056],[a+.009,-.061,-.056],[a+.009,.061,-.056],[a-.009,.061,-.056],steel)
    }
    b.pop()
  }
}

export function lamps(ctx,b,layout) {
  for(let k=layout.first;k<=layout.last;k++)
    for(const [x,d] of pins)ctx.glow?.(k*82+x,-4.75,-42+6*d,6.55,0xff651f,.92)

  // The inspection lamps on the open span are clamped to the outside
  // of the handrail. The same fittings hang off the mill piers beyond.
  const bare=b.indexCount, spans=[]
  const amber=0xff8527, coral=0xff381d
  for(const [x,side,tint,r,power,wall] of [
    [peg(18),1,amber,7.5,1.7],[peg(59),1,amber,7.3,.88],
    [peg(81),-1,amber,7.5,1.46],[82+peg(18),1,amber,8.1,2.65],
    [82+peg(38),1,coral,7.59,2.62],[95.6,1,coral,13.84,2.26,12.65],
    [111.53,1,amber,13.84,2.26,12.91],[164+peg(30),1,amber,7.6,1.86]
  ]) {
    const z=wall||side*6.212
    const start=b.indexCount
    b.push(x,0,z,side<0?Math.PI:0)
    bracket(b,wall,tint)
    b.pop()
    const pole=-42+z
    const lamp=new Vector3(x,wall?1.35:.202,pole-side*(wall?1.555:.575))
    ctx.light?.(lamp.x,lamp.y,lamp.z,r,tint,power)
    const box=new Box3()
    box.min.set(x-.27,wall?1.05:-5.68,Math.min(pole-.13,lamp.z-.26))
    box.max.set(x+.27,wall?2.23:.75,Math.max(pole+.13,lamp.z+.26))
    spans.push({box,lamp,start:start-bare,end:b.indexCount-bare})
  }

  // Keep the fittings in the signal draw. An orbit can sweep behind
  // the parapet or brush a shade. Leave just that fitting out of view
  // until the lens clears it, without pushing the camera or the player.
  let previous=0, count=0, source
  return (mesh,visible,frustum,eye)=>{
    let mask=0
    for(let i=0;i<spans.length;i++) {
      const {box,lamp}=spans[i]
      if(!frustum.intersectsBox(box))continue
      const d=box.distanceToPoint(eye)
      if(d>.19&&d<240&&eye.distanceToSquared(lamp)>.95*.95)mask|=1<<i
    }
    if(mask!==previous) {
      const index=mesh.geometry.index
      source??=index.array.slice(bare)
      previous=mask
      count=0
      for(let i=0;i<spans.length;i++)if(mask&(1<<i)){
        const {start,end}=spans[i]
        index.array.set(source.subarray(start,end),bare+count)
        count+=end-start
      }
      if(count){
        index.clearUpdateRanges()
        index.addUpdateRange(bare,count)
        index.needsUpdate=true
      }
    }
    mesh.visible=visible||count>0
    const first=visible?0:bare
    mesh.geometry.setDrawRange(first,bare+count-first)
  }
}
