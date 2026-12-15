import { rng } from '../batch.js'
import { streetTrim } from './shops/corners.js'
import { atlas } from './shops/atlas.js'
import { signs } from './shops/lettering.js'
import { furnishings } from './shops/furnishings.js'

const sidewalk=-19.05
const paint=(color,kind='paint',ao=1)=>({color,kind,ao})
const iron=paint(0x393346,'iron'), black=paint(0x211d32,'iron',.76)
const chalk=paint(0xc29681,'stone'), brass=paint(0xbb8260,'zinc')
const steel=paint(0x66687a,'iron'), dark=paint(0x43344a,'stone')
const sides=[-1,1]

// Local coordinates are measured from pavement, with positive Z into the street.
// Pilasters run from the ground to a lintel. Only three faces are exposed.
function panel(b,x,y,z,w,h,style,uv){
  const a=x-w/2,c=x+w/2
  b.quad([a,y,z],[c,y,z],[c,y+h,z],[a,y+h,z],style,uv)
}
function rail(b,x,y,w,h,z,style){
  const l=x-w/2,r=x+w/2,t=y+h
  pier(b,x,y,w,h,z,style)
  b.quad([l,t,z],[r,t,z],[r,t,0],[l,t,0],style)
  if(y>.06)b.quad([l,y,0],[r,y,0],[r,y,z],[l,y,z],style)
}
function pier(b,x,y,w,h,z,style){
  const l=x-w/2,r=x+w/2
  panel(b,x,y,z,w,h,style)
  b.quad([l,y,0],[l,y,z],[l,y+h,z],[l,y+h,0],style)
  b.quad([r,y,z],[r,y,0],[r,y+h,0],[r,y+h,z],style)
}
function half(uv,side){
  const u=(uv[0][0]+uv[1][0])/2,lo=[u,uv[0][1]],hi=[u,uv[2][1]]
  return side<0?[uv[0],lo,hi,uv[3]]:[lo,uv[1],uv[2],hi]
}

function door({b,art,a,cover},x,y,w,h,index,trim=iron){
  panel(art,x,y,.087,w,h,{glow:index>5 ? .27 : .62},a.doors[index])
  for(const j of sides){
    const u=x+j*(w/2+.062)
    cover(u,.128,y,y+h,.236)
    pier(b,u,y,.128,h,.236,trim)
  }
  cover(x,w+.34,y+h,y+h+.135,.287)
  rail(b,x,y+h,w+.34,.135,.287,trim)
  rail(b,x,y,w+.29,.053,.337,steel)
}

function awning({b,art,a,cover},x,w,i,low){
  const [base,,trim,shape,glow]=signs[i]
  const fold=shape==='fold', marquee=shape==='marquee'
  const top=low?3.4:marquee?3.97:3.76
  const span=w/2, L=x-span, R=x+span
  const z=i===21 ? .839 : fold?(low ? .931 : 1.215):marquee?1.36:shape==='flat' ? .34 : .58
  const y=low?2.57:marquee?2.64:2.76
  const edge=paint(trim,fold?'cloth':'iron')
  if(!marquee&&!fold)cover(x,w,y,top,z+.034)
  if(fold){
    const start=y+.16
    const rolls=i===4||i===7||i===13
    const panels=rolls?5:1
    cover(x,w,y-.025,start,z,z-.095)
    const [[u,v],,[u1,v1]]=a.signs[i]
    function curve(j){
      const t=j/panels,angle=t*Math.PI/2
      const rise=(.24*t+.76*Math.sin(angle))*(top-start)
      const reach=.12+(.24*(1-t)+.76*Math.cos(angle))*(z-.12)
      return [[L,start+rise,reach],[R,start+rise,reach],v+(v1-v)*t]
    }
    for(let j=0;j<panels;j++){
      const [p,q,a0]=curve(j),[s,r,a1]=curve(j+1)
      cover(x,w,p[1]-.044,p[1]+.034,p[2],s[2],s[1]-p[1])
      art.quad(p,q,r,s,{glow,kind:'cloth'},[[u,a0],[u1,a0],[u1,a1],[u,a1]])
      b.quad(s,r,q,p,black)
      b.tri([L,start,.12],p,s,edge)
      b.tri([R,start,.12],r,q,edge)
    }
    // Short drop at the front, picked out by a double line of piping.
    b.box(x,y+.07,z-.03,w,.19,.073,edge)
    panel(b,x,y+.008,z+.018,w,.026,paint(base,'cloth'))
    for(const j of sides)b.rod([x+j*span,start,.08],[x+j*span,start,z],.04,iron,4,.04,false)
    if(i===4||i===7){
      const n=Math.round(w/.337), strip=w/n
      for(let j=0;j<n;j++){
        const u=L+j*strip
        const a=[u+.029,y-.064,z],c=[u+strip-.029,y-.064,z]
        b.quad(a,c,[u+strip,y,z],[u,y,z],edge)
        b.tri(a,[u+strip*.5,y-.111,z],c,edge)
      }
    }
  }else{
    rail(b,x,y,w,top-y,z-.048,edge)
    panel(art,x,y+.043,z,w-.095,top-y-.095,{glow,kind:'paint'},a.signs[i])
    for(const h of [y,top-.042]) rail(b,x,h,w+.074,.045,z+.034,marquee?brass:steel)
    if(marquee||i===5){
      for(const j of [0,1])b.box(x,y-.025,z-.13-j*.18,w-.34,.03,.051,
        {color:marquee?0xffd194:0xff6a5d,glow:1.48})
    }
    if(marquee){
      for(const j of sides){
        const u=x+j*span
        for(let k=1;k<=3;k++)b.box(u,y+.113*k,.714,.078,.054,1.249,brass)
      }
    }
  }
}

function retail(d,x,w,i){
  const {b,art,a,f,rand}=d
  const cinema=i===2, trim=paint(signs[i][2]), detailed=i<8
  const h=f.escape?2.59:cinema?2.66:2.78
  const displayHeight=cinema?1.94:h-.48
  const frame=detailed ? .21 : .17
  const doorWidth=cinema?1.86:1.53
  const offset=i===20 ? -.448 : i===21 ? -.241 : i===1 ? -.469 : i===5 ? .634 : i===3 ? .23 : i===7 ? -.511 : 0
  const flankWidth=(w-doorWidth-.68)*.5
  const light=i>=20?1.056:detailed?[1.1,1.04,1.02,1.06,.93,1.18,.91,1.06][i]:.6+rand()*.31
  const baseGlass=i<8?i:[8,10,12,11,1,9,12,13,12,11,12,12,14,15][i-8]
  panel(b,x,0,.04,w,h+.4,black)
  panel(b,x,h-.01,.115,w,.36,trim)
  for(const j of sides){
    const flank=flankWidth-j*offset
    const end=x+j*(w/2-frame/2)
    pier(b,end,0,frame,h,.31,trim)
    rail(b,end,0,frame+.089,.26,.362,iron)
    rail(b,end,h-.17,frame+.059,.17,.359,trim)
    const mid=x+j*(w/2-.2-flank/2)
    if(cinema){
      const dx=mid+j*(flank*.5-1.18)
      panel(b,mid,0,.052,flank,h,trim)
      rail(b,dx,.336,1.85,2.066,.24,brass)
      panel(art,dx,.402,.272,1.72,displayHeight,{glow:light},half(a.glass[i],j))
      door(d,mid-j*(flank*.5-1.07),0,1.84,h-.12,1,brass)
      for(let k=0;k<3;k++){
        rail(b,x+j*(3.26+k*.109),.23,.058,2.12,.179,brass)
        rail(b,x+j*(5.58+k*.105),.23,.056,2.12,.179,brass)
      }
      if(j>0)panel(art,x+4.51,.64,.205,.82,1.371,{glow:.54},a.cards[1])
    }else{
      const uv=half(a.glass[baseGlass],j)
      panel(art,mid,.39,.157,flank,displayHeight,{glow:light},uv)
      rail(b,mid,.02,flank,.37,.247,trim)
      rail(b,mid,.35,flank+.075,.075,.302,i===5?steel:trim)
      panel(b,mid,.055,.272,flank-.16,.038,iron)
      if(detailed){
        rail(b,mid,h-.49,flank,.038,.218,iron)
        panel(b,mid,.139,.277,flank-.22,.13,paint(signs[i][2],'paint',.62))
      }
      if(flank>3.25){
        const shift=i===0||i===5 ? .455 : .11*j
        pier(b,mid+shift,.4,.061,h-.4,.207,iron)
      }
      if(i===5){
        for(let k=0;k<3;k++)rail(b,mid,.078+k*.082,flank-.26,.026,.31,brass)
      }
      if(i===19)panel(art,mid-.74*j,.784,.194,.636,1.147,{glow:.54},a.cards[1])
    }
  }
  door(d,x+offset,0,doorWidth,h-.11,cinema?1:i%3,cinema?brass:iron)
  awning(d,x,w+.13,i,f.escape)
  if(cinema)d.ledge(x,w+.131,2.64,3.97,1.36)
  if(i===9){
    d.ledge(x,4.48,2.552,2.756,1.312)
    rail(b,x,2.552,4.48,.204,1.312,trim)
    rail(b,x,2.58,4.502,.043,1.345,brass)
    panel(b,x,2.668,1.336,4.42,.025,{color:0xffca80,glow:1.17})
    for(const j of sides){
      b.beam([x+j*1.682,2.548,1.152],[x+j*1.682,2.247,.148],.035,.047,brass)
      b.box(x+j*.965,2.514,.677,.071,.042,.977,{color:0xffc98c,glow:1.11})
      const u=x+j*(w*.5-.13)
      for(let k=0;k<3;k++)pier(b,u-j*.092*k,.118,.044,3.49,.363,brass)
      const v=x+j*1.12
      pier(b,v,.03,.216,2.54,.247,trim)
      rail(b,v,1.36,.136,.864,.28,{color:0xffbb68,glow:1.33})
      for(const y of [1.353,2.192])rail(b,v,y,.194,.058,.329,brass)
    }
  }else if(i===10){
    for(const j of sides){
      const mid=x+j*(w/2-.2-flankWidth*.5)
      panel(art,mid,.099,.286,flankWidth-.117,.209,{glow:.55},a.bands[5])
      panel(art,mid,h-.475,.204,flankWidth-.114,.361,{glow:.69},a.bands[5])
      pier(b,x+j*1.014,.013,.302,h-.031,.265,trim)
    }
  }
  if(detailed)furnishings(d,x,w,i)
}

function sash({b,art,a,rand},x,y,w,h,index,trim,raised=false){
  const flip=rand()<.5,uv=a.sashes[index]
  const tint=.73+rand()*.29
  const color=[tint,tint*(.87+.15*rand()),tint*(.94+.12*rand())]
  panel(art,x,y,.069,w,h,{glow:rand()<.14?1.07:.39,color},flip?[uv[1],uv[0],uv[3],uv[2]]:uv)
  rail(b,x,y-.12,w+.23,.119,.197,trim)
  if(raised)rail(b,x,y+h,w+.17,.13,.174,trim)
  else panel(b,x,y+h,.08,w+.17,.13,trim)
  if(raised){
    for(const j of sides)pier(b,x+j*w/2,y,.085,h,.135,trim)
    panel(b,x,y-.17,.054,w+.2,.057,dark)
  }
}

function stoop(d,x,trim){
  const {b,f,ctx,rand}=d
  const riser=.169
  for(let j=0;j<4;j++){
    const z=1.36-.277*j
    rail(b,x,j*riser,2.02,riser,z,trim)
    panel(b,x,(j+.61)*riser,z+.025,2.014,.049,chalk)
    if(ctx){
      const cx=f.x+f.nz*x+f.nx*z/2,cz=f.z-f.nx*x+f.nz*z/2
      ctx.solid(cx,sidewalk+(j+.5)*riser,cz,f.nx?z:2.02,riser,f.nx?2.02:z,{grip:false,tag:'stoop'})
    }
  }
  const y=riser*4, h=2.39
  d.shade(x,.689,1.8,1.267)
  door(d,x,y,1.49,h,3+Math.floor(rand()*3),dark)
  for(const j of sides){
    const u=x+j*.932
    d.cover(u,.213,y,y+h+.12,.284)
    pier(b,u,y,.213,h+.12,.284,trim)
    rail(b,u,y,.285,.25,.359,trim)
    rail(b,u,y+h-.1,.309,.128,.341,chalk)
    b.beam([u,1.62,.11],[u,1.62,.49],.07,.069,iron)
    b.beam([u,1.62,.49],[u,1.06,1.306],.073,.068,iron)
    for(let k=0;k<=6;k++){
      const z=.49+k*.136
      b.rod([u,.12,z],[u,1.62-k*.093,z],k===6 ? .049 : .024,iron,4,undefined,false)
    }
    b.box(u,1.07,1.306,.117,.14,.117,brass)
    b.box(u,.31,1.306,.158,.52,.155,trim)
  }
  const head=y+h+.13
  d.cover(x,2.284,head,head+.241,.411)
  rail(b,x,head,2.154,.122,.337,trim)
  rail(b,x,head+.126,2.284,.115,.411,trim)
  if(f.r.near){
    const u=x-.944
    rail(b,u,2.018,.159,.304,.344,brass)
    for(let j=0;j<5;j++)panel(b,u,2.046+j*.048,.365,.109,.022,iron)
    for(const j of sides){
      const pos=x+1.177*j
      rail(b,pos,2.57,.119,.22,.19,iron)
      b.rod([pos,2.398,.205],[pos,2.68,.205],.064,{glow:1.26,color:0xffba78},6,.081)
      b.rod([pos,2.67,.205],[pos,2.782,.205],.129,iron,6,.023)
    }
  }
  if(f.r.bonnet==='arch'){
    d.cover(x,1.92,head+.212,head+.66,1.086)
    const pt=(j,z,r)=>[x+Math.cos(j*Math.PI/12)*r,head+.212+Math.sin(j*Math.PI/12)*r*.47,z]
    for(let j=0;j<12;j++){
      b.tri([x,head+.212,.09],pt(j,.09,.96),pt(j+1,.09,.96),j%3?dark:iron)
      b.quad(pt(j,.21,.93),pt(j,.21,1.086),pt(j+1,.21,1.086),pt(j+1,.21,.93),j===5?chalk:trim)
      b.quad(pt(j,.21,1.086),pt(j,.01,1.086),pt(j+1,.01,1.086),pt(j+1,.21,1.086),trim)
    }
  }
}

function lobbyGlass({b,art,a,f,rand,trim},x,pitch,i){
  const {enamel,edge,arcade}=trim
  const theatre=f.r.awning===2
  const w=pitch-.27, rising=arcade||theatre
  const tint=.64+rand()*.35
  const glass=a.glass[theatre||arcade?10:12]
  panel(art,x,.462,.15,w,2.221,{color:[tint,tint,tint],glow:rising ? .98 : .63},half(glass,i%2?1:-1))
  panel(art,x,2.744,.15,w,.481,{glow:rising?1.04:.32},a.bands[rising?4:5])
  panel(b,x,2.681,.168,w,.069,edge)
  rail(b,x,.382,w+.114,.09,.253,enamel)
  if(rising)pier(b,x,.472,.045,2.207,.179,iron)
  const u=x-pitch/2
  pier(b,u,.025,.194,3.38,.226,enamel)
  panel(b,u,.453,.244,.059,2.81,edge)
}

// Shallow peaked hood above a stone entrance.
function hood(b,x,w,enamel,edge){
  const l=x-w*.5,r=x+w*.5,y=3.476
  b.tri([l,y,.583],[r,y,.583],[x,3.795,.583],enamel)
  b.tri([l+.278,y,.605],[r-.278,y,.605],[x,3.691,.605],edge)
  b.quad([l,y,.583],[x,3.795,.583],[x,3.795,0],[l,y,0],edge)
  b.quad([x,3.795,.583],[r,y,.583],[r,y,0],[x,3.795,0],edge)
  b.quad([l,y,0],[r,y,0],[r,y,.583],[l,y,.583],enamel)
}

function lobby(d){
  const {b,f,a,art,rand}=d
  const home=f.store==='stoop'
  const deco=f.r.use==='deco'||f.r.awning===9
  const {enamel,edge,wing,arcade,index}=d.trim
  const theatre=f.r.awning===2
  const trim=f.r.paint?.sand||(deco?chalk:paint(0x996d62,'stone'))
  const cols=f.cols||Math.floor(f.width/3),pitch=f.pitch||(f.width-.92)/cols
  const first=home&&cols<=5?(rand()<.5?0:cols-1):Math.floor(cols/2)
  const sashType=home?Math.floor(rand()*3):deco?3:2
  const daylight=deco||index===5||index===0
  const sideBay=wing>0?cols-2:0
  const hasWing=wing&&f.r.awning!==21&&f.street&&cols>=5&&(first<sideBay||first>sideBay+1)
  rail(b,0,.01,f.width-.15,.381,.059,dark)
  if(deco){
    panel(b,0,.026,.046,f.width-.37,3.394,enamel)
    rail(b,0,3.229,f.width-.585,.138,.229,enamel)
    panel(b,0,3.334,.248,f.width-.607,.053,edge)
  }
  for(let i=0;i<cols;i++){
    const x=(i-(cols-1)*.5)*pitch
    if(hasWing&&i===sideBay){
      shopReturn(d,x+pitch*.5,2*pitch-.104)
      i++
      continue
    }
    if(i===first){
      if(home)stoop(d,x,trim)
      else{
        const w=Math.min(2.05,pitch-.62)
        door(d,x,.04,w,2.95,deco?1:daylight?4:6,iron)
        for(const j of sides){
          const u=x+j*(w*.5+.246)
          pier(b,u,0,.25,3.22,.315,trim)
          rail(b,u,0,.332,.48,.36,trim)
          if(deco)rail(b,u,2.38,.107,.536,.349,{color:0xffcc9e,glow:1.08})
        }
        if((arcade||index===4)&&!theatre){
          d.ledge(x,w+1.16,3.119,3.404,1.312)
          rail(b,x,3.119,w+1.081,.241,1.296,enamel)
          rail(b,x,3.34,w+1.16,.064,1.325,edge)
          panel(b,x,3.157,1.314,w+1,.047,{color:0xffcb8b,glow:1.26})
        }else{
          d.cover(x,w+.947,3.18,3.469,.578)
          rail(b,x,3.18,w+.855,.221,.524,trim)
          rail(b,x,3.36,w+.947,.109,.578,trim)
          if(!deco&&index%2)hood(b,x,w+.935,enamel,edge)
        }
      }
    }else if(deco){
      lobbyGlass(d,x,pitch,i)
    }else if(!home&&pitch>3.1){
      panel(art,x,.54,.077,pitch-.4,2.48,{glow:.42+rand()*.41},a.glass[rand()<.5?10:12])
      rail(b,x,.397,pitch-.25,.14,.193,trim)
      pier(b,x,.54,.13,2.48,.136,iron)
    }else{
      const id=rand()<.53?sashType:Math.floor(rand()*3)
      sash(d,x,.805,Math.min(pitch-.72,f.ww||1.44),2.146,id,trim,home)
    }
  }
}

function sunshade(b,x,w,i,cover){
  const cafe=i===7
  const fabric=paint(cafe?0xad4831:i===21?0x314c73:0x327159,'cloth')
  const pale=paint(cafe?0xf4c28e:i===21?0xf2ddc5:0xffd57e,'cloth')
  const n=cafe?13:17,step=w/n
  const l=x-w*.5,r=x+w*.5
  const y=2.849,z=cafe||i===21 ? .938 : 1.119,top=i===21?3.48:3.593
  cover(x,w,y-.194,y,z,.13,top-y)
  for(let k=0;k<n;k++){
    const u=l+k*step,v=u+step,color=k%2?pale:fabric
    b.quad([u,y,z],[v,y,z],[v,top,.13],[u,top,.13],color)
    b.quad([u+.012,y-.152,z],[v-.012,y-.152,z],[v,y,z],[u,y,z],color)
    b.tri([u+.012,y-.152,z],[u+step*.5,y-.194,z],[v-.012,y-.152,z],color)
  }
  b.quad([l,top,.13],[r,top,.13],[r,y,z],[l,y,z],dark)
  b.tri([l,y,.13],[l,y,z],[l,top,.13],fabric)
  b.tri([r,y,.13],[r,top,.13],[r,y,z],fabric)
  for(const u of [l,r])b.rod([u,y,.088],[u,y,z],.031,iron,4,.036,false)
}

// A return window just around the corner from the main display. Painted
// lettering stays on the main elevation. Across the turn, the same colours
// continue in the mullions, tile and the merchandise in the glass.
function shopReturn({b,art,a,f,trim,cover},x,w,i=f.r.awning){
  const {enamel,edge}=trim
  const tile=i===10||i===6
  const glass=i===7||i===21?5:i<9?i:i===10?12:10
  const light=i===2?1.07:.91
  const h=i===2?3.48:3.749
  panel(b,x,0,.068,w,h,enamel)
  for(const j of sides)pier(b,x+j*(w/2-.077),0,.156,h,.278,enamel)
  panel(art,x,.504,.125,w-.264,2.072,{glow:light},a.glass[glass])
  if(i!==2)pier(b,x,.504,.054,2.072,.173,iron)
  rail(b,x,.407,w,.097,.342,edge)
  rail(b,x,2.571,w,.151,.265,enamel)
  if(i===1||i===7||i===21)sunshade(b,x,w,i,cover)
  else{
    const row=i===8?7:tile?5:4
    panel(art,x,2.714,.147,w-.246,.634,{glow:tile ? .42 : 1.07},a.bands[row])
    if(tile)panel(art,x,.086,.136,w-.246,.291,{glow:.32},a.bands[5])
    rail(b,x,3.354,w,.12,.416,edge)
  }
}

function shutter(d,x,w,i,y=0){
  const {b,art,a,trim}=d, tall=i>=4
  const {enamel,tint,edge}=trim
  const h=tall?3.255-y:2.85-y
  panel(art,x,y,.079,w,h,{glow:i===4 ? .58 : .19,kind:'iron',color:tint},a.grilles[i])
  for(const j of sides)pier(b,x+j*(w/2+.062),y,.166,h,.192,iron)
  d.cover(x,w+.384,h+y,h+y+(tall ? .315 : .221),.304)
  rail(b,x,h+y,w+.384,tall ? .315 : .221,.304,enamel)
  panel(b,x,h+y+.023,.329,w+.27,.053,tall?edge:black)
}

const trades={'Ice works':3,'Machine parts':2,'The dye works':1,'Blue hoist':0,
  'Walk-in':3,'Electric wire':2,'Horse car':0,'Dry stores':1,'Glazing':1,
  'Launderers':1,Cooperage:0,'Hot rods':2,'Paper rolls':0,Launch:3}

function service(d){
  const {b,art,a,f,rand,trim}=d
  const {enamel,edge,roof,index,freight,wing}=trim
  const dock=f.store==='dock'
  const n=Math.max(2,Math.round((f.width-.69)/(dock?5.86:5.08)))
  const span=(f.width-.75)/n
  const office=wing?(wing===1?n-1:0):rand()<.5?0:n-1
  const entry=n>=4||wing?(office?office-1:1):office
  const repeat=4+Math.floor(rand()*4)
  const shade=f.r.near||rand()>.47
  const clerestory=!dock&&!wing&&(index===0||index===3||rand()<.35)
  const primary=!f.dir||f.dir===['+z','-z','+x','-x'].find(key=>f.r.street?.[key])
  const trade=primary&&!wing?(trades[f.r.id]??(rand()<.27?Math.floor(rand()*4):undefined)):undefined
  panel(b,0,0,.042,f.width-.1,.354,dark)
  if(clerestory){
    rail(b,0,3.578,f.width-.192,.091,.307,roof)
    panel(b,0,3.071,.054,f.width-.24,.524,iron)
  }
  for(let j=0;j<n;j++){
    const x=span*(j-(n-1)*.5)
    // The hand-rolled bagel shop uses the last bay next door as a
    // breakfast counter, behind the western pair of sidewalk seats.
    if(f.r.id==='Hot rods'&&f.dir==='+z'&&j===n-1){
      shopReturn(d,x,span-.231,21)
      continue
    }
    if(clerestory&&(j!==entry||trade===undefined)){
      panel(art,x,3.115,.104,span-.097,.418,{glow:.73},a.bands[7])
    }
    if(j===entry){
      door(d,x,.04,1.65,2.51,rand()<.53?6:7,enamel)
      d.cover(x,2.31,2.684,2.818,.585)
      rail(b,x,2.684,2.31,.134,.585,roof)
      if(dock)rail(b,x,2.568,.657,.082,.296,{color:0xffbd79,glow:1.31})
      if(trade!==undefined){
        const width=Math.min(span-.497,3.784)
        rail(b,x,2.828,width+.076,.697,.188,iron)
        panel(art,x,2.871,.209,width,.614,{glow:.32},a.bands[trade])
      }
      if(shade){
        const u=x+(entry===0?1.379:-1.379)
        panel(art,u,1.215,.102,.452,.792,{glow:.115},a.cards[dock?2:3])
        rail(b,u,.59,.359,.412,.181,steel)
        panel(b,u,.608,.195,.277,.34,iron)
        pier(b,u,0,.045,.608,.072,iron)
      }
    }else if(j===office&&wing){
      shopReturn(d,x,span-.193)
    }else if(j===office||!dock&&rand()<.46){
      const low=clerestory||j===office&&index<4
      if(low){
        const w=span-.437
        panel(art,x,.721,.093,w,2.074,{glow:.38+rand()*.48},a.sashes[3])
        rail(b,x,.562,w+.123,.161,.223,enamel)
        panel(b,x,2.809,.088,w,.173,edge)
        for(const k of sides)pier(b,x+k*w*.5,.696,.12,2.294,.186,enamel)
        if(f.r.near||index===3)panel(art,x,.113,.081,w,.406,{glow:.24},a.bands[5])
      }else sash(d,x,1.223,span*.71,1.624,3,enamel)
    }else{
      const w=span-.897
      shutter(d,x,w,dock?(rand()<.72?repeat:6):Math.floor(rand()*4),dock ? .327 : .009)
      if(dock){
        rail(b,x,0,w+.56,.335,.73,dark)
        rail(b,x,.283,w+.645,.083,.765,roof)
        if(index<3)panel(art,x,.079,.763,w-.918,.164,{glow:.21},a.bands[6])
        for(const k of sides){
          const u=x+k*(w/2-.25)
          pier(b,u,.008,.213,.37,.865,black)
          b.quad([u-.107,.378,.865],[u+.107,.378,.865],[u+.107,.378,.71],[u-.107,.378,.71],black)
          if(shade)panel(b,u,.247,.891,.187,.075,edge)
        }
        if(shade){
          for(const k of sides){
            const u=x+k*(w/2+.052)
            rail(b,u,.35,.136,.778,.255,iron)
            panel(b,u,.943,.267,.107,.125,edge)
          }
        }
        if(f.r.near){
          if(!freight){
            d.cover(x,w+.409,3.596,3.686,.884)
            rail(b,x,3.596,w+.409,.09,.884,roof)
            for(const k of sides)b.beam([x+k*w*.38,3.937,0],[x+k*w*.38,3.66,.752],.046,.053,iron)
          }
          d.shade(x,.339,w,.967)
        }
      }
    }
    if(freight&&j>0){
      const u=x-span*.5
      pier(b,u,0,.23,3.59,.244,enamel)
      panel(b,u,.097,.266,.143,1.089,edge)
      b.beam([u,2.919,.237],[u,3.598,index%2?1.012:.696],.074,.084,iron)
    }
  }
}

// The bakery occupies a former loading court. The stepped roof sits
// just below the first sill of the old warehouse, flush with the avenue.
function bakery(d){
  const {b,art,a,f,ctx}=d
  const x=.082,depth=4,w=11.36
  const jade=paint(0x34645f), tile=paint(0xb25545,'ceramic')
  const gold=paint(0xecab54,'zinc'),globe={glow:1.51,color:0xffdb8d}
  const mid=f.x+f.nz*x+f.nx*depth/2,v=f.z-f.nx*x+f.nz*depth/2
  ctx?.solid(mid,sidewalk+1.978,v,f.nx?depth:w,3.956,f.nx?w:depth,
    {tag:'building',grip:true})
  b.box(x,1.938,depth/2,w,3.876,depth,tile)
  b.box(x,3.872,depth/2,w+.147,.144,depth+.091,jade)
  b.box(x,3.946,depth/2,w-.094,.055,depth-.11,paint(0x826359,'tar'))
  for(const j of sides){
    // A pair of wired roof lights between the copper seams.
    const u=x+j*2.212
    b.box(u,3.987,1.973,2.815,.078,1.823,paint(0x66778a,'glass'))
    for(let k=-2;k<=2;k++)b.box(u+.636*k,4.018,1.973,.037,.059,1.827,iron)
    b.box(u,4.027,1.896,2.819,.036,.045,iron)
    const side=x+j*w/2
    b.push(side,0,depth*.5,j*Math.PI/2)
    art.push(side,0,depth*.5,j*Math.PI/2)
    pier(b,0,0,3.91,3.808,.065,jade)
    panel(art,0,.602,.105,3.343,2.156,{glow:.883},a.glass[14])
    panel(art,0,2.891,.12,3.343,.69,{glow:.82},a.bands[4])
    panel(art,0,.133,.117,3.35,.316,{glow:.46},a.bands[5])
    for(let k=-1;k<=1;k++)pier(b,k*1.633,.573,.121,2.273,.173,jade)
    rail(b,0,.477,3.583,.137,.256,tile)
    rail(b,0,2.768,3.543,.129,.212,jade)
    rail(b,0,3.624,3.958,.113,.222,gold)
    b.pop()
    art.pop()
  }
  b.push(x,0,depth)
  art.push(x,0,depth)
  // The shop sits at the front of the loading court.
  const cover=(u,width,low,high,z,back=0,rise=0)=>
    d.cover(u+x,width,low,high,z+depth,back+depth,rise)
  retail({...d,cover},0,w-.646,20)
  for(const j of sides){
    const u=j*(w*.5-.141)
    pier(b,u,.017,.306,3.804,.271,jade)
    rail(b,u,0,.346,.458,.306,gold)
    rail(b,u,3.583,.348,.203,.314,gold)
    rail(b,u,2.181,.186,.481,.334,globe)
    for(const y of [2.125,2.655])rail(b,u,y,.238,.061,.354,brass)
    for(let k=0;k<3;k++)b.sphere(j*(k*1.29+2.03),2.697,.237,.062,.085,.062,globe,5,3)
  }
  b.pop()
  art.pop()
}

export function shops(low=false){
  const a=atlas(low)
  function front(b,art,f,ctx,scale=1){
    const rand=rng(f.seed+4921)
    const shade=(x,z,w,h)=>{
      const u=f.x+f.nz*x+f.nx*z,v=f.z-f.nx*x+f.nz*z
      ctx?.contact?.(u,sidewalk,v,w,h,.46,f.yaw)
    }
    // Keep the wall clear for vaulting. Only substantial obstructions on
    // the pavement interrupt the player's path.
    const obstacle=(x,z,w,h,depth)=>{
      const u=f.x+f.nz*x+f.nx*z,v=f.z-f.nx*x+f.nz*z
      ctx?.box?.(u,sidewalk+h/2,v,f.nx?depth:w,h,f.nx?w:depth)
      shade(x,z,w*.827,depth)
    }
    // Large rigid overhangs support a landing. Cloth and shallow hoods
    // stay clear of the wall run.
    const ledge=(x,w,bottom,top,depth)=>{
      const u=f.x+f.nz*x+f.nx*depth/2,v=f.z-f.nx*x+f.nz*depth/2
      ctx?.solid(u,sidewalk+(bottom+top)/2,v,f.nx?depth:w,top-bottom,
        f.nx?w:depth,{tag:'platform',grip:false})
    }
    // The camera must stay below the cloth and metal cornices even
    // where a wall run can pass straight through them.
    const cover=(x,w,bottom,top,depth,back=0,rise=0)=>{
      depth*=scale
      back*=scale
      const z=(depth+back)/2
      const u=f.x+f.nz*x+f.nx*z,v=f.z-f.nx*x+f.nz*z
      ctx?.solid(u,sidewalk+(bottom+top+rise)/2,v,w,top-bottom,depth-back,
        {tag:'trim',grip:false,roof:false,player:false,yaw:f.yaw,slope:-rise/(depth-back)})
    }
    const d={b,art,f,a,ctx,rand,shade,obstacle,ledge,cover}
    b.push(0,sidewalk,0)
    art.push(0,sidewalk,0)
    const court=f.store==='retail'&&f.r.awning===20
    if(!court)d.trim=streetTrim(d)
    if(court)bakery(d)
    else if(f.store==='retail'){
      const i=f.r.awning??(11+Math.floor(rand()*9))
      const total=f.width-.834
      const w=Math.min(i===2?15.75:i===6?12:10.6,total)
      const spare=total-w
      if(spare<3.4)retail(d,0,total,i)
      else{
        const {left,right}=d.trim
        // Keep the shop beneath its blade, or beside the window around the corner.
        const side=f.letter==='blade'||i===21?-1:left!==right?(left?-1:1):rand()<.5?-1:1
        retail(d,side*spare*.5,w,i)
        const n=Math.max(1,Math.floor(spare/4.5)),span=spare/n
        for(let j=0;j<n;j++){
          const x=-side*(w*.5+spare*.5-(j+.5)*span)
          if(i===9||i===10&&j===n-1)shopReturn(d,x,span-.122)
          else if(j===0&&spare>=6.1)door(d,x,0,1.67,2.61,6)
          else shutter(d,x,span-.675,Math.floor(rand()*4))
        }
      }
    }else if(f.store==='entry'||f.store==='stoop')lobby(d)
    else service(d)
    art.pop()
    b.pop()
  }
  return {map:a.map,tiles:a,front}
}
