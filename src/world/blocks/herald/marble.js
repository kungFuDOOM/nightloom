import {rng} from '../../batch.js'
import {ground,sides,iron,stone,zinc,lamp,ink,brass,gilt,filament,warning,roof,
  face,pier,bevel,circle,cap,course,cornice,fan,foyer} from './stone.js'
import {teaWindow,boxwood} from './teashop.js'

const chalk=stone(0xf2d6ae), pearl=stone(0xd3b496), honey=stone(0xbc8d69)
const umber=stone(0x735263), ox=iron(0x40616a), copper=zinc(0x6d9994)
const green=iron(0x37475a), dining=lamp(0xffbd7b,.78)
const portico={dark:green,mid:honey,light:chalk}
const sill=-9.45, pitch=3.63, deck=sill+40*pitch

// Green awnings mark the corner tea room. A pale welt follows each
// scallop and the transverse stripes pick up the angled cuts in plan.
function teatime(s,x,w) {
  const {b,part,detail}=s,y=ground+2.767
  const cloth={color:0x35665d,kind:'cloth'}, cream={color:0xc7b788,kind:'cloth'}
  const left=x-w/2,right=x+w/2
  const n=15
  for(let i=0;i<n;i++) {
    const a=left+i*w/n,c=left+(i+1)*w/n
    const tone=i%4===1?cream:cloth
    b.quad([a,y,1.117],[c,y,1.117],[c,y+.815,.083],[a,y+.815,.083],tone)
    b.quad([a,y-.151,1.117],[c,y-.151,1.117],[c,y,1.117],[a,y,1.117],tone)
    b.tri([a,y-.151,1.117],[(a+c)/2,y-.22,1.117],[c,y-.151,1.117],tone)
  }
  b.quad([left,y+.815,.083],[right,y+.815,.083],[right,y,1.117],[left,y,1.117],green)
  b.tri([left,y,.083],[left,y,1.117],[left,y+.815,.083],cloth)
  b.tri([right,y,1.117],[right,y,.083],[right,y+.815,.083],cloth)
  part(x,y+.187,.553,w,.527,1.111,{grip:false})
  detail(g=>{
    face(g,x,y-.053,1.128,w,.041,honey)
    for(const a of sides)g.rod([x+a*w/2,y,.079],[x+a*w/2,y,1.118],.044,brass,5)
  })
}

// A celadon vessel with a rolled copper rim, a narrow turned foot
// and a deep return to keep the soil in shadow.
function planter(s,x,a,seed){
  const {b,detail}=s
  const pot=(color,glow=.17)=>({kind:'ceramic',color,glow})
  const vase=pot(0x217778),shade=pot(0x193749,.09),foot=pot(0x223148,.04)
  const trim={kind:'zinc',color:0xcc8957,glow:.26}
  const n=18,z=.494
  const ring=r=>circle(n,r).map(([u,v])=>[u,v*.86])
  const profile=[[0,.189],[.031,.212,foot],[.047,.213,vase],[.055,.199,trim],
    [.089,.183,shade],[.156,.238,shade],[.262,.269,vase],[.47,.29,vase],
    [.49,.286,shade],[.512,.288,trim],[.541,.308,shade],[.582,.316,vase],
    [.598,.305,trim],[.597,.265,brass],[.563,.257,foot]]
  b.push(x,ground,z)
  let last=ring(profile[0][1])
  for(let i=1;i<profile.length;i++){
    const [y,r,style]=profile[i],next=ring(r)
    course(b,last,profile[i-1][0],next,y,style)
    last=next
  }
  cap(b,last,.563,{kind:'wood',color:0x311e32})
  const bark={kind:'wood',color:0x704047,glow:.124}
  const fork=[0,.688,0]
  b.rod([.023*a,.556,.018],fork,.047,bark,7,.031,false)
  for(const d of sides)b.rod(fork,[d*.089,.864,d*.069],.031,bark,5,.012,false)
  b.sphere(0,1.02,0,.219,.262,.214,{kind:'leaf',color:0x16434c},8,5)
  b.sphere(0,1.28,0,.188,.274,.184,{kind:'leaf',color:0x185353},8,5)
  b.sphere(0,1.49,0,.123,.142,.116,{kind:'leaf',color:0x25644e},7,4)
  b.pop()
  s.part(x,ground+.602,.356,.543,1.19,.721,{grip:false})
  s.contact?.(x,ground,z,.55,.487,.78)
  detail(g=>{
    const random=rng(seed)
    g.push(x,ground,z)
    // Blue sky across the flutes, warmer at the door. Break up the
    // skimming highlights where the glaze has worn through.
    for(let i=-6;i<=6;i++){
      const t=i*2*Math.PI/n
      const at=(h,r,k=0)=>[Math.sin(t+k)*r,h,Math.cos(t+k)*r*.86]
      const lit=-a*Math.sin(t)>.27
      const luster=lit?pot(0x639d7a,.273):pot(0x318695,.191)
      const base=at(.167,.245),mid=at(.261,.283),top=at(.46,.305)
      for(const d of sides){
        const side=at(.261,.269,.108*d),corner=at(.448,.289,.124*d)
        if(d<0){
          g.tri(base,mid,side,shade)
          g.quad(mid,top,corner,side,shade)
        }else{
          g.tri(base,side,mid,luster)
          g.quad(mid,side,corner,top,luster)
        }
      }
      if(random()<.57)g.tri(at(.595,.32,-.115),at(.589,.319,.112),at(.599,.311,.014),{...gilt,glow:.44})
      g.tri(at(.551,.315,-.135),at(.553,.317,.113),at(.56,.319,.016),shade)
      if(random()<.56)g.tri(at(.416,.304),at(.382,.302,.035),at(.449,.307,.017),lit?gilt:pot(0x68bcb7,.36))
      const u=.142+.075*random()
      if((i+5)%3===0)g.rod([0,.618,.016],at(.556,u),.025,bark,4,.006,false)
      g.sphere(...at(.563,u),.041,.025,.033,i%3?0x484537:0x925939,5,2)
      if(i%2)g.tri(at(.577,u,-.21),at(.582,u,.19),at(.586,u-.044),i%3?trim:pot(0x54934f))
    }
    boxwood(g,a,random)
    g.pop()
  })
}

function arcade(s,i,n) {
  const {b,w,wash,art,tiles,window,detail}=s
  const front=i===0, chamfer=i%2, entrance=front||i===2
  // Leave space for the two deep display cases on the east frontage.
  wash(i===2?ground+3.01:ground,sill,pearl)
  const bays=chamfer?1:n-2, step=w/bays
  for(let j=0;j<bays;j++) {
    const x=(j-(bays-1)/2)*step
    const door=entrance && j===(bays-1)/2
    const width=step-.64
    if(i===2) {
      for(const a of sides)face(b,x+a*(width+.32)/2,ground,0,.325,3.04,pearl)
      if(door)face(b,x,ground,0,width,3.04,pearl)
      else face(b,x,ground,0,width,.416,pearl)
    }
    if(door)foyer(s,portico,'MARBLE',front?2:1)
    else if(i<4 || i===7) {
      const tea=i===1||i===2||i===0&&j===4
      const tile=tea?(j%2?7:5):[4,12,5,4,10][(j+i)%5]
      if(i===2)teaWindow(s,x,width,j>0)
      else face(art,x,ground+.41,.077,width,2.622,lamp(0xffe1cd,.8),tiles.glass[tile])
      face(art,x,ground+3.089,.075,width,.486,brass,tiles.bands[4])
      pier(b,x,ground+.273,ground+.44,width+.144,.27,honey,umber,0,true)
      if(tea)teatime(s,x,width+.127)
      detail(g=>{
        pier(g,x,ground+.44,ground+3.09,.068,.151,brass,ink,i===2?.116:.071)
        face(g,x,ground+.156,.036,width,.054,gilt)
      })
    } else {
      face(art,x,ground+.155,.067,width,3.091,iron(0x958693),tiles.grilles[(j+i)%8])
      if(j===0)face(art,x,ground+.826,.13,.79,1.42,pearl,tiles.cards[3])
    }
    const head=ground+6.389
    window(x,ground+3.993,.078,width,2.43,'steel',(j+i)%4?'soft':'bright',835+j+i*43)
    fan(b,x,head,.116,width*.5,1.741,door?dining:ox,pearl,8)
    if(door) {
      for(const a of sides) {
        const u=x+a*(step/2+.47)
        planter(s,u,a,579+i*21+a)
      }
    }
    if(!door)face(b,x,ground+3.58,.115,width,.314,green)
    if(j>0) {
      const x0=x-step/2
      pier(b,x0,ground,sill,.598,.317,chalk,honey)
      detail(g=>{
        for(const a of sides)face(g,x0+a*.174,ground+.73,.346,.063,6.431,honey)
        for(const y of [ground+.61,head])pier(g,x0,y,y+.138,.758,.41,pearl,honey,0,true)
      })
    }
  }
}

// French doors in pairs beside the long cast-brass bedroom balconies.
function balcony(s,x,y,w,fern) {
  const {b,part,detail}=s, d=1.28
  b.box(x,y-.16,.629,w+.146,.32,d,pearl)
  b.box(x,y-.218,.665,w+.214,.078,d+.084,umber)
  part(x,y-.16,.629,w+.146,.32,d)
  pier(b,x,y,y+.66,w,1.256,green,ox,1.117,true)
  part(x,y+.374,1.17,w,.748,.13,{grip:false,tag:'parapet'})
  for(const a of sides)b.box(x+a*(w/2-.07),y+.357,.617,.141,.714,1.232,ox)
  b.box(x,y+.875,1.172,w+.084,.081,.148,brass)
  detail(g=>{
    const m=Math.floor(w/.42)
    for(let i=0;i<=m;i++) {
      const ax=x+(i/m-.5)*(w-.096)
      face(g,ax,y+.092,1.286,.058,.779,copper)
    }
    if(fern) {
      const u=x+fern*(w/2-.684)
      g.box(u,y+.691,1.128,1.08,.214,.25,honey)
      for(let i=0;i<5;i++) {
        const xx=u+.197*(i-2), h=i%2?.405:.258
        g.tri([xx-.164,y+.79,1.08],[xx+.163,y+.79,1.08],[xx+.098,y+h+.79,1.197],i%2?0x68805a:0x344c51)
        g.tri([xx-.125,y+.803,1.15],[xx+.103,y+.793,1.19],[xx-.17,y+h+.69,1.362],0xad9955)
      }
    }
  })
}

function suites(s,i,n,low,rows,seed,top=false) {
  const {w,b,panel,detail}=s
  const high=low+pitch*rows, corner=i%2
  const a=w/n
  if(corner) {
    panel(0,0,w,low,high,2,rows,3,[.84,1.07,1.16],seed)
    for(const j of sides) {
      const u=j*(w/2-.339)
      pier(b,u,low,high,.68,.268,pearl,honey)
      face(b,u,low+.19,.302,.256,high-low-.43,brass)
    }
    pier(b,0,low,high,.164,.198,copper,green)
    for(const k of top?[2]:[4,14,24,34]) {
      pier(b,0,low+k*pitch-.57,low+k*pitch+.095,w-.4,.562,pearl,umber,0,true)
      face(b,0,low+k*pitch-.388,.601,w-.586,.151,brass)
    }
    return
  }
  const center=top?1:3
  const side=(n-center)/2
  for(const j of sides) {
    panel(j*(w-a*side)/2,0,side*a,low,high,side,rows,5,[1,.969,.887],seed+j*13)
  }
  panel(0,0,center*a,low,high,center,rows,3,[1,.965,.974],seed)
  for(let j=0;j<=n;j++) {
    const edge=j===0||j===n, strong=j===side||j===n-side
    const x=(j-n/2)*a+(edge?(j?-.32:.32):0)
    const w0=strong?.883:edge?.638:.37
    const d=strong?.223:edge?.207:.144
    pier(b,x,low,high,w0,d,edge?pearl:chalk,honey)
    if(strong||edge) {
      pier(b,x,low+.43,high-.43,.206,d+.057,pearl,honey,d-.01,true)
      face(b,x,low+1.15,d+.085,.066,high-low-2.3,brass)
      for(const y of [low+.35,high-1.56]) {
        pier(b,x,y,y+.91,w0+.223,d+.246,honey,umber,0,true)
        face(b,x,y+.109,d+.277,w0+.059,.677,pearl)
      }
    }
  }
  const balconies=top?[1,5]:[3,4,11,16,17,25,29,30,37]
  for(const k of balconies) {
    const y=low+k*pitch
    if(k%2||top)balcony(s,0,y,center*a-.631,k%3-1)
    else for(const j of sides)balcony(s,j*(w-(side+.03)*a)/2,y,a*side-.518,j)
  }
  const motif=low+(rows-1)*pitch
  fan(b,0,motif,.245,center*a*.437,2.68,dining,pearl,12)
  detail(g=>{
    for(let k=1;k<rows;k++) {
      const y=low+k*pitch
      face(g,0,y-.15,.195,w-.221,.064,brass)
    }
  })
}

// A steep folded copper roof. Dormers interrupt the standing seams and
// the same eaves return around the eight faces of the lantern.
function chateau(q,plan,width,d,c,y) {
  const {b,around,mitre,block,round}=q
  const h=22.5, f=.394
  const top=plan.map(([x,z])=>[x*f,z*f])
  course(b,plan,y,top,y+h,[ox,copper,green,copper])
  for(let i=0;i<7;i++) {
    const k=1-(1-f)*(i+.46)/7
    mitre(width*k,d*k,c*k,y+i*h/7,y+(i+1)*h/7)
  }
  cap(b,top,y+h,roof)
  around(plan,({w,b,window,part,detail},i)=>{
    const z=i%2?((width+d)/2-c)*Math.SQRT1_2:(i%4===0?d:width)/2
    const lines=i%2?2:7
    for(let j=0;j<=lines;j++) {
      const x=(j/lines-.5)*w
      b.beam([x,y+.097,.073],[x*f,y+h,-(1-f)*z+.066],.089,.117,brass)
    }
    if(i%2) {
      // Alternating lead and brass clips tie the sheets to the hip.
      for(let j=0;j<6;j++) {
        const a=(j+.511)/6,c=a+.009
        const mark=(t,s)=>[s*w*(1-t*(1-f))*.472,y+h*t,-t*(1-f)*z+.057]
        b.quad(mark(a,-1),mark(a,1),mark(c,1),mark(c,-1),j%2?ox:brass)
      }
      return
    }
    for(const u of [-1,0,1]) {
      const x=w*u*.284
      const peak=u?4.49:6.78
      b.box(x,y+peak*.5,-1.21,2.28,peak,2.674,ox)
      part(x,y+peak*.5,-1.21,2.28,peak,2.674)
      part(x,y+peak+.655,-1.073,1.815,1.31,2.486)
      window(x,y+.474,.189,1.68,peak-.724,'arch',u?'soft':'bright',153+i+u)
      pier(b,x,y+.271,y+.476,2.103,.329,copper,green,0,true)
      b.tri([x-1.39,y+peak,.201],[x+1.39,y+peak,.201],[x,y+peak+2.77,.201],pearl)
      b.tri([x-1.108,y+peak+.126,.231],[x+1.108,y+peak+.126,.231],[x,y+peak+2.357,.231],green)
      for(let j=0;j<6;j++)face(b,x,y+peak+.321+j*.274,.26,1.421-j*.214,.108,copper)
      b.rod([x,y+peak+2.51,.225],[x,y+peak+3.406,.225],.094,brass,5,.036)
      detail(g=>{
        for(const j of sides) {
          pier(g,x+j*.965,y+.52,y+peak,.096,.216,copper,green,.091,true)
          face(g,x+j*.955,y+peak-.754,.24,.062,.575,brass)
        }
        g.rod([x,y+peak+3.278,.225],[x,y+peak+3.472,.225],.115,gilt,5,.086)
      })
      for(const j of sides) {
        b.beam([x+j*1.387,y+peak,.256],[x,y+peak+2.81,.256],.108,.171,brass)
        const outside=[x+j*1.39,y+peak,.184], ridge=[x,y+peak+2.77,.184]
        const back=[x,y+peak+2.77,-3.22],end=[x+j*1.39,y+peak,-3.22]
        if(j>0)b.quad(ridge,outside,end,back,copper)
        else b.quad(outside,ridge,back,end,copper)
      }
    }
  })
  const a=y+h, drum=circle(8,2.961)
  cornice(b,top,a,[[-.521,-.121],[-.174,.341,ox],[-.043,.356,brass],[.018,0,gilt]])
  course(b,drum,a,drum,a+7.3,green)
  q.around(drum,({w,b,window},i)=>{
    window(0,a+.41,.097,w-.43,6.2,'arch',i%3?'bright':'soft',797+i)
    pier(b,-w/2+.07,a,a+7.29,.21,.177,gilt,honey)
    pier(b,0,a+.223,a+.409,w-.153,.196,copper,ox,0,true)
    for(const j of sides)face(b,j*.373,a+6.782,.171,.11,.154,filament)
  })
  cornice(b,drum,a+7.3,[[-.59,0],[-.27,.316,brass],[0,.316,gilt],[.07,-.42,ox]])
  course(b,drum,a+7.34,circle(8,.32),202.19,[copper,ox,gilt,ox])
  round(2.835,a,a+7.3)
  const dh=(202.19-a-7.3)/5
  for(let i=0;i<5;i++)round(2.79-2.48*(i+.5)/5,a+7.3+i*dh,a+7.3+(i+1)*dh)
  b.rod([0,201,0],[0,207.71,0],.283,brass,8,.071)
  b.sphere(0,202.61,0,.624,.745,.624,gilt,8,4)
  b.sphere(0,207.81,0,.192,.19,.192,warning,6,3)
  block(.329,.329,202.19,208)
}

// The roof tea room opens onto a narrow terrace. Most of the tables
// have already been taken inside. Leave a clear route round the west.
function terrace(q,plan,d) {
  const {b,kit,solid,wall,around}=q
  const y=deck,z=d/2-1.597
  const cane={kind:'wood',color:0xb67754}
  wall(0,d/2-3.5,0,6,({art,tiles,b,detail})=>{
    face(art,0,y+.029,.153,1.794,2.932,lamp(0xffe6b9,.825),tiles.doors[1])
    for(const a of sides) {
      pier(b,a*.978,y,y+3.036,.141,.214,copper,green,0,true)
      const x=a*1.568
      pier(b,x,y+1.612,y+2.371,.168,.343,brass,ox,.208,true)
      pier(b,x,y+1.696,y+2.29,.103,.387,filament,brass,.324,true)
    }
    pier(b,0,y+2.969,y+3.115,2.316,.542,ox,green,0,true)
    detail(g=>{
      g.box(0,y+.042,.342,2.108,.084,.661,honey)
      g.box(0,y+2.959,.393,1.606,.05,.088,filament)
      g.box(0,y+.032,.977,1.921,.014,.736,0x804555)
      g.box(0,y+.047,1.268,1.804,.009,.044,brass)
    })
  })
  around(plan,({w,part,detail},i)=>{
    const balustrade=i<3||i===7
    const rise=balustrade?1.006:.382
    part(0,y+.5*rise,-.105,w,rise,.219,{grip:false,tag:'parapet'})
    if(!balustrade)return
    b.box(0,y+1.013,-.119,w,.058,.06,brass)
    b.box(0,y+.614,-.119,w,.034,.045,ox)
    detail(g=>{
      const n=Math.max(3,Math.round(w/1.598))
      for(let j=0;j<n;j++) {
        const x=(j/n-.5)*w
        g.box(x,y+.692,-.118,.059,.653,.061,ox)
        if(j%3===1) {
          g.box(x,y+.638,-.193,.293,.254,.103,green)
          face(g,x,y+.591,-.128,.19,.109,filament)
          g.box(x,y+.632,-.262,.184,.101,.053,filament)
        }
      }
    })
  })
  // The stone pavers run up to a bronze border in the drainage channel.
  kit.detail(g=>{
    const pavers=[0x997577,0x9a807d,0x9e7d79,0x947573,0x987375].map(stone)
    for(let j=0;j<5;j++)for(let i=0;i<27;i++) {
      const u=(i-13.5)*.792,v=d/2-.357-.618*j
      const accent=i===0||i===26||j===0
      g.quad([u,y+.017,v],[u+.78,y+.017,v],[u+.78,y+.017,v-.606],[u,y+.017,v-.606],
        accent?ox:pavers[(i*i+j+i*j*3)%5])
    }
    for(const a of sides)g.box(0,y+.027,z+a*1.398,20.71,.01,.033,brass)
  })
  for(const u of [-6.539,4.44]) {
    const center=z+(u>0?.103:-.218)
    b.rod([u,y+.714,center],[u,y+.79,center],.524,pearl,10)
    b.rod([u,y+.06,center],[u,y+.715,center],.073,ox,6,.057,false)
    b.rod([u,y,center],[u,y+.079,center],.287,green,7,.192)
    solid(u,y+.4,center,1.013,.8,1.013,0,{grip:false})
    for(const a of sides) {
      const x=u+a*(a===1?1.114:.829),v=center+(a===1?.228:-.127)
      const yaw=-a*1.408
      b.push(x,y,v,yaw)
      b.box(0,.442,0,.471,.062,.491,cane)
      b.box(0,.792,-.223,.507,.215,.061,ox)
      for(const j of sides) {
        b.box(j*.197,.407,-.197,.041,.812,.043,ink)
        b.box(j*.197,.217,.189,.041,.433,.043,ink)
      }
      b.pop()
      solid(x,y+.423,v,.471,.846,.491,yaw,{grip:false})
    }
    kit.detail(g=>{
      const cup={kind:'ceramic',color:0xf2cfa7}
      g.rod([u+.151,y+.79,center],[u+.151,y+.809,center],.137,cup,8)
      g.rod([u+.151,y+.808,center],[u+.151,y+.928,center],.054,cup,8,.082)
      g.rod([u+.151,y+.929,center],[u+.151,y+.932,center],.072,green,8)
      g.box(u+.227,y+.867,center,.065,.072,.023,cup)
      g.box(u-.17,y+.807,center,.334,.026,.293,{color:0xf2d7ad,kind:'paper'},u)
      g.box(u-.17,y+.83,center,.253,.009,.039,umber,u)
      for(let i=0;i<4;i++) {
        const a=u+Math.sin(u)*.026*(i+1), v=center+Math.cos(u)*.026*(i+1)
        g.box(a-.17,y+.826,v,.232,.008,.014,green,u)
      }
    })
  }
  for(const x of [-7.68,.53,7.543]) {
    const v=-z+.136
    b.box(x,y+.234,v,2.21,.471,.764,honey)
    b.box(x,y+.476,v,2.258,.066,.817,pearl)
    b.box(x,y+.51,v,2.165,.033,.702,green)
    solid(x,y+.33,v,2.22,.66,.781,0,{grip:false})
    for(let j=-2;j<=2;j++) {
      const h=j%2?.287:.396
      b.sphere(x+j*.413,y+.551,v,.336,h,.295,j%2?0x525e47:0x435951,5,3)
    }
  }
}

export function marble(q) {
  const {r,b,mitre,around,kit}=q
  const {w,d}=r,c=3.57, plan=bevel(w,d,c)
  const n=i=>i%4===0?7:5
  mitre(w,d,c,ground,deck)
  around(plan,(s,i)=>arcade(s,i,n(i)))
  cornice(b,plan,sill,[[-1.007,0],[-.986,.392,umber],[-.593,.392,pearl],
    [-.411,.633,honey],[-.118,.633,chalk],[0,.335,brass],[.05,0,pearl]])
  kit.cut()
  around(plan,(s,i)=>suites(s,i,n(i),sill,40,r.seed+i*1517))
  for(const k of [5,19,35])cornice(b,plan,sill+k*pitch,
    [[-.419,0],[-.315,.334,umber],[-.113,.334,honey],[0,0,chalk]])
  cornice(b,plan,deck,[[-.995,0],[-.68,.67,umber],[-.243,.67,pearl],
    [-.15,.802,brass],[0,.812,gilt],[.036,0,pearl]])
  cap(b,plan,deck,roof)
  kit.cut()
  const W=w-6.2,D=d-7,upper=bevel(W,D,c)
  const y=deck+pitch*7
  mitre(W,D,c,deck,y)
  around(upper,(s,i)=>suites(s,i,n(i)-2,deck,7,r.seed+i*1243+47,true))
  for(const p of [plan,upper])cornice(b,p,p===plan?deck:y,
    [[-.091,.096],[.29,.088,pearl],[.421,.19,brass],[.439,-.208,gilt],[0,-.205,ox]])
  cap(b,upper,y,roof)
  terrace(q,plan,d)
  kit.cut()
  chateau(q,upper,W,D,c,y)
}
