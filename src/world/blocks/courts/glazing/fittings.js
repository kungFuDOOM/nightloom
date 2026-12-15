import {plate,ledge,ink,brass,metal,stone,steel,pair} from '../../dye/architecture.js'
import {rng} from '../../../batch.js'

const green=metal(0x447c78), dark=metal(0x242037), bone=stone(0xe4caab)
const worn=metal(0x986058), lime={kind:'paint',color:0xfbca72}

export function opening({b,art,tiles},x,id,tone=green) {
  ledge(b,x,0,.086,1.71,2.91,ink)
  plate(art,x,.079,.093,1.45,2.67,{kind:'paint',glow:id===1?.18:.057},tiles.doors[id])
  for(const s of pair) {
    ledge(b,x+.792*s,0,.156,.134,2.91,tone,brass)
    for(const y of [.4,2.35])plate(b,x+.75*s,y,.16,.142,.093,brass)
  }
  ledge(b,x,2.78,.176,1.86,.184,tone,brass)
  ledge(b,x,.014,.209,1.81,.102,steel,bone)
  ledge(b,x+.557,.879,.14,.132,.373,ink)
  ledge(b,x+.486,1.148,.186,.239,.045,brass)
  plate(b,x+.985,1.251,.04,.147,.237,ink)
  plate(b,x+.985,1.353,.05,.077,.057,brass)
}

export function windowBay({b,glass,tiles,art,atlas},x,w,n,lit) {
  ledge(b,x,.847,.071,w,2.28,dark)
  ledge(b,x,.722,.175,w+.18,.144,steel,bone)
  ledge(b,x,3.067,.161,w+.31,.217,worn,bone)
  const step=(w-.176)/n
  for(let i=0;i<n;i++) {
    const u=x+(i-(n-1)/2)*step
    if(lit) {
      const {uv,style}=atlas.pane('steel',i===1?'bright':'soft',309+i,false)
      plate(glass,u,.962,.091,step-.086,2.014,style,uv)
    } else plate(art,u,.967,.091,step-.064,2.006,{kind:'paint'},tiles.sashes[i%4])
    ledge(b,u-step*.5,.91,.127,.072,2.114,green)
    if(i===1)plate(art,u+.18,1.027,.104,.41,.672,{kind:'paper'},tiles.cards[3])
  }
  ledge(b,x+w*.5-.088,.91,.131,.073,2.111,green)
  plate(b,x,2.114,.135,w,.059,green)
  for(const h of [1.065,1.69])ledge(b,x,h,.19,w,.036,ink)
  for(let i=0;i<Math.floor(w*5);i++)plate(b,x-w/2+.134+i*.2,1.075,.192,.026,.64,ink)
}

export function shutter(q,x,w,id,tone=green) {
  const {b,art,tiles}=q
  ledge(b,x,0,.074,w+.24,3.26,dark)
  plate(art,x,.058,.08,w,3.04,{kind:'iron'},tiles.grilles[id])
  for(const s of pair) {
    const u=x+s*(w/2+.062)
    ledge(b,u,0,.158,.165,3.26,tone,brass)
    ledge(b,u,.095,.192,.219,.982,ink)
    for(let k=0;k<4;k++) {
      const y=.123+k*.231
      b.quad([u-.109,y,.195],[u+.109,y+.11,.195],[u+.109,y+.21,.195],[u-.109,y+.1,.195],lime)
    }
  }
  ledge(b,x,3.057,.233,w+.565,.312,tone,steel)
  plate(b,x,3.121,.238,w+.54,.034,brass)
  ledge(b,x,.022,.13,w,.121,ink)
  for(let i=0;i<2;i++) {
    const u=x+w*(i-.5)*.64
    plate(b,u,.351,.103,.401,.107,ink)
    plate(b,u,.401,.118,.326,.044,steel)
  }
}

// Clipped conduit against the wall turns down into the junction box.
// Mount the lamp close to the brick, with its reflector above the tube.
export function light(q,x,y,len,color,power=0) {
  const {b,ctx,X,Z,nx,nz}=q
  const glass={kind:'glass',color,glow:1.57}
  ledge(b,x,y-.088,.112,len+.238,.259,ink)
  ledge(b,x,y+.133,.257,len+.298,.084,green,steel)
  ledge(b,x,y-.037,.193,len,.111,glass)
  for(const s of pair)ledge(b,x+s*(len/2+.015),y-.032,.219,.055,.162,worn)
  if(power)ctx.light(X+nz*x+nx*.6,-19.2+y-.045,Z-nx*x+nz*.6,6.3,color,power)
}

export function service({b},x,h=5) {
  plate(b,x+.07,.1,.082,.274,h,ink)
  b.rod([x,0,.094],[x,h,.094],.072,green,7,.072,false)
  for(let i=1.76;i<h-.21;i+=1.76) {
    ledge(b,x,i+.147,.186,.236,.125,steel)
    plate(b,x,i+.219,.191,.223,.031,brass)
  }
  ledge(b,x,h-.2,.194,.258,.214,worn)
  plate(b,x-.189,.08,.129,.049,h,steel)
  plate(b,x-.117,.08,.123,.034,h,brass)
  ledge(b,x-.398,1.1,.153,.443,.68,ink)
  plate(b,x-.398,1.156,.159,.391,.577,steel)
  plate(b,x-.406,1.251,.169,.241,.199,ink)
  for(let i=0;i<3;i++)plate(b,x-.47+i*.07,1.283,.173,.044,.091,brass)
  plate(b,x-.416,1.553,.166,.245,.069,worn)
  for(let i=0;i<2;i++)plate(b,x-.36-i*.12,1.761,.061,.046,1.55,ink)
  ledge(b,x-.398,3.27,.097,.32,.14,green)
  ledge(b,x,.005,.199,.281,.224,green)
}

export function bills({b,art,tiles,prints,uv},x,y=1.096) {
  plate(b,x,y-.087,.036,1.854,1.421,ink)
  const set=x<0?[0,1,3]:x>4?[1,3,1]:[3,3,1]
  for(let i=-1;i<2;i++) {
    const d=.63*i+x
    const style={kind:'paper',glow:.065}
    plate(art,d,y,.054,.586,1.11,style,tiles.cards[set[i+1]])
    if(i===(x<0?1:0)||(x<4&&x>0&&i===-1))plate(prints,d+.047,y+.096+i*.058,.073,.561,1.086,style,uv.bill)
    plate(b,d+.079,y+1.044+i*.077,.084,.171,.045,bone)
  }
}

// Swatches dry against the brick. Drop the right corner and turn up the
// lower edge so the colours show in silhouette from along the wall.
export function swatches({b},x,y,n,offset=0) {
  const colors=[0xe6395b,0xed744a,0xffbf53,0xe9ceb0,0x4acac7,0x336db1,0x673d93]
  const a=x-.39*n
  for(const s of pair)ledge(b,x+.39*n*s,y-.237,.218,.125,.343,steel)
  for(let i=0;i<n;i++) {
    const h=y-.22*Math.sin(Math.PI*(i+.5)/n),u=a+i*.78
    const d=h-1.125-(i%3)*.113
    b.beam([u,y-.22*Math.sin(Math.PI*i/n),.191],[u+.78,y-.22*Math.sin(Math.PI*(i+1)/n),.191],.028,.028,ink)
    for(const j of [.089,.591])plate(b,u+j,h-.139,.199,.041,.179,brass)
    const color=colors[(i+offset)%7], cloth={kind:'cloth',color,glow:.073}
    const A=[u+.029,h,.199],B=[u+.702,h-.013,.199],C=[u+.594,d,.192],D=[u+.033,d+.132,.229]
    const p=[u+.249,d+.08,.227],q=[u+.382,h-.014,.204]
    b.quad(D,p,q,A,{...cloth,ao:.66})
    b.quad(p,C,B,q,cloth)
    b.quad([u+.041,d+.174,.237],[u+.601,d+.047,.208],[u+.609,d+.106,.208],[u+.05,d+.247,.241],bone)
  }
}

function floor(b,x,z,w,d,y,tone) {
  const l=x-w/2,r=x+w/2
  b.quad([l,y,z+d/2],[r,y,z+d/2],[r,y,z-d/2],[l,y,z-d/2],tone)
}

export function grate({b},x,z) {
  floor(b,x,z,1.19,.791,.017,steel)
  floor(b,x,z,1.124,.72,.019,dark)
  for(let j=-5;j<=5;j++)floor(b,x+j*.096,z,.041,.71,.023,steel)
  floor(b,x,z,1.12,.046,.026,green)
}

export function pavement({b},from,to,seed,mark=false) {
  const random=rng(seed)
  const r=()=>random()-.5, w=to-from,x=(to+from)/2
  floor(b,x,.324,w,.648,.009,stone(0x514758))
  floor(b,x,.631,w,.072,.012,stone(0x79696b))
  for(let i=from+.8;i<to-.68;i+=1.59) {
    floor(b,i,.313,.041,.627,.012,dark)
    if(mark&&random()>.16)floor(b,i,.852,1.21,.071,.013,{...lime,ao:.67})
    for(let j=0;j<3;j++) {
      const p=i+r(),d=.295+r()*.42
      floor(b,p,d,.052+random()*.12,.053,.016,j===1?worn:ink)
      if(j===2&&r()>.106) {
        const u=p+r()*.25,z=d+.21
        b.tri([u,.018,z],[u+.174,.018,z+.064],[u+.14,.066,z-.067],r()<0?brass:bone)
      }
    }
  }
  // Uneven repairs along the trench. A brace of branching cracks runs
  // out from each old saw cut, tapering into the unbroken asphalt.
  for(let i=from+1.35;i<to-1.2;i+=6.26) {
    const t=i+r(),d=1.42+r()
    floor(b,t,d,1.71,.478,.006,{kind:'asphalt',color:0x564959})
    floor(b,t,d+.232,1.73,.028,.009,ink)
    let a=t-.846,c=d+.237
    for(let k=0;k<7;k++) {
      const u=a+r()*.59,v=c+.159+r()*.237,l=.059-k*.007
      b.quad([u,.012,v],[u+l,.012,v],[a+l,.012,c],[a,.012,c],dark)
      if(k%3===0)b.tri([u,.012,v],[u+.032,.012,v],[u-.415,.012,v-.061],ink)
      a=u;c=v
    }
  }
}

export function stripes({b},x,w) {
  const yellow={kind:'paint',color:0xcb9456}
  for(const s of pair) {
    const p=x+s*w/2
    floor(b,p,2.746,.095,5.42,.015,yellow)
    for(const h of [.8,5.44])floor(b,p-s*.45,h,.92,.111,.016,yellow)
  }
  for(let j=-3;j<=3;j++) {
    const p=x+j*.5
    b.quad([p,.016,.72],[p+.223,.016,.72],[p+.52,.016,.192],[p+.301,.016,.192],yellow)
  }
}

// Setting rings and the little lugs above the two lifting holes.
export function cover({b},x,z) {
  for(const [radius,y,tone] of [[.676,.013,ink],[.579,.016,steel],[.518,.018,dark]]) {
    const point=i=>[x+Math.cos(i*Math.PI/8)*radius,y,z-Math.sin(i*Math.PI/8)*radius]
    for(let i=1;i<15;i++)b.tri(point(0),point(i),point(i+1),tone)
  }
  for(let j=-4;j<=4;j++)floor(b,x,z+j*.099,Math.sqrt(.922-j*j*.04),.05,.021,steel)
  for(const s of pair)floor(b,x+s*.391,z,.074,.136,.023,ink)
}

// Supply line and the narrow fuse tray above the repair shop.
export function conduit({b},x,y,w) {
  for(let i=0;i<2;i++) {
    ledge(b,x,y+i*.127,.084,w,.068,i?worn:ink)
    plate(b,x,y+.045+i*.127,.086,w,.021,i?brass:steel)
  }
  const n=Math.ceil(w/1.78)
  for(let i=0;i<=n;i++)ledge(b,x-w/2+i*w/n,y-.052,.123,.083,.293,steel)
  for(const s of pair)ledge(b,x+s*w/2,y-.146,.142,.312,.44,ink)
}
